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
  minorAdjustParamsState,
  minorAdjustProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu, MinorAdjustMode } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";
import { FileUtil } from "../../utils/file-util";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const MinorAdjustToolContent = () => {
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [minorAdjustProcess, setMinorAdjustProcess] = useRecoilState(minorAdjustProcessState);
  const [stageUrl, setStageUrl] = useState<string | undefined>(undefined);
  const minorAdjustParams = useRecoilValue(minorAdjustParamsState);

  const [currentMinorAdjustEraserTargetLines, setCurrentMinorAdjustEraserTargetLines] = useState<number[]>([]); // [x,y]
  const [currentMinorAdjustPenTargetLines, setCurrentMinorAdjustPenTargetLines] = useState<number[]>([]); // [x,y]

  const [confirmedMinorAdjustTargetLines, setConfirmedMinorAdjustTargetLines] = useState<
    { points: number[]; lineWidth: number; mode: MinorAdjustMode }[]
  >([]); // points: [x1,y1,x2,y2...]

  const isCanceledRef = useRef(false);
  useKeyDownListener(
    [
      ["Meta", "z"],
      ["Control", "z"],
    ],
    () => {
      undo();
    },
  );

  const undo = () => {
    if (confirmedMinorAdjustTargetLines.length === 0) return;

    const newConfirmedMinorAdjustTargetLines = [...confirmedMinorAdjustTargetLines];
    newConfirmedMinorAdjustTargetLines.pop();
    setConfirmedMinorAdjustTargetLines(newConfirmedMinorAdjustTargetLines);
  };

  const handleOperateMinorAdjust = async () => {
    if (!currentInputImage?.file) return;
    setMinorAdjustProcess((prev) => ({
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
          operation: EditorMenu.minorAdjust,
          createdAt: new Date().toISOString(),
          croppedArea: currentInputImage.croppedArea,
          config: null,
        },
        ...prev.map((history) => history),
      ]);
      setConfirmedMinorAdjustTargetLines([]);
      setIsOpenRightSideMenu(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("線消し処理に失敗しました。");
      }
    }
    setMinorAdjustProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };
  const setProgress = (nextProgress: number) => {
    setMinorAdjustProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setMinorAdjustProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const pointOnMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    if (minorAdjustParams.mode === MinorAdjustMode.eraser) {
      setCurrentMinorAdjustEraserTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
    } else {
      setCurrentMinorAdjustPenTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
    }
  };
  const drawOnMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    if (minorAdjustParams.mode === MinorAdjustMode.eraser) {
      setCurrentMinorAdjustEraserTargetLines([...currentMinorAdjustEraserTargetLines, pos.x, pos.y]);
    } else {
      setCurrentMinorAdjustPenTargetLines([...currentMinorAdjustPenTargetLines, pos.x, pos.y]);
    }
  };
  const confirmOnMouseUp = (
    imagePosition: { x: number; y: number },
    imageScale: { x: number; y: number },
    stageRef?: React.RefObject<Stage>,
    layerRef?: React.RefObject<Layer>,
    imageUrl?: string,
  ) => {
    if (!stageRef || !layerRef || !imageUrl) return;
    const currentMinorAdustPoints =
      minorAdjustParams.mode === MinorAdjustMode.eraser
        ? currentMinorAdjustEraserTargetLines
        : currentMinorAdjustPenTargetLines;
    const newMinorAdjustTargetLines = [
      ...confirmedMinorAdjustTargetLines,
      { points: currentMinorAdustPoints, lineWidth: minorAdjustParams.currentLineWidth, mode: minorAdjustParams.mode },
    ];
    setConfirmedMinorAdjustTargetLines(newMinorAdjustTargetLines);

    setCurrentMinorAdjustPenTargetLines([]);
    setCurrentMinorAdjustEraserTargetLines([]);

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
    for (const line of newMinorAdjustTargetLines) {
      const scaledPoints = DrawUtil.getScaledXYPointsFromImageScale(line.points, imagePosition, imageScale);
      const lineNode = new Konva.Line({
        points: scaledPoints,
        stroke: line.mode === MinorAdjustMode.pen ? "black" : "white",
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
          {minorAdjustProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={minorAdjustProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={1000}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateMinorAdjust} variant="contained" color="primary" tabIndex={-1}>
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
              lineWidth={minorAdjustParams.currentLineWidth}
              isPenMode={minorAdjustParams.mode === "pen"}
            >
              {currentMinorAdjustEraserTargetLines.length > 0 && (
                <Line
                  points={currentMinorAdjustEraserTargetLines}
                  stroke={"white"}
                  strokeWidth={minorAdjustParams.currentLineWidth}
                  lineCap="round"
                  lineJoin="round"
                />
              )}
              {currentMinorAdjustPenTargetLines.length > 0 && (
                <Line
                  points={currentMinorAdjustPenTargetLines}
                  stroke={"black"}
                  strokeWidth={minorAdjustParams.currentLineWidth}
                  lineCap="round"
                  lineJoin="round"
                />
              )}

              {confirmedMinorAdjustTargetLines.map((confirmedMinorAdjustPenTargetLine, index) => (
                <Line
                  key={`${confirmedMinorAdjustPenTargetLine.points[0] + confirmedMinorAdjustPenTargetLine.points[1]}-${index}`}
                  points={confirmedMinorAdjustPenTargetLine.points}
                  stroke={confirmedMinorAdjustPenTargetLine.mode === MinorAdjustMode.pen ? "black" : "white"}
                  strokeWidth={confirmedMinorAdjustPenTargetLine.lineWidth}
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

export default MinorAdjustToolContent;
