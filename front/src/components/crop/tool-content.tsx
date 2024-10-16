import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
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
import { EditorMenu } from "../../types/const";
import InputImageCanvas from "../common/input-image-canvas";
import LinerProgressBar from "../common/liner-progress-bar-v2";
import OutputImageCanvas from "../common/output-image-canvas";

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [cropRequestParams, setCropRequestParams] = useRecoilState(cropParamsState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [cropTargetRect, setCropTargetRect] = useState<
    | {
        x: number; // first x coordinate
        y: number; // first y coordinate
        width: number;
        height: number;
      }
    | undefined
  >(undefined);
  const [cropProcess, setCropProcess] = useRecoilState(cropProcessState);
  const isCanceledRef = useRef(false);

  const handleOperateCrop = async () => {
    if (!currentInputImage?.file) return;
    setCropProcess((prev) => ({
      ...prev,
      progress: { completeMilSec: 1000, maxProgress: 90, currentProgress: 0 },
      isSubmitting: true,
    }));
    try {
      const croppedImage = await AIProcessRequest.crop(accessToken, currentInputImage.file, cropRequestParams);
      if (isCanceledRef.current === true) {
        console.log("canceled");
        isCanceledRef.current = false;
        setCropProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      const imageUrl = URL.createObjectURL(croppedImage);
      const file = new File([croppedImage], currentInputImage.file.name, { type: croppedImage.type });
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: imageUrl,
          file: file,
          isSelecting: false,
          operation: EditorMenu.crop,
          croppedArea: cropRequestParams.cropTargetRect,
          createdAt: new Date().toISOString(),
        },
        ...prev.map((history) => history),
      ]);
      setCurrentOutputImage({ file, url: imageUrl });
      setCropRequestParams({ ...cropRequestParams, cropTargetRect: null });
      setIsOpenRightSideMenu(true);
      setCropTargetRect(undefined);
      setCropProcess((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
    } catch (error) {
      console.error(error);
      setCropProcess((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
      alert("切り抜き処理に失敗しました。");
    }
  };

  const setProgress = (nextProgress: number) => {
    setCropProcess((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        currentProgress: nextProgress,
      },
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setCropProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography>切り抜き処理を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {cropProcess.isSubmitting ? (
            <LinerProgressBar cancelProcess={cancelProcess} progress={cropProcess.progress} setProgress={setProgress} />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateCrop} variant="contained" color="primary" tabIndex={-1}>
              切り抜き実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <InputImageCanvas
              editorMenu={EditorMenu.crop}
              url={currentInputImage.url}
              cropTargetRect={cropTargetRect}
              setCropTargetRect={setCropTargetRect}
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

export default CropToolContent;
