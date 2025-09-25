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
import { AIProcessRequest } from "../../requests/ai-process-request";
import { computeCanvasUiState } from "../../states/canvas-functions";
import {
  accessTokenState,
  canvasUiState,
  currentInputImageState,
  currentOutputImageState,
  faceInpaintDrawLineState,
  faceInpaintParamsState,
  faceInpaintProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu, ZOOM_RATE } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas, { type InputImageCanvasRef } from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";
import OutputSelectionDialog from "../common/output-selection-dialog";

const GREEN_RGBA = [0, 255, 0, 1];
const FaceInpaintToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const inputImageCanvasRef = useRef<InputImageCanvasRef>(null);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<{ config: string; filledImageUrl: string }>({
    config: "",
    filledImageUrl: "",
  });
  const [faceInpaintRequestParams, setFaceInpaintRequestParams] = useRecoilState(faceInpaintParamsState);
  const [faceInpaintDrawLine, setFaceInpaintDrawLine] = useRecoilState(faceInpaintDrawLineState);
  const [faceInpaintProcess, setFaceInpaintProcess] = useRecoilState(faceInpaintProcessState);
  const [canvasState, setCanvasState] = useRecoilState(canvasUiState);
  const isCanceledRef = useRef(false);
  const [currentFaceInpaintTargetLines, setCurrentFaceInpaintTargetLines] = useState<number[]>([]); // [x,y]
  const canvasStateValue = useRecoilValue(canvasUiState);

  const handleOperateFaceInpaint = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    if (!faceInpaintRequestParams.loraModel) {
      alert("キャラクターが選択されていません。");
      return;
    }
    if (faceInpaintRequestParams.points.length === 0) {
      alert("部分修正対象が選択されていません。");
      return;
    }
    setFaceInpaintProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const generatedOutputs = await AIProcessRequest.faceInpaint(
        accessToken,
        currentInputImage.file,
        faceInpaintRequestParams,
        currentInputImage.croppedArea,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setFaceInpaintProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const fixedImages = generatedOutputs.images;
      if (fixedImages.length === 0) {
        throw Error;
      }
      setOutputImages(fixedImages);
      setOutputConfig((prev) => ({
        ...prev,
        config: generatedOutputs.config,
        filledImageUrl: generatedOutputs.filled,
      }));
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("部分修正処理に失敗しました。");
      }
    }
    setFaceInpaintProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleConfirmOutputImage = (confirmedImage: Blob) => {
    if (!currentInputImage?.file) return;
    const imageUrl = URL.createObjectURL(confirmedImage);
    const file = new File([confirmedImage], currentInputImage.file.name, { type: confirmedImage.type });
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: imageUrl,
        file: file,
        isSelecting: false,
        operation: EditorMenu.faceInpaint,
        createdAt: new Date().toISOString(),
        croppedArea: currentInputImage.croppedArea,
        originalSize: currentInputImage.originalSize,
        config: outputConfig.config,
        filledImage: outputConfig.filledImageUrl,
      },
      ...prev.map((history) => history),
    ]);
    setCurrentOutputImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  const setProgress = (nextProgress: number) => {
    setFaceInpaintProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setFaceInpaintProcess((prev) => ({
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
      setCurrentFaceInpaintTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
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
      setCurrentFaceInpaintTargetLines([...currentFaceInpaintTargetLines, pos.x, pos.y]);
    }
  };
  const confirmOnMouseUp = () => {
    if (canvasState.isPanning) {
      return;
    }
    if (!inputImageCanvasRef.current || !currentInputImage) return;
    const { stageRef, layerRef } = inputImageCanvasRef.current;
    const currentPoints = currentFaceInpaintTargetLines.flat();
    const newFaceInpaintTargetLines = [
      ...faceInpaintDrawLine.confirmedFillTargetLines,
      { points: currentPoints, lineWidth: faceInpaintRequestParams.currentLineWidth },
    ];
    setFaceInpaintDrawLine({ confirmedFillTargetLines: newFaceInpaintTargetLines });
    setCurrentFaceInpaintTargetLines([]);
    if (!stageRef.current || !layerRef.current) return;
    const img = new window.Image();
    img.src = currentInputImage.url;
    const tempStage = DrawUtil.createTempStage(img.width, img.height);

    const originalLayer = layerRef.current;
    const clonedLayer = originalLayer.clone();
    const lineNodes = clonedLayer.find("Line");
    for (const lineNode of lineNodes) {
      lineNode.destroy();
    }
    const imageNode = clonedLayer.findOne("#image-node");
    imageNode?.destroy();

    for (const line of newFaceInpaintTargetLines) {
      const scaledPoints = DrawUtil.getScaledXYPointsFromImageScale(
        line.points,
        canvasStateValue.imagePosition,
        canvasStateValue.imageScale,
      );
      const lineNode = new Konva.Line({
        points: scaledPoints,
        stroke: "black",
        strokeWidth: line.lineWidth / canvasStateValue.imageScale,
        lineCap: "round",
        lineJoin: "round",
      });
      clonedLayer.add(lineNode);
    }
    tempStage.add(clonedLayer);

    const canvas = tempStage.toCanvas();
    const context = canvas.getContext("2d");
    if (!context) return;

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixelCoordinates = DrawUtil.getAlphaCoordinates(canvas, imageData);

    setFaceInpaintRequestParams((prev) => ({
      ...prev,
      points: pixelCoordinates,
    }));
  };

  const handleResetRefImage = () => {
    setFaceInpaintRequestParams((prev) => ({
      ...prev,
      refImage: null,
    }));
  };

  const handleResetConfirmLine = () => {
    setFaceInpaintDrawLine({ confirmedFillTargetLines: [] });
    setFaceInpaintRequestParams((prev) => ({
      ...prev,
      points: [],
    }));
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
          <Typography width={"100%"} textAlign={"left"}>
            ・オートペン入れしたい領域をペンで塗りつぶしてください
          </Typography>
          <Typography width={"100%"} textAlign={"left"}>
            ・キャラクターを選択して下さい
          </Typography>
          <Typography width={"100%"} textAlign={"left"}>
            ・ネームの様子を説明してください
          </Typography>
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
        <Grid item xs={6} container>
          <Grid item xs={6}>
            <Typography>対象画像</Typography>
          </Grid>
          <Grid item xs={6} textAlign={"right"}>
            <Button onClick={handleResetConfirmLine} variant="outlined" sx={{ textColor: "black" }}>
              マスク領域をクリア
            </Button>
          </Grid>
          <Grid item xs={12} mt={1}>
            {currentInputImage?.url && (
              <ImageCanvas
                ref={inputImageCanvasRef}
                imageUrl={currentInputImage.url}
                mouseDownAction={pointOnMouseDown}
                mouseMoveAction={drawOnMouseMove}
                mouseUpAction={confirmOnMouseUp}
                useHoverCircle
                lineWidth={faceInpaintRequestParams.currentLineWidth}
              >
                {currentFaceInpaintTargetLines.length > 0 && (
                  <Line
                    points={currentFaceInpaintTargetLines}
                    stroke={DrawUtil.getOpacifiedColor(GREEN_RGBA, 0.3)}
                    strokeWidth={faceInpaintRequestParams.currentLineWidth}
                    lineJoin="round"
                    lineCap="round"
                  />
                )}
                {faceInpaintDrawLine.confirmedFillTargetLines.map((confirmedFaceInpaintTargetLine, index) => (
                  <Line
                    key={`${confirmedFaceInpaintTargetLine.points[0] + confirmedFaceInpaintTargetLine.points[1]}-${index}`}
                    points={confirmedFaceInpaintTargetLine.points}
                    stroke={DrawUtil.getOpacifiedColor(GREEN_RGBA, 0.5)}
                    strokeWidth={confirmedFaceInpaintTargetLine.lineWidth}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}
              </ImageCanvas>
            )}
          </Grid>
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
        <Grid item xs={6} container>
          <Grid item xs={6}>
            <Typography>参照画像</Typography>
          </Grid>
          <Grid item xs={6} textAlign={"right"}>
            <Button onClick={handleResetRefImage} variant="outlined" sx={{ textColor: "black" }}>
              参照画像をクリア
            </Button>
          </Grid>
          <Grid item xs={12} mt={1}>
            {faceInpaintRequestParams.refImage && <OutputImageCanvas url={faceInpaintRequestParams.refImage.url} />}
          </Grid>
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {faceInpaintProcess.isSubmitting ? (
          <LinerProgressBar
            currentProgress={faceInpaintProcess.progress}
            maxProgress={DEFAULT_MAX_PROGRESS}
            progressMilSec={1000}
            cancelProcess={cancelProcess}
            setProgress={setProgress}
          />
        ) : (
          <Button onClick={handleOperateFaceInpaint} variant="contained" color="primary" tabIndex={-1}>
            実行
          </Button>
        )}
      </ExecuteButtonContainer>

      {/* CONFIRM DIALOG */}
      <OutputSelectionDialog
        open={isOpenConfirmOutputImageDialog}
        onClose={() => setIsOpenConfirmOutputImageDialog(false)}
        handleConfirmOutputImage={handleConfirmOutputImage}
        outputImages={outputImages}
      />
    </Fragment>
  );
};

export default FaceInpaintToolContent;
