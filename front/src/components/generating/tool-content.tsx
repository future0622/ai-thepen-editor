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
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import { computeCanvasUiState } from "../../states/canvas-functions";
import {
  accessTokenState,
  canvasUiState,
  currentInputImageState,
  currentOutputImageState,
  generatingParamsState,
  generatingProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu, ZOOM_RATE } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";
import OutputSelectionDialog from "../common/output-selection-dialog";

const GeneratingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const generatingRequestParams = useRecoilValue(generatingParamsState);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<string>("");

  const [generatingProcess, setGeneratingProcess] = useRecoilState(generatingProcessState);
  const [canvasState, setCanvasState] = useRecoilState(canvasUiState);
  const isCanceledRef = useRef(false);

  const handleOperateGenerating = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    if (!generatingRequestParams.loraModel) {
      alert("キャラクターが選択されていません。");
      return;
    }
    setGeneratingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const generatedOutputs = await AIProcessRequest.generating(
        accessToken,
        currentInputImage.file,
        generatingRequestParams,
        currentInputImage.croppedArea,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setGeneratingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const generatedImages = generatedOutputs.images;
      if (generatedImages.length === 0) {
        throw new Error("生成画像が0件です");
      }
      setOutputImages(generatedImages);
      setOutputConfig(generatedOutputs.config);
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("生成処理に失敗しました。");
      }
    }
    setGeneratingProcess((prev) => ({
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
        croppedArea: currentInputImage.croppedArea,
        originalSize: currentInputImage.originalSize,
        operation: EditorMenu.generate,
        createdAt: new Date().toISOString(),
        config: outputConfig,
        filledImage: null,
      },
      ...prev.map((history) => history),
    ]);
    setCurrentOutputImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  const setProgress = (nextProgress: number) => {
    setGeneratingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setGeneratingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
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
    }
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>・キャラクターを選択して下さい</Typography>
          <Typography width={"100%"}>・ネームの様子を説明してください</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item />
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
              mouseDownAction={pointOnMouseDown}
              mouseMoveAction={drawOnMouseMove}
              mouseUpAction={() => {}}
              imageUrl={currentInputImage.url}
            />
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {generatingProcess.isSubmitting ? (
          <LinerProgressBar
            currentProgress={generatingProcess.progress}
            maxProgress={DEFAULT_MAX_PROGRESS}
            progressMilSec={1000}
            cancelProcess={cancelProcess}
            setProgress={setProgress}
          />
        ) : (
          <Button onClick={handleOperateGenerating} variant="contained" color="primary" tabIndex={-1}>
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

export default GeneratingToolContent;
