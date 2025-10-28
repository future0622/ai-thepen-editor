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
    operationHistoriesState,
    placingProcessState,
    rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const PlacingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );

  const [placingProcess, setPlacingProcess] =
    useRecoilState(placingProcessState);
  const isCanceledRef = useRef(false);

  const handleOperatePlacing = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setPlacingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      if (!currentInputImage.croppedArea) return;
      const placingImage = await AIProcessRequest.placing(
        accessToken,
        currentInputImage.file,
        currentInputImage.croppedArea,
        currentInputImage.originalSize,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setPlacingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const imageUrl = URL.createObjectURL(placingImage);
      const file = new File([placingImage], currentInputImage.file.name, {
        type: placingImage.type,
      });
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.placing,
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
        alert("コマ配置に失敗しました。");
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
          <Typography width={"100%"}>実行を押してください</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item></Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <ExecuteButtonContainer
            executeButton={
              placingProcess.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={placingProcess.progress}
                  maxProgress={DEFAULT_MAX_PROGRESS}
                  progressMilSec={500}
                  cancelProcess={cancelProcess}
                  setProgress={setProgress}
                />
              ) : (
                <Button
                  onClick={handleOperatePlacing}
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
              <ImageCanvas imageUrl={currentInputImage.url} />
            )}
          </ExecuteButtonContainer>
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && (
            <OutputImageCanvas url={currentOutputImage.url} />
          )}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default PlacingToolContent;
