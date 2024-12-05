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
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  faceInpaintParamsState,
  faceInpaintProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const FaceInpaintToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<string>("");
  const [faceInpaintRequestParams, setFaceInpaintRequestParams] = useRecoilState(faceInpaintParamsState);
  const [confirmedFaceInpaintTargetLines, setConfirmedFaceInpaintTargetLines] = useState<
    { points: number[]; lineWidth: number }[]
  >([]); // points: [x1,y1,x2,y2...]
  const [faceInpaintProcess, setFaceInpaintProcess] = useRecoilState(faceInpaintProcessState);
  const isCanceledRef = useRef(false);

  const handleOperateFaceInpaint = async () => {
    if (!currentInputImage?.file) return;
    if (faceInpaintRequestParams.fixPointsWithLineWidth.length === 0) {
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
      setOutputConfig(generatedOutputs.config);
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
    setFaceInpaintRequestParams((prev) => ({
      ...prev,
      fixPointsWithLineWidth: [],
    }));
    setConfirmedFaceInpaintTargetLines([]);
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
        config: outputConfig,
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

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>部分修正を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {faceInpaintProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={faceInpaintProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={1000}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateFaceInpaint} variant="contained" color="primary" tabIndex={-1}>
              部分修正を実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <Typography>対象画像</Typography>
          {currentInputImage?.url && (
            <ImageCanvas
              editorMenu={EditorMenu.faceInpaint}
              url={currentInputImage.url}
              confirmedFaceInpaintTargetLines={confirmedFaceInpaintTargetLines}
              setConfirmedFaceInpaintTargetLines={setConfirmedFaceInpaintTargetLines}
            />
          )}
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
        <Grid item xs={6}>
          <Typography>参照画像</Typography>
          {faceInpaintRequestParams.refImage && <OutputImageCanvas url={faceInpaintRequestParams.refImage.url} />}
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
            {outputImages.map((image, idx) => (
              <Grid item key={idx} xs={6}>
                <img
                  onDoubleClick={() => handleConfirmOutputImage(image)}
                  src={URL.createObjectURL(image)}
                  alt="Preview"
                  style={{ maxWidth: "100%", border: "1px solid lightgray" }}
                />
              </Grid>
            ))}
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

export default FaceInpaintToolContent;
