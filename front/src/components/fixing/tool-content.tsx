import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  fixingParamsState,
  operationHistoriesState,
  progressState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas";
import LinearWithValueLabel from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const FixingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const fixingRequestParams = useRecoilValue(fixingParamsState);
  const [confirmedFillTargetLines, setConfirmedFillTargetLines] = useState<number[][]>([]); // [x1,y1,x2,y2...][]
  const setProgress = useSetRecoilState(progressState);

  const handleOperateFixing = async () => {
    if (!currentInputImage?.file) return;
    if (fixingRequestParams.fixPoints.length === 0) {
      alert("塗りつぶし対象が選択されていません。");
      return;
    }
    setSubmitting(true);
    setProgress({ completeMilSec: 1000, maxProgress: 90, currentProgress: 0 });
    try {
      await AIProcessRequest.fixing(accessToken, currentInputImage.file, fixingRequestParams).then((fixedImages) => {
        if (fixedImages.length === 0) {
          alert("塗りつぶし処理に失敗しました。");
          return;
        }
        setOutputImages(fixedImages);
        setIsOpenConfirmOutputImageDialog(true);
      });
    } catch (error) {
      console.error(error);
      alert("塗りつぶし処理に失敗しました。");
    }
    setConfirmedFillTargetLines([]);
    setSubmitting(false);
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

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>ラフ修正を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {submitting ? (
            <LinearWithValueLabel />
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
