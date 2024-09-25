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
  currentImageState,
  generatingParamsState,
  operationHistoriesState,
  progressState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/image-canvas";
import LinearWithValueLabel from "../common/liner-progress-bar";

const GeneratingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const generatingRequestParams = useRecoilValue(generatingParamsState);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const setProgress = useSetRecoilState(progressState);

  const handleOperateGenerating = async () => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    setProgress({ completeMilSec: 1000, maxProgress: 90, currentProgress: 0 });
    try {
      await AIProcessRequest.generating(accessToken, currentImage.file, generatingRequestParams).then(
        (generatedImages) => {
          if (generatedImages.length === 0) {
            alert("生成処理に失敗しました。");
            return;
          }
          setOutputImages(generatedImages);
          setIsOpenConfirmOutputImageDialog(true);
        },
      );
    } catch (error) {
      console.error(error);
      alert("生成処理に失敗しました。");
    }
    setSubmitting(false);
  };

  const handleConfirmOutputImage = (confirmedImage: Blob) => {
    if (!currentImage?.file) return;
    const imageUrl = URL.createObjectURL(confirmedImage);
    const file = new File([confirmedImage], currentImage.file.name, { type: confirmedImage.type });
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: imageUrl,
        file: file,
        isSelecting: true,
        operation: EditorMenu.generate,
        createdAt: new Date().toISOString(),
      },
      ...prev.map((history) => ({ ...history, isSelecting: false })),
    ]);
    setCurrentImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>ペン入れ処理</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {submitting ? (
            <LinearWithValueLabel />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateGenerating} variant="contained" color="primary" tabIndex={-1}>
              ペン入れ実行
            </Button>
          )}
        </Grid>
      </Grid>
      {currentImage?.url && <ImageCanvas editorMenu={EditorMenu.generate} url={currentImage.url} />}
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

export default GeneratingToolContent;
