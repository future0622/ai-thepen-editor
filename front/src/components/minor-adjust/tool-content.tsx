import PanToolOutlinedIcon from "@mui/icons-material/PanToolOutlined";
import ZoomInOutlinedIcon from "@mui/icons-material/ZoomInOutlined";
import ZoomOutOutlinedIcon from "@mui/icons-material/ZoomOutOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { useRef, useState } from "react";
import { Line } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { useKeyDownListener } from "../../hooks/useKeyDownListener";
import { computeCanvasUiState } from "../../states/canvas-functions";
import {
  canvasUiState,
  currentInputImageState,
  currentOutputImageState,
  minorAdjustParamsState,
  minorAdjustProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu, MinorAdjustMode, ZOOM_RATE } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";
import { FileUtil } from "../../utils/file-util";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas, { InputImageCanvasRef } from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const MinorAdjustToolContent = () => {
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const inputImageCanvasRef = useRef<InputImageCanvasRef>(null);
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
  const [canvasState, setCanvasState] = useRecoilState(canvasUiState);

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

  const renderStage = (newMinorAdjustTargetLines: { points: number[]; lineWidth: number; mode: MinorAdjustMode }[]) => {
    if (!inputImageCanvasRef.current || !currentInputImage) return;
    const { stageRef, layerRef } = inputImageCanvasRef.current;
    if (!stageRef.current || !layerRef.current) return;
    const img = new window.Image();
    img.src = currentInputImage.url;
    const tempStage = DrawUtil.createTempStage(img.width, img.height);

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
      const scaledPoints = DrawUtil.getScaledXYPointsFromImageScale(
        line.points,
        canvasState.imagePosition,
        canvasState.imageScale,
      );

      const lineNode = new Konva.Line({
        points: scaledPoints,
        stroke: line.mode === MinorAdjustMode.pen ? "black" : "white",
        strokeWidth: line.lineWidth / canvasState.imageScale,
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

  const undo = () => {
    if (confirmedMinorAdjustTargetLines.length === 0) return;

    const newConfirmedMinorAdjustTargetLines = [...confirmedMinorAdjustTargetLines];
    newConfirmedMinorAdjustTargetLines.pop();
    setConfirmedMinorAdjustTargetLines(newConfirmedMinorAdjustTargetLines);
    renderStage(newConfirmedMinorAdjustTargetLines);
  };

  const handleOperateMinorAdjust = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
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
          originalSize: currentInputImage.originalSize,
          config: null,
          filledImage: null,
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

  const pointOnMouseDown = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    if (canvasState.isPanning) {
      setCanvasState((prev) => ({
        ...prev,
        isPanning: true,
        dragStartPosition: { x: pos.x - stage.x(), y: pos.y - stage.y() },
      }));
    } else {
      const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
      const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
      if (minorAdjustParams.mode === MinorAdjustMode.eraser) {
        setCurrentMinorAdjustEraserTargetLines([adjustedX, adjustedY, adjustedX + 0.001, adjustedY + 0.001]);
      } else {
        setCurrentMinorAdjustPenTargetLines([adjustedX, adjustedY, adjustedX + 0.001, adjustedY + 0.001]);
      }
    }
  };
  const drawOnMouseMove = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    if (canvasState.isPanning) {
      setCanvasState((prev) => ({
        ...prev,
        stagePosition: { x: pos.x - prev.dragStartPosition.x, y: pos.y - prev.dragStartPosition.y },
      }));
    } else {
      const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
      const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
      if (minorAdjustParams.mode === MinorAdjustMode.eraser) {
        setCurrentMinorAdjustEraserTargetLines([...currentMinorAdjustEraserTargetLines, adjustedX, adjustedY]);
      } else {
        setCurrentMinorAdjustPenTargetLines([...currentMinorAdjustPenTargetLines, adjustedX, adjustedY]);
      }
    }
  };
  const confirmOnMouseUp = () => {
    if (canvasState.isPanning) {
      return;
    }
    if (!currentInputImage) return;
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
    renderStage(newMinorAdjustTargetLines);
  };

  const handleZoomOut = () => {
    setCanvasState((prev) => computeCanvasUiState(prev, prev.stageScale / ZOOM_RATE));
  };
  const handleZoomIn = () => {
    setCanvasState((prev) => computeCanvasUiState(prev, prev.stageScale * ZOOM_RATE));
  };

  const handlePanning = () => {
    setCanvasState((prev) => ({
      ...prev,
      isPanning: !prev.isPanning,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>消しゴム又はペンを選択し、太さを調節した後、ネームを修正してください</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item></Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        {currentInputImage?.url && (
          <Grid item xs={12}>
            <Box display={"flex"} alignItems={"center"} flexDirection={"row"}>
              <Tooltip title="画像を縮小します">
                <IconButton size="small" onClick={handleZoomOut}>
                  <ZoomOutOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Typography variant="subtitle2" component="div" align="center">
                {Math.floor(canvasState.stageScale * 100)}%
              </Typography>
              <Tooltip title="画像を拡大します">
                <IconButton size="small" onClick={handleZoomIn}>
                  <ZoomInOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="位置を調整します">
                <IconButton
                  size="small"
                  onClick={handlePanning}
                  sx={{
                    backgroundColor: canvasState.isPanning ? "#1976d2" : "transparent",
                    color: canvasState.isPanning ? "white" : "#666666",
                    "&:hover": {
                      backgroundColor: canvasState.isPanning ? "#1565c0" : "rgba(255, 255, 255, 0.08)",
                    },
                  }}
                >
                  <PanToolOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
        )}
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <ImageCanvas
              ref={inputImageCanvasRef}
              imageUrl={currentInputImage.url}
              mouseDownAction={pointOnMouseDown}
              mouseMoveAction={drawOnMouseMove}
              mouseUpAction={confirmOnMouseUp}
              useHoverCircle
              lineWidth={minorAdjustParams.currentLineWidth}
              isPenMode={minorAdjustParams.mode === "pen"}
            >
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
            </ImageCanvas>
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {minorAdjustProcess.isSubmitting ? (
          <LinerProgressBar
            currentProgress={minorAdjustProcess.progress}
            maxProgress={DEFAULT_MAX_PROGRESS}
            progressMilSec={1000}
            cancelProcess={cancelProcess}
            setProgress={setProgress}
          />
        ) : (
          <Button onClick={handleOperateMinorAdjust} variant="contained" color="primary" tabIndex={-1}>
            実行
          </Button>
        )}
      </ExecuteButtonContainer>
    </Fragment>
  );
};

export default MinorAdjustToolContent;
