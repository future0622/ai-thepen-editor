import { Box, Button, Grid, Typography } from "@mui/material";
import { FC, Fragment, useState } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  operationHistoriesState,
  upscaleParamsState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import InputImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const FinishBatchToolContent: FC = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const upscaleParams = useRecoilValue(upscaleParamsState);

  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [progress, setProgress] = useState(0);

  const executeUpscale = async (file: File) => {
    if (!currentInputImage?.file) return;
    setCurrentStep("拡大処理中...");
    const response = await AIProcessRequest.upscale(accessToken, currentInputImage.file, upscaleParams);
    if (response) {
      const blob = new Blob([response], { type: "image/png" });
      const upscaledFile = new File([blob], file.name, { type: "image/png" });
      const url = URL.createObjectURL(blob);
      return { file: upscaledFile, url };
    }
    return null;
  };

  const executeTransparent = async (file: File) => {
    setCurrentStep("背景透明化処理中...");
    if (!currentInputImage?.file) return;
    const response = await AIProcessRequest.transparent(accessToken, file);
    if (response) {
      const blob = new Blob([response], { type: "image/png" });
      const transparentFile = new File([blob], file.name, { type: "image/png" });
      const url = URL.createObjectURL(blob);
      return { file: transparentFile, url };
    }
    return null;
  };

  const executePlacing = async (file: File) => {
    if (!currentInputImage?.croppedArea || !currentInputImage?.originalSize) return null;
    setCurrentStep("ネームへの再配置処理中...");
    const response = await AIProcessRequest.placing(
      accessToken,
      file,
      currentInputImage.croppedArea,
      currentInputImage.originalSize,
    );
    if (response) {
      const blob = new Blob([response], { type: "image/png" });
      const placedFile = new File([blob], file.name, { type: "image/png" });
      const url = URL.createObjectURL(blob);
      return { file: placedFile, url };
    }
    return null;
  };

  const handleBatchProcess = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setIsProcessing(true);
    setProgress(0);

    try {
      // 拡大処理
      setProgress(10);
      const upscaleResult = await executeUpscale(currentInputImage.file);
      if (!upscaleResult) {
        setCurrentStep("拡大処理に失敗しました");
        return;
      }

      // 背景透明化処理
      setProgress(40);
      const transparentResult = await executeTransparent(upscaleResult.file);
      if (!transparentResult) {
        setCurrentStep("背景透明化処理に失敗しました");
        return;
      }


      // ネームへの再配置処理（切り抜き済みの場合のみ）
      setProgress(70);
      if (currentInputImage.croppedArea && currentInputImage.originalSize) {
        const placingResult = await executePlacing(transparentResult.file);
        if (!placingResult) {
          setCurrentStep("ネームへの再配置処理に失敗しました");
          return;
        }
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: placingResult.url,
            file: placingResult.file,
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
        setProgress(100);
        setCurrentStep("処理完了");

        // 最終結果のみ履歴に追加
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: placingResult.url,
            file: placingResult.file,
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

        // 結果を設定
        setCurrentOutputImage({
          file: placingResult.file,
          url: placingResult.url,
        });
      } else {
        setCurrentStep("切り抜き情報がありません。ネームへの再配置処理をスキップします。");
        setProgress(100);

        // 最終結果のみ履歴に追加
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: transparentResult.url,
            file: transparentResult.file,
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

        setCurrentOutputImage({
          file: transparentResult.file,
          url: transparentResult.url,
        });
      }
    } catch (error) {
      console.error("Batch process error:", error);
      setCurrentStep("エラーが発生しました");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setCurrentStep(""), 3000);
    }
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography>拡大、背景透明化、ネームへの再配置を実行します</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item></Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <InputImageCanvas
              imageUrl={currentInputImage.url}
              mouseDownAction={() => { }}
              mouseMoveAction={() => { }}
              mouseUpAction={() => { }}
            ></InputImageCanvas>
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {isProcessing ? (
          <Box display="flex" flexDirection="column" alignItems="center">
            <Typography>{currentStep}</Typography>

            <LinerProgressBar
              currentProgress={progress}
              maxProgress={100}
              progressMilSec={100}
              cancelProcess={() => setIsProcessing(false)}
              setProgress={setProgress}
            />
          </Box>
        ) : (
          <Button onClick={handleBatchProcess} variant="contained" color="primary" tabIndex={-1}>
            実行
          </Button>
        )}
      </ExecuteButtonContainer>
    </Fragment>
  );
};

export default FinishBatchToolContent;
