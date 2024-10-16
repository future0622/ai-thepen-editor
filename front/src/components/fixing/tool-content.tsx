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
  fixingParamsState,
  fixingProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas";
import LinerProgressBar from "../common/liner-progress-bar-v2";
import OutputImageCanvas from "../common/output-image-canvas";

const FixingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const fixingRequestParams = useRecoilValue(fixingParamsState);
  const [confirmedFillTargetLines, setConfirmedFillTargetLines] = useState<number[][]>([]); // [x1,y1,x2,y2...][]

  const [fixingProcess, setFixingProcess] = useRecoilState(fixingProcessState);

  const isCanceledRef = useRef(false);
  // const [submitting, setSubmitting] = useRecoilState(submittingState);
  // const setProgress = useSetRecoilState(progressState);

  const handleOperateFixing = async () => {
    if (!currentInputImage?.file) return;
    if (fixingRequestParams.fixPoints.length === 0) {
      alert("塗りつぶし対象が選択されていません。");
      return;
    }
    setFixingProcess((prev) => ({
      ...prev,
      progress: {
        completeMilSec: 1000,
        maxProgress: 90,
        currentProgress: 0,
      },
      isSubmitting: true,
    }));
    try {
      const fixedImages = await AIProcessRequest.fixing(accessToken, currentInputImage.file, fixingRequestParams);
      if (isCanceledRef.current === true) {
        console.log("canceled");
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
      setFixingProcess((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
      setOutputImages(fixedImages);
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      setFixingProcess((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
      alert("塗りつぶし処理に失敗しました。");
    }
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
      progress: {
        ...prev.progress,
        currentProgress: nextProgress,
      },
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setFixingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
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
              cancelProcess={cancelProcess}
              progress={fixingProcess.progress}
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
              editorMenu={EditorMenu.fill}
              url={currentInputImage.url}
              confirmedFillTargetLines={confirmedFillTargetLines}
              setConfirmedFillTargetLines={setConfirmedFillTargetLines}
            />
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

export default FixingToolContent;
