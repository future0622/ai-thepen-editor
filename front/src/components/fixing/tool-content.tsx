import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import type { KonvaEventObject } from "konva/lib/Node";
import { useRef, useState } from "react";
import { Line } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  fixingParamsState,
  fixingProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const RED_RGBA = [255, 0, 0, 1];
const FixingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [fixingRequestParams, setFixingRequestParams] = useRecoilState(fixingParamsState);
  const [confirmedFillTargetLines, setConfirmedFillTargetLines] = useState<{ points: number[]; lineWidth: number }[]>(
    [],
  ); // points: [x1,y1,x2,y2...]
  const [fixingProcess, setFixingProcess] = useRecoilState(fixingProcessState);
  const isCanceledRef = useRef(false);
  const [currentFillTargetLines, setCurrentFillTargetLines] = useState<number[]>([]); // [x,y]

  const handleOperateFixing = async () => {
    if (!currentInputImage?.file) return;
    if (fixingRequestParams.fixPointsWithLineWidth.length === 0) {
      alert("塗りつぶし対象が選択されていません。");
      return;
    }
    setFixingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const fixedImages = await AIProcessRequest.fixing(accessToken, currentInputImage.file, fixingRequestParams);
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
    setFixingRequestParams((prev) => ({
      ...prev,
      fixPointsWithLineWidth: [],
    }));
    setConfirmedFillTargetLines([]);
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
        operation: EditorMenu.fill,
        createdAt: new Date().toISOString(),
        croppedArea: currentInputImage.croppedArea,
        config: null,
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

  const pointOnMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setCurrentFillTargetLines([...currentFillTargetLines, pos.x, pos.y]);
  };
  const drawOnMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setCurrentFillTargetLines([...currentFillTargetLines, pos.x, pos.y]);
  };
  const confirmOnMouseUp = (imagePosition: { x: number; y: number }, imageScale: { x: number; y: number }) => {
    const currentPoints = currentFillTargetLines.flat();
    const newFillTargetLines = [
      ...confirmedFillTargetLines,
      { points: currentPoints, lineWidth: fixingRequestParams.currentLineWidth },
    ];
    setConfirmedFillTargetLines(newFillTargetLines);
    setCurrentFillTargetLines([]);

    // キャンバスの座標を画像の座標に変換
    const konvaObjectPixelCoordinate = currentPoints;
    // キャンバスの座標を画像の座標に変換
    const scaledFillTargetPoints = konvaObjectPixelCoordinate.map((point, index) => {
      if (index % 2 === 0) {
        return (point - imagePosition.x) / imageScale.x;
      }
      return (point - imagePosition.y) / imageScale.y;
    });
    const scaledLineWidth = Math.floor(fixingRequestParams.currentLineWidth / ((imageScale.x + imageScale.y) / 2));

    setFixingRequestParams((prev) => ({
      ...prev,
      fixPointsWithLineWidth: [
        ...prev.fixPointsWithLineWidth,
        { points: scaledFillTargetPoints, lineWidth: scaledLineWidth },
      ],
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>ラフ修正を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {fixingProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={fixingProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={1000}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateFixing} variant="contained" color="primary" tabIndex={-1}>
              ラフ修正を実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <Typography>対象画像</Typography>
          {currentInputImage?.url && (
            <ImageCanvas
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
              {confirmedFillTargetLines.map((confirmedFillTargetLine, index) => (
                <Line
                  key={`${confirmedFillTargetLine.points[0] + confirmedFillTargetLine.points[1]}-${index}`}
                  points={confirmedFillTargetLine.points}
                  stroke={DrawUtil.getOpacifiedColor(RED_RGBA, 0.5)}
                  strokeWidth={confirmedFillTargetLine.lineWidth}
                  lineCap="round"
                  lineJoin="round"
                />
              ))}
            </ImageCanvas>
          )}
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>

      {/* CONFIRM DIALOG */}
      <Dialog
        onClose={() => setIsOpenConfirmOutputImageDialog(false)}
        fullWidth
        maxWidth="md"
        open={isOpenConfirmOutputImageDialog}
      >
        <DialogTitle>画像選択</DialogTitle>
        <DialogContent>
          <Typography fontSize={14} variant="caption">
            画像をダブルクリックして選択してください。
          </Typography>
          <Grid container spacing={2}>
            {outputImages.map((image) => {
              const imageUrl = URL.createObjectURL(image);
              return (
                <Grid item key={imageUrl} xs={6}>
                  <img
                    onDoubleClick={() => handleConfirmOutputImage(image)}
                    src={URL.createObjectURL(image)}
                    alt="Preview"
                    style={{ maxWidth: "100%", border: "1px solid lightgray" }}
                  />
                </Grid>
              );
            })}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button autoFocus color="inherit" onClick={() => setIsOpenConfirmOutputImageDialog(false)}>
            キャンセル
          </Button>
        </DialogActions>
      </Dialog>
    </Fragment>
  );
};

export default FixingToolContent;
