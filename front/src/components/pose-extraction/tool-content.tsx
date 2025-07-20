import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  poseExtractionParamsState,
  poseExtractionProcessState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import ThreeDToolContent from "../pose-extraction/three-d/tool-content";
import ExecuteButtonContainer from "../common/execute-button-container";

const PoseExtractionToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [poseExtractionProcess, setPoseExtractionProcess] = useRecoilState(poseExtractionProcessState);
  const poseExtractionRequestParams = useRecoilValue(poseExtractionParamsState);
  const isCanceledRef = useRef(false);
  const [isFetchedFbx, setIsFetchedFbx] = useState(false);
  const [fbxContentUrl, setFbxContentUrl] = useState<string | null>(null);

  const handleOperatePoseExtraction = async () => {
    if (!currentInputImage?.file) return;
    setPoseExtractionProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const outputContent = await AIProcessRequest.poseExtraction(
        accessToken,
        currentInputImage.file,
        poseExtractionRequestParams,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setPoseExtractionProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }

      const confirmedContent = outputContent;
      const contentUrl = URL.createObjectURL(confirmedContent);
      setFbxContentUrl(contentUrl);
      setIsFetchedFbx(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("ポーズ抽出処理に失敗しました。");
      }
    }
    setPoseExtractionProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const setProgress = (nextProgress: number) => {
    setPoseExtractionProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setPoseExtractionProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <>
      {isFetchedFbx && fbxContentUrl ? (
        <ThreeDToolContent url={fbxContentUrl} />
      ) : (
        <Fragment>
          <Grid container>
            <Grid item>
              <Typography width={"100%"}>ポーズ抽出を行います</Typography>
            </Grid>
            <Grid item flex={1} />
            <Grid item>
              <ExecuteButtonContainer>
                {poseExtractionProcess.isSubmitting ? (
                  <LinerProgressBar
                    currentProgress={poseExtractionProcess.progress}
                    maxProgress={DEFAULT_MAX_PROGRESS}
                    progressMilSec={1000}
                    cancelProcess={cancelProcess}
                    setProgress={setProgress}
                  />
                ) : (
                  <Button
                    onClick={handleOperatePoseExtraction}
                    variant="contained"
                    color="primary"
                    tabIndex={-1}
                  >
                    実行
                  </Button>
                )}
              </ExecuteButtonContainer>
            </Grid>
          </Grid>
          <Grid container spacing={2} mt={1}>
            <Grid item xs={6}>
              <Typography>対象画像</Typography>
              {currentInputImage?.url && (
                <ImageCanvas
                  imageUrl={currentInputImage.url}
                  mouseDownAction={() => {}}
                  mouseMoveAction={() => {}}
                  mouseUpAction={() => {}}
                />
              )}
            </Grid>
          </Grid>
        </Fragment>
      )}
    </>
  );
};

export default PoseExtractionToolContent;
