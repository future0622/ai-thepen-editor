import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Konva from "konva";
import type { Layer } from "konva/lib/Layer";
import type { KonvaEventObject } from "konva/lib/Node";
import type { Stage } from "konva/lib/Stage";
import { useRef, useState } from "react";
import { Line } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { useKeyDownListener } from "../../hooks/useKeyDownListener";
import {
  currentInputImageState,
  currentOutputImageState,
  lineRemoveParamsState,
  lineRemoveProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import { FileUtil } from "../../utils/file-util";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const LineRemoveToolContent = () => {
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [lineRemoveProcess, setLineRemoveProcess] = useRecoilState(lineRemoveProcessState);
  const [confirmedLineRemoveTargetLines, setConfirmedLineRemoveTargetLines] = useState<
    { points: number[]; lineWidth: number }[]
  >([]); // points: [x1,y1,x2,y2...]
  const [stageUrl, setStageUrl] = useState<string | undefined>(undefined);
  const [currentLineRemoveTargetLines, setCurrentLineRemoveTargetLines] = useState<number[]>([]); // [x,y]
  const [lineRemoveParams, setLineRemoveParams] = useRecoilState(lineRemoveParamsState);
  const isCanceledRef = useRef(false);

  useKeyDownListener(["Meta", "z"], () => {
    undo();
  });

  const undo = () => {
    if (confirmedLineRemoveTargetLines.length === 0) return;
    const lastConfirmedLineRemoveTargetLines = confirmedLineRemoveTargetLines.slice(0, -1);
    setConfirmedLineRemoveTargetLines(lastConfirmedLineRemoveTargetLines);
    setLineRemoveParams((prev) => ({
      ...prev,
      cache: prev.cache.slice(0, -1),
    }));
  };

  const handleOperateLineRemove = async () => {
    if (!currentInputImage?.file) return;
    setLineRemoveProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      if (!currentInputImage?.file) return;
      if (!stageUrl) return;
      const file = FileUtil.dataURLToFile(stageUrl, `line_removed_${currentInputImage.file.name}`);
      setCurrentOutputImage({ file, url: stageUrl });

      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: stageUrl,
          isSelecting: false,
          file: file,
          operation: EditorMenu.lineRemove,
          createdAt: new Date().toISOString(),
          croppedArea: currentInputImage.croppedArea,
          config: null,
        },
        ...prev.map((history) => history),
      ]);
      setConfirmedLineRemoveTargetLines([]);
      setIsOpenRightSideMenu(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("線消し処理に失敗しました。");
      }
    }
    setLineRemoveProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
    setLineRemoveParams((prev) => ({
      ...prev,
      cache: [],
    }));
  };
  const setProgress = (nextProgress: number) => {
    setLineRemoveProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setLineRemoveProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const pointOnMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setCurrentLineRemoveTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
  };
  const drawOnMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setCurrentLineRemoveTargetLines([...currentLineRemoveTargetLines, pos.x, pos.y]);
  };
  const confirmOnMouseUp = (
    imagePosition: { x: number; y: number },
    imageScale: { x: number; y: number },
    stageRef?: React.RefObject<Stage>,
    layerRef?: React.RefObject<Layer>,
    imageUrl?: string,
  ) => {
    if (!stageRef || !layerRef || !imageUrl) return;
    const currentPoints = currentLineRemoveTargetLines.flat();
    const newLineRemoveTargetLines = [
      ...confirmedLineRemoveTargetLines,
      { points: currentPoints, lineWidth: lineRemoveParams.currentLineWidth },
    ];
    setConfirmedLineRemoveTargetLines(newLineRemoveTargetLines);
    setCurrentLineRemoveTargetLines([]);

    setLineRemoveParams((prev) => ({
      ...prev,
      cache: [...prev.cache, currentLineRemoveTargetLines],
    }));

    if (!stageRef.current || !layerRef.current) return;
    const img = new window.Image();
    img.src = imageUrl;
    const originalImageWidth = img.width;
    const originalImageHeight = img.height;

    const hiddenContainer = document.createElement("div");
    hiddenContainer.style.display = "none";
    document.body.appendChild(hiddenContainer);
    const tempStage = new Konva.Stage({
      width: originalImageWidth,
      height: originalImageHeight,
      container: hiddenContainer,
    });
    const originalLayer = layerRef.current;
    const clonedLayer = originalLayer.clone();
    const imageNode = clonedLayer.findOne("#image-node");
    if (imageNode) {
      imageNode.scale({ x: 1, y: 1 });
      imageNode.position({ x: 0, y: 0 });
    }
    // clonedLayerからScale元のLine Layerを削除
    const lineNodes = clonedLayer.find("Line");
    for (const lineNode of lineNodes) {
      lineNode.destroy();
    }
    for (const line of newLineRemoveTargetLines) {
      const scaledPoints = line.points.map(
        (point, index) =>
          index % 2 === 0
            ? point / imageScale.x - imagePosition.x / imageScale.x // X座標
            : point / imageScale.y - imagePosition.y / imageScale.y, // Y座標
      );
      const lineNode = new Konva.Line({
        points: scaledPoints,
        stroke: "white",
        strokeWidth: line.lineWidth / imageScale.x,
        lineCap: "round",
        lineJoin: "round",
      });
      clonedLayer.add(lineNode);
    }
    tempStage.add(clonedLayer);
    const dataURL = tempStage.toDataURL();
    if (!setStageUrl) return;
    setStageUrl(dataURL);
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>線消し処理を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {lineRemoveProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={lineRemoveProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={1000}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateLineRemove} variant="contained" color="primary" tabIndex={-1}>
              線消し処理を実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <ImageCanvas
              imageUrl={currentInputImage.url}
              mouseDownAction={pointOnMouseDown}
              mouseMoveAction={drawOnMouseMove}
              mouseUpAction={confirmOnMouseUp}
              useHoverCircle
              lineWidth={lineRemoveParams.currentLineWidth}
            >
              {currentLineRemoveTargetLines.length > 0 && (
                <Line
                  points={currentLineRemoveTargetLines}
                  stroke={"white"}
                  strokeWidth={lineRemoveParams.currentLineWidth}
                  lineCap="round"
                  lineJoin="round"
                />
              )}

              {confirmedLineRemoveTargetLines.map((confirmedLineRemoveTargetLine, index) => (
                <Line
                  key={`${confirmedLineRemoveTargetLine.points[0] + confirmedLineRemoveTargetLine.points[1]}-${index}`}
                  points={confirmedLineRemoveTargetLine.points}
                  stroke={"white"}
                  strokeWidth={confirmedLineRemoveTargetLine.lineWidth}
                  lineCap="round"
                  lineJoin="round"
                />
              ))}
            </ImageCanvas>
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default LineRemoveToolContent;
