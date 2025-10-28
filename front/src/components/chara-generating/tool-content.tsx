import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment, useRef, useState } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    charaGeneratingParamsState,
    charaGeneratingProcessState,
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

const CharaGeneratingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] =
    useState(false);
  const charaGeneratingRequestParams = useRecoilValue(
    charaGeneratingParamsState,
  );
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<string>("");

  const [charaGeneratingProcess, setCharaGeneratingProcess] = useRecoilState(
    charaGeneratingProcessState,
  );
  const isCanceledRef = useRef(false);

  const handleOperateGenerating = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    if (!charaGeneratingRequestParams.loraModel) {
      alert("キャラクターが選択されていません。");
      return;
    }
    setCharaGeneratingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const generatedOutputs = await AIProcessRequest.charaGenerating(
        accessToken,
        currentInputImage.file,
        charaGeneratingRequestParams,
        currentInputImage.croppedArea,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setCharaGeneratingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const generatedImages = generatedOutputs.images;
      if (generatedImages.length === 0) {
        alert("生成画像が0件です");
        setCharaGeneratingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      setOutputImages(generatedImages);
      setOutputConfig(generatedOutputs.config);
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("生成処理に失敗しました。");
      }
    }
    setCharaGeneratingProcess((prev) => ({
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
        operation: EditorMenu.charaGenerating,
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
    setCharaGeneratingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setCharaGeneratingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>キャラクター出力を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item></Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <ExecuteButtonContainer
            executeButton={
              charaGeneratingProcess.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={charaGeneratingProcess.progress}
                  maxProgress={DEFAULT_MAX_PROGRESS}
                  progressMilSec={1000}
                  cancelProcess={cancelProcess}
                  setProgress={setProgress}
                />
              ) : (
                <Button
                  onClick={handleOperateGenerating}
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
      {/* CONFIRM DIALOG */}
      <OutputSelectionDialog
        open={isOpenConfirmOutputImageDialog}
        onClose={() => setIsOpenConfirmOutputImageDialog(false)}
        handleConfirmOutputImage={handleConfirmOutputImage}
        outputImages={outputImages}
      />
    </Fragment>
  );
};

export default CharaGeneratingToolContent;
