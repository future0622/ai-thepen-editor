import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment, useRef } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    currentInputImageState,
    currentOutputImageState,
    faceExpressionParamsState,
    faceExpressionProcessState,
    operationHistoriesState,
    rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const FaceExpressionToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const faceExpressionRequestParams = useRecoilValue(faceExpressionParamsState);
  const [faceExpressionProcess, setFaceExpressionProcess] = useRecoilState(
    faceExpressionProcessState,
  );
  const isCanceledRef = useRef(false);

  const handleOperateFaceExpression = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setFaceExpressionProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const outputImage = await AIProcessRequest.faceExpression(
        accessToken,
        currentInputImage.file,
        faceExpressionRequestParams,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setFaceExpressionProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      handleConfirmOutputImage(outputImage);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("表情調整処理に失敗しました。");
      }
    }
    setFaceExpressionProcess((prev) => ({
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
        operation: EditorMenu.faceExpression,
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
  };

  const setProgress = (nextProgress: number) => {
    setFaceExpressionProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setFaceExpressionProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>表情調整を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item></Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <ExecuteButtonContainer
            executeButton={
              faceExpressionProcess.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={faceExpressionProcess.progress}
                  maxProgress={DEFAULT_MAX_PROGRESS}
                  progressMilSec={1000}
                  cancelProcess={cancelProcess}
                  setProgress={setProgress}
                />
              ) : (
                <Button
                  onClick={handleOperateFaceExpression}
                  variant="contained"
                  color="primary"
                  tabIndex={-1}
                >
                  実行
                </Button>
              )
            }
          >
            <Typography>対象画像</Typography>
            {currentInputImage?.url && (
              <ImageCanvas imageUrl={currentInputImage.url} />
            )}
          </ExecuteButtonContainer>
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && (
            <OutputImageCanvas url={currentOutputImage.url} />
          )}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default FaceExpressionToolContent;
