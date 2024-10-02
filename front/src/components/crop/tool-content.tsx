import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  cropParamsState,
  currentInputImageState,
  currentOutputImageState,
  operationHistoriesState,
  progressState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import InputImageCanvas from "../common/input-image-canvas";
import LinearWithValueLabel from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [cropRequestParams, setCropRequestParams] = useRecoilState(cropParamsState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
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
  const setProgress = useSetRecoilState(progressState);

  const handleOperateCrop = async () => {
    if (!currentInputImage?.file) return;

    setSubmitting(true);
    try {
      setProgress({ completeMilSec: 1000, maxProgress: 90, currentProgress: 0 });
      await AIProcessRequest.crop(accessToken, currentInputImage.file, cropRequestParams).then((croppedImage) => {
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
      });
    } catch (error) {
      console.error(error);
      alert("切り抜き処理に失敗しました。");
    }
    setSubmitting(false);
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography>切り抜き処理を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {submitting ? (
            <LinearWithValueLabel />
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
