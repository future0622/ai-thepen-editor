import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment, useRef, useState } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    changeBackgroundAngleParamsState,
    changeBackgroundAngleProcessState,
    currentInputImageState,
    currentOutputImageState,
    operationHistoriesState,
    rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";
import OutputSelectionDialog from "../common/output-selection-dialog";

const ChangeBackgroundAngleToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] =
    useState(false);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<string>("");
  const changeBackgroundAngleParams = useRecoilValue(
    changeBackgroundAngleParamsState,
  );
  const [changeProcess, setChangeProcess] = useRecoilState(
    changeBackgroundAngleProcessState,
  );
  const isCanceledRef = useRef(false);

  const handleOperateChangeBackgroundAngle = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }

    setChangeProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));

    try {
      const generatedOutputs = await AIProcessRequest.changeBackgroundAngle(
        accessToken,
        currentInputImage.file,
        changeBackgroundAngleParams,
      );

      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setChangeProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }

      const generatedImages = generatedOutputs.images;
      if (generatedImages.length === 0) {
        throw new Error("生成画像が0件です");
      }

      setOutputImages(generatedImages);
      setOutputConfig(generatedOutputs.config);
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("背景アングル変更処理に失敗しました。");
      }
    }

    setChangeProcess((prev) => ({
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
        croppedArea: currentInputImage.croppedArea,
        originalSize: currentInputImage.originalSize,
        operation: EditorMenu.changeBackgroundAngle,
        createdAt: new Date().toISOString(),
        config: outputConfig,
        filledImage: null,
      },
      ...prev.map((history) => history),
    ]);
    setCurrentOutputImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  const setProgress = (nextProgress: number) => {
    setChangeProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };

  const cancelProcess = () => {
    isCanceledRef.current = true;
    setChangeProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>背景画像のアングルを変更します</Typography>
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6} container>
          <Grid item xs={12}>
            <Typography>対象画像</Typography>
          </Grid>
          <Grid item xs={12} mt={1}>
            <ExecuteButtonContainer
              executeButton={
                changeProcess.isSubmitting ? (
                  <LinerProgressBar
                    currentProgress={changeProcess.progress}
                    maxProgress={DEFAULT_MAX_PROGRESS}
                    progressMilSec={1000}
                    cancelProcess={cancelProcess}
                    setProgress={setProgress}
                  />
                ) : (
                  <Button
                    onClick={handleOperateChangeBackgroundAngle}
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
        </Grid>
        <Grid item xs={6}>
          <Typography>処理結果</Typography>
          {currentOutputImage?.url && (
            <OutputImageCanvas url={currentOutputImage.url} />
          )}
        </Grid>
      </Grid>

      <OutputSelectionDialog
        open={isOpenConfirmOutputImageDialog}
        onClose={() => setIsOpenConfirmOutputImageDialog(false)}
        handleConfirmOutputImage={handleConfirmOutputImage}
        outputImages={outputImages}
      />
    </Fragment>
  );
};

export default ChangeBackgroundAngleToolContent;
