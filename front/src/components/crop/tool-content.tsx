import PanToolOutlinedIcon from "@mui/icons-material/PanToolOutlined";
import ZoomInOutlinedIcon from "@mui/icons-material/ZoomInOutlined";
import ZoomOutOutlinedIcon from "@mui/icons-material/ZoomOutOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type { KonvaEventObject } from "konva/lib/Node";
import { useRef, useState } from "react";
import { Rect } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import { computeCanvasUiState } from "../../states/canvas-functions";
import {
  accessTokenState,
  canvasUiState,
  cropParamsState,
  cropProcessState,
  currentInputImageState,
  currentOutputImageState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { EditorMenu, ZOOM_RATE } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";
import ExecuteButtonContainer from "../common/execute-button-container";
import InputImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const BLUE_RGBA = [0, 0, 255, 1];

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [cropRequestParams, setCropRequestParams] = useRecoilState(cropParamsState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [cropTargetRect, setCropTargetRect] = useState<
    | {
        x: number;
        y: number;
        width: number;
        height: number;
      }
    | undefined
  >(undefined);
  const [cropProcess, setCropProcess] = useRecoilState(cropProcessState);
  const [canvasState, setCanvasState] = useRecoilState(canvasUiState);
  const canvasStateValue = useRecoilValue(canvasUiState);
  const isCanceledRef = useRef(false);

  const handleOperateCrop = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setCropProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const croppedImage = await AIProcessRequest.crop(accessToken, currentInputImage.file, cropRequestParams);
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setCropProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const imageUrl = URL.createObjectURL(croppedImage.blob);
      const file = new File([croppedImage.blob], currentInputImage.file.name, { type: croppedImage.blob.type });
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.crop,
          croppedArea: cropRequestParams.cropTargetRect,
          originalSize: croppedImage.originalSize,
          createdAt: new Date().toISOString(),
          config: null,
          filledImage: null,
        },
        ...prev.map((history) => history),
      ]);
      setCurrentOutputImage({ file, url: imageUrl });
      setCropRequestParams({ ...cropRequestParams, cropTargetRect: null });
      setIsOpenRightSideMenu(true);
      setCropTargetRect(undefined);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("切り抜き処理に失敗しました。");
      }
    }
    setCropProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const setProgress = (nextProgress: number) => {
    setCropProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setCropProcess((prev) => ({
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
      setCropTargetRect({ x: adjustedX, y: adjustedY, width: 0, height: 0 });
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
      if (!cropTargetRect) return;
      const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
      const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
      const width = adjustedX - cropTargetRect.x;
      const height = adjustedY - cropTargetRect.y;
      setCropTargetRect({
        ...cropTargetRect,
        width,
        height,
      });
    }
  };

  const confirmOnMouseUp = () => {
    if (!currentInputImage) return;
    if (canvasState.isPanning) {
      return;
    }
    const rect = cropTargetRect
      ? [
          (cropTargetRect.x - canvasStateValue.imagePosition.x) / canvasStateValue.imageScale,
          (cropTargetRect.y - canvasStateValue.imagePosition.y) / canvasStateValue.imageScale,
          cropTargetRect.width / canvasStateValue.imageScale,
          cropTargetRect.height / canvasStateValue.imageScale,
        ]
      : null;
    if (!rect) {
      setCropRequestParams((prev) => ({ ...prev, cropTargetRect: null }));
      return;
    }
    const startX = rect[0];
    const startY = rect[1];
    const width = rect[2];
    const height = rect[3];

    const img = new window.Image();
    img.src = currentInputImage.url;

    const imageWidth = img.width;
    const imageHeight = img.height;
    const left = Math.min(startX, startX + width);
    const upper = Math.min(startY, startY + height);
    const right = Math.max(startX, startX + width);
    const lower = Math.max(startY, startY + height);

    if (left < 0 || upper < 0 || right > imageWidth || lower > imageHeight) {
      setCropTargetRect(undefined);
      setCropRequestParams((prev) => ({ ...prev, cropTargetRect: null }));
      return;
    }

    const formatRect: [number, number, number, number] = [left, upper, right, lower];
    setCropRequestParams((prev) => ({ ...prev, cropTargetRect: formatRect }));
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
          <Typography>ネームから、切り抜きたい領域をドラッグで選択して下さい</Typography>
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
            <InputImageCanvas
              imageUrl={currentInputImage.url}
              mouseDownAction={pointOnMouseDown}
              mouseMoveAction={drawOnMouseMove}
              mouseUpAction={confirmOnMouseUp}
            >
              {cropTargetRect && (
                <Rect
                  x={cropTargetRect.x}
                  y={cropTargetRect.y}
                  width={cropTargetRect.width}
                  height={cropTargetRect.height}
                  stroke={`rgba(${BLUE_RGBA.join(",")})`}
                  fill={DrawUtil.getOpacifiedColor(BLUE_RGBA, 0.3)}
                  strokeWidth={2}
                />
              )}
            </InputImageCanvas>
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {cropProcess.isSubmitting ? (
          <LinerProgressBar
            currentProgress={cropProcess.progress}
            maxProgress={90}
            progressMilSec={100}
            cancelProcess={cancelProcess}
            setProgress={setProgress}
          />
        ) : (
          <Button onClick={handleOperateCrop} variant="contained" color="primary" tabIndex={-1}>
            実行
          </Button>
        )}
      </ExecuteButtonContainer>
    </Fragment>
  );
};

export default CropToolContent;
