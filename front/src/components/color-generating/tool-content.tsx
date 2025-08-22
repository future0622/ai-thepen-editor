import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import { colorGeneratingParamsState } from "../../states/color-generating-params-state";
import {
  accessTokenState,
  colorGeneratingProcessState,
  currentInputImageState,
  currentOutputImageState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas, { InputImageCanvasRef } from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const ColorGeneratingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const inputImageCanvasRef = useRef<InputImageCanvasRef>(null);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [colorGeneratingProcess, setColorGeneratingProcess] = useRecoilState(colorGeneratingProcessState);
  const colorGeneratingParams = useRecoilValue(colorGeneratingParamsState);
  const isCanceledRef = useRef(false);

  const handleOperateColorGenerating = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setColorGeneratingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const fixedImages = await AIProcessRequest.colorGenerating(
        accessToken,
        currentInputImage.file,
        colorGeneratingParams.referenceImage,
        colorGeneratingParams.customPalette
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setColorGeneratingProcess((prev) => ({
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
        alert("カラー生成処理に失敗しました。");
      }
    }
    setColorGeneratingProcess((prev) => ({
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
        operation: EditorMenu.colorGenerating,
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
    setColorGeneratingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setColorGeneratingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>カラー生成を行います</Typography>
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {colorGeneratingProcess.isSubmitting ? (
          <LinerProgressBar
            currentProgress={colorGeneratingProcess.progress}
            maxProgress={DEFAULT_MAX_PROGRESS}
            progressMilSec={1000}
            cancelProcess={cancelProcess}
            setProgress={setProgress}
          />
        ) : (
          <Button onClick={handleOperateColorGenerating} variant="contained" color="primary" tabIndex={-1}>
            実行
          </Button>
        )}
      </ExecuteButtonContainer>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6} container>
          <Grid item xs={6}>
            <Typography>対象画像</Typography>
          </Grid>
          <Grid item xs={12} mt={1}>
            {currentInputImage?.url && (
              <ImageCanvas
                ref={inputImageCanvasRef}
                imageUrl={currentInputImage.url}
                mouseDownAction={() => { }}
                mouseMoveAction={() => { }}
                mouseUpAction={() => { }}
                useHoverCircle
                lineWidth={1}
              />
            )}
          </Grid>
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>

      {/* CONFIRM DIALOG */}
      <Dialog fullWidth maxWidth="md" open={isOpenConfirmOutputImageDialog}>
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

export default ColorGeneratingToolContent;
