import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  operationHistoriesState,
  rightSideMenuState,
  transparentProcessState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import { FileUtil } from "../../utils/file-util";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const TransparentToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);

  const [transparentProcess, setPlacingProcess] = useRecoilState(transparentProcessState);
  const isCanceledRef = useRef(false);

  const handleOperateTransparent = async () => {
    if (!currentInputImage?.file) return;
    if (!(await FileUtil.isPngFile(currentInputImage.file))) {
      alert("透過処理はPNG形式の画像のみ対応しています。");
      return;
    }
    setPlacingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const transparentImage = await AIProcessRequest.transparent(accessToken, currentInputImage.file);
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setPlacingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const imageUrl = URL.createObjectURL(transparentImage);
      const file = new File([transparentImage], currentInputImage.file.name, { type: transparentImage.type });
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.transparent,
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
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("透過処理に失敗しました。");
      }
    }
    setPlacingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };
  const setProgress = (nextProgress: number) => {
    setPlacingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setPlacingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>背景透明化処理を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {transparentProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={transparentProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={250}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateTransparent} variant="contained" color="primary" tabIndex={-1}>
              背景透明化処理を実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <ImageCanvas
              mouseDownAction={() => {}}
              mouseMoveAction={() => {}}
              mouseUpAction={() => {}}
              imageUrl={currentInputImage.url}
            />
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default TransparentToolContent;
