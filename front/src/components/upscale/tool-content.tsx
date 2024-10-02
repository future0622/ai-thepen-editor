import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  operationHistoriesState,
  progressState,
  rightSideMenuState,
  submittingState,
  upscaleParamsState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas";
import LinearWithValueLabel from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const UpscaleToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const setProgress = useSetRecoilState(progressState);

  const upscaleParams = useRecoilValue(upscaleParamsState);

  const handleOperateUpscale = async () => {
    if (!currentInputImage?.file) return;
    setSubmitting(true);
    setProgress({ completeMilSec: 1000, maxProgress: 90, currentProgress: 0 });
    try {
      await AIProcessRequest.upscale(accessToken, currentInputImage.file, upscaleParams).then((upscaleImage) => {
        const imageUrl = URL.createObjectURL(upscaleImage);
        const file = new File([upscaleImage], currentInputImage.file.name, { type: upscaleImage.type });
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: imageUrl,
            file: file,
            isSelecting: false,
            operation: EditorMenu.upscale,
            createdAt: new Date().toISOString(),
            croppedArea: currentInputImage.croppedArea,
          },
          ...prev.map((history) => history),
        ]);
        setCurrentOutputImage({ file, url: imageUrl });
        setIsOpenRightSideMenu(true);
      });
    } catch (error) {
      console.error(error);
      alert("拡大処理に失敗しました。");
    }
    setSubmitting(false);
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>拡大処理を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {submitting ? (
            <LinearWithValueLabel />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateUpscale} variant="contained" color="primary" tabIndex={-1}>
              拡大処理を実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          {currentInputImage?.url && <ImageCanvas editorMenu={EditorMenu.upscale} url={currentInputImage.url} />}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default UpscaleToolContent;
