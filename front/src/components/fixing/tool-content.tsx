import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Konva from "konva";
import { Fragment, useRef, useState } from "react";
import { Line } from "react-konva";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    canvasUiState,
    currentInputImageState,
    currentOutputImageState,
    fixingDrawLineState,
    fixingParamsState,
    fixingProcessState,
    operationHistoriesState,
    rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas, {
    type InputImageCanvasRef,
} from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";
import OutputSelectionDialog from "../common/output-selection-dialog";

const RED_RGBA = [255, 0, 0, 1];
const FixingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const inputImageCanvasRef = useRef<InputImageCanvasRef>(null);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] =
    useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [fixingRequestParams, setFixingRequestParams] =
    useRecoilState(fixingParamsState);
  const [fixingDrawLine, setFixingDrawLine] =
    useRecoilState(fixingDrawLineState);
  const [fixingProcess, setFixingProcess] = useRecoilState(fixingProcessState);
  const isCanceledRef = useRef(false);
  const [currentFillTargetLines, setCurrentFillTargetLines] = useState<
    number[]
  >([]); // [x,y]
  const canvasState = useRecoilValue(canvasUiState);

  const handleOperateFixing = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setFixingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const fixedImages = await AIProcessRequest.fixing(
        accessToken,
        currentInputImage.file,
        fixingRequestParams,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setFixingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      if (fixedImages.length === 0) {
        throw Error;
      }
      setOutputImages(fixedImages);
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("塗りつぶし処理に失敗しました。");
      }
    }
    setFixingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleConfirmOutputImage = (confirmedImage: Blob) => {
    if (!currentInputImage?.file) return;
    const imageUrl = URL.createObjectURL(confirmedImage);
    const file = new File([confirmedImage], currentInputImage.file.name, {
      type: confirmedImage.type,
    });
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: imageUrl,
        file: file,
        isSelecting: false,
        operation: EditorMenu.fill,
        createdAt: new Date().toISOString(),
        croppedArea: currentInputImage.croppedArea,
        originalSize: currentInputImage.originalSize,
        config: null,
        filledImage: null,
      },
      ...prev.map((history) => history),
    ]);
    setCurrentOutputImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  const setProgress = (nextProgress: number) => {
    setFixingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setFixingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const pointOnMouseDown = (x: number, y: number) => {
    setCurrentFillTargetLines([...currentFillTargetLines, x, y]);
  };
  const drawOnMouseMove = (x: number, y: number) => {
    setCurrentFillTargetLines([...currentFillTargetLines, x, y]);
  };
  const confirmOnMouseUp = () => {
    if (!inputImageCanvasRef.current || !currentInputImage) return;
    const { stageRef, layerRef } = inputImageCanvasRef.current;
    const currentPoints = currentFillTargetLines.flat();
    const newFillTargetLines = [
      ...fixingDrawLine.confirmedFillTargetLines,
      {
        points: currentPoints,
        lineWidth: fixingRequestParams.currentLineWidth,
      },
    ];
    setFixingDrawLine({ confirmedFillTargetLines: newFillTargetLines });
    setCurrentFillTargetLines([]);

    if (!stageRef || !layerRef) return;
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

    for (const line of newFillTargetLines) {
      const scaledPoints = DrawUtil.getScaledXYPointsFromImageScale(
        line.points,
        canvasState.imagePosition,
        canvasState.imageScale,
      );
      const lineNode = new Konva.Line({
        points: scaledPoints,
        stroke: "black",
        strokeWidth: line.lineWidth / canvasState.imageScale,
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
    setFixingRequestParams((prev) => ({
      ...prev,
      points: pixelCoordinates,
    }));
  };

  const handleResetConfirmLine = () => {
    setFixingDrawLine({ confirmedFillTargetLines: [] });
    setFixingRequestParams((prev) => ({
      ...prev,
      points: [],
    }));
  };

  const handleResetRefImages = () => {
    setFixingRequestParams((prev) => ({
      ...prev,
      refImages: [],
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>
            画像をアップロードして、編集指示を記入して下さい
          </Typography>
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6} container>
          <Grid item xs={6}>
            <Typography>対象画像</Typography>
          </Grid>
          <Grid item xs={6} textAlign={"right"}>
            <Button
              onClick={handleResetConfirmLine}
              variant="outlined"
              sx={{ textColor: "black" }}
            >
              マスク領域をクリア
            </Button>
          </Grid>
          <Grid item xs={12} mt={1}>
            <ExecuteButtonContainer
              executeButton={
                fixingProcess.isSubmitting ? (
                  <LinerProgressBar
                    currentProgress={fixingProcess.progress}
                    maxProgress={DEFAULT_MAX_PROGRESS}
                    progressMilSec={1000}
                    cancelProcess={cancelProcess}
                    setProgress={setProgress}
                  />
                ) : (
                  <Button
                    onClick={handleOperateFixing}
                    variant="contained"
                    color="primary"
                    tabIndex={-1}
                  >
                    実行
                  </Button>
                )
              }
            >
              {currentInputImage?.url && (
                <ImageCanvas
                  ref={inputImageCanvasRef}
                  imageUrl={currentInputImage.url}
                  mouseDownAction={pointOnMouseDown}
                  mouseMoveAction={drawOnMouseMove}
                  mouseUpAction={confirmOnMouseUp}
                  useHoverCircle
                  lineWidth={fixingRequestParams.currentLineWidth}
                >
                  {currentFillTargetLines.length > 0 && (
                    <Line
                      points={currentFillTargetLines.flat()}
                      stroke={DrawUtil.getOpacifiedColor(RED_RGBA, 0.3)}
                      strokeWidth={fixingRequestParams.currentLineWidth}
                      lineJoin="round"
                      lineCap="round"
                    />
                  )}
                  {fixingDrawLine.confirmedFillTargetLines.map(
                    (confirmedFillTargetLine, index) => (
                      <Line
                        key={`${confirmedFillTargetLine.points[0] + confirmedFillTargetLine.points[1]}-${index}`}
                        points={confirmedFillTargetLine.points}
                        stroke={DrawUtil.getOpacifiedColor(RED_RGBA, 0.5)}
                        strokeWidth={confirmedFillTargetLine.lineWidth}
                        lineCap="round"
                        lineJoin="round"
                      />
                    ),
                  )}
                </ImageCanvas>
              )}
            </ExecuteButtonContainer>
          </Grid>
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && (
            <OutputImageCanvas url={currentOutputImage.url} />
          )}
        </Grid>
        {fixingRequestParams.refImages.length > 0 && (
          <>
            <Grid item xs={6} container>
              <Grid item xs={6}>
                <Typography>参照画像</Typography>
              </Grid>
              <Grid item xs={6} textAlign={"right"}>
                <Button
                  onClick={handleResetRefImages}
                  variant="outlined"
                  sx={{ textColor: "black" }}
                >
                  参照画像をクリア
                </Button>
              </Grid>
              {fixingRequestParams.refImages.map((refImage, index) => (
                <Grid item xs={12} mt={1} key={index}>
                  <OutputImageCanvas url={refImage.url} />
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Grid>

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

export default FixingToolContent;
