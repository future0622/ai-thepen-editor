import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment, useRef, useState } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    cropParamsState,
    cropProcessState,
    currentInputImageState,
    currentOutputImageState,
    operationHistoriesState,
    rightSideMenuState,
} from "../../states/global-state";
import { type CropTargetRect, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [cropRequestParams, setCropRequestParams] =
    useRecoilState(cropParamsState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const [cropTargetRect, setCropTargetRect] = useState<
    CropTargetRect | undefined
  >(undefined);
  const [cropProcess, setCropProcess] = useRecoilState(cropProcessState);
  const isCanceledRef = useRef(false);

  const handleOperateCrop = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    setCropProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const croppedImage = await AIProcessRequest.crop(
        accessToken,
        currentInputImage.file,
        cropRequestParams,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setCropProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const imageUrl = URL.createObjectURL(croppedImage.blob);
      const file = new File([croppedImage.blob], currentInputImage.file.name, {
        type: croppedImage.blob.type,
      });
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.crop,
          croppedArea: cropRequestParams.cropTargetRect,
          originalSize: croppedImage.originalSize,
          createdAt: new Date().toISOString(),
          config: null,
          filledImage: null,
        },
        ...prev.map((history) => history),
      ]);
      setCurrentOutputImage({ file, url: imageUrl });
      setCropRequestParams({ ...cropRequestParams, cropTargetRect: null });
      setIsOpenRightSideMenu(true);
      setCropTargetRect(undefined);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("切り抜き処理に失敗しました。");
      }
    }
    setCropProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const setProgress = (nextProgress: number) => {
    setCropProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setCropProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const pointOnMouseDown = (x: number, y: number) => {
    setCropTargetRect({ x, y, width: 0, height: 0 });
  };

  const drawOnMouseMove = (x: number, y: number) => {
    if (!cropTargetRect) return;
    const width = x - cropTargetRect.x;
    const height = y - cropTargetRect.y;
    setCropTargetRect({
      ...cropTargetRect,
      width,
      height,
    });
  };

  const confirmOnMouseUp = () => {
    if (!currentInputImage) return;
    if (!cropTargetRect) {
      setCropRequestParams((prev) => ({ ...prev, cropTargetRect: null }));
      return;
    }
    const startX = cropTargetRect.x;
    const startY = cropTargetRect.y;
    const width = cropTargetRect.width;
    const height = cropTargetRect.height;

    const img = new window.Image();
    img.src = currentInputImage.url;

    const imageWidth = img.width;
    const imageHeight = img.height;
    const left = Math.min(startX, startX + width);
    const upper = Math.min(startY, startY + height);
    const right = Math.max(startX, startX + width);
    const lower = Math.max(startY, startY + height);

    if (left < 0 || upper < 0 || right > imageWidth || lower > imageHeight) {
      const adjustedLeft = Math.max(0, left);
      const adjustedUpper = Math.max(0, upper);
      const adjustedRight = Math.min(imageWidth, right);
      const adjustedLower = Math.min(imageHeight, lower);

      const formatRect: [number, number, number, number] = [
        adjustedLeft,
        adjustedUpper,
        adjustedRight,
        adjustedLower,
      ];
      setCropTargetRect({
        x: adjustedLeft,
        y: adjustedUpper,
        width: adjustedRight - adjustedLeft,
        height: adjustedLower - adjustedUpper,
      });
      setCropRequestParams((prev) => ({ ...prev, cropTargetRect: formatRect }));
      return;
    }

    const formatRect: [number, number, number, number] = [
      left,
      upper,
      right,
      lower,
    ];
    setCropRequestParams((prev) => ({ ...prev, cropTargetRect: formatRect }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography>
            ネームから、切り抜きたい領域をドラッグで選択して下さい
          </Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid />
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <ExecuteButtonContainer
            executeButton={
              cropProcess.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={cropProcess.progress}
                  maxProgress={90}
                  progressMilSec={100}
                  cancelProcess={cancelProcess}
                  setProgress={setProgress}
                />
              ) : (
                <Button
                  onClick={handleOperateCrop}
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
              <ImageCanvas
                imageUrl={currentInputImage.url}
                mouseDownAction={pointOnMouseDown}
                mouseMoveAction={drawOnMouseMove}
                mouseUpAction={confirmOnMouseUp}
                cropRect={cropTargetRect}
              />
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

export default CropToolContent;
