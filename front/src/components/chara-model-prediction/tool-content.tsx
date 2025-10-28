import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { Fragment, useRef, useState } from "react";
import { useRecoilState } from "recoil";
import { charaModelPredictionParamsState } from "../../states/global-state";
import ExecuteButtonContainer from "../common/execute-button-container";
import LinerProgressBar from "../common/liner-progress-bar";

const CharaModelPredictionToolContent = () => {
  const isCanceledRef = useRef(false);
  const [showVideo, setShowVideo] = useState(false);
  const [progressStatus, setProgressStatus] = useState({
    isSubmitting: false,
    progress: 0,
  });
  const [charaModelPredictionParams, setCharaModelPredictionParams] =
    useRecoilState(charaModelPredictionParamsState);

  const handleRemoveImage = (index: number) => {
    const newImageUrls = charaModelPredictionParams.imageUrls.filter(
      (_, i) => i !== index,
    );
    setCharaModelPredictionParams({ imageUrls: newImageUrls });
  };

  const handleOperateFaceExpression = async () => {
    isCanceledRef.current = false;
    setShowVideo(false);
    setProgressStatus({
      isSubmitting: true,
      progress: 0,
    });

    try {
      // 5秒待機して、動画表示
      setTimeout(() => {
        if (!isCanceledRef.current) {
          setShowVideo(true);
          setProgressStatus({
            isSubmitting: false,
            progress: 0,
          });
        }
      }, 5000);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("モデル推定処理に失敗しました。");
      }
      setProgressStatus({
        isSubmitting: false,
        progress: 0,
      });
    }
  };

  const setProgress = (nextProgress: number) => {
    setProgressStatus((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setShowVideo(false);
    setProgressStatus({
      isSubmitting: false,
      progress: 0,
    });
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>
            キャラクターモデル推定を行います
          </Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item></Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={12}>
          <Typography>対象画像</Typography>
          <ExecuteButtonContainer
            executeButton={
              progressStatus.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={progressStatus.progress}
                  maxProgress={100}
                  progressMilSec={50}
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
            <Grid container spacing={1} pt={4}>
              {charaModelPredictionParams.imageUrls.map((url, index) => (
                <Grid item key={index} xs={12 / 5} sm={12 / 5} md={12 / 5}>
                  <Box position="relative">
                    <img
                      src={url}
                      alt={`Image ${index + 1}`}
                      style={{
                        width: "100%",
                        objectFit: "cover",
                        borderRadius: "4px",
                        border: "1px solid #ddd",
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveImage(index)}
                      sx={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                        backgroundColor: "rgba(255, 255, 255, 0.8)",
                        "&:hover": {
                          backgroundColor: "rgba(255, 255, 255, 0.9)",
                        },
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Grid>
              ))}
              {charaModelPredictionParams.imageUrls.length === 0 && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">
                    画像がアップロードされていません
                  </Typography>
                </Grid>
              )}
            </Grid>
          </ExecuteButtonContainer>
        </Grid>
        <Grid item xs={12}>
          <Typography my={4} width={"100%"}>
            {showVideo ? "モデル推定結果" : ""}
          </Typography>
          {showVideo && (
            <Box display="flex" justifyContent="center">
              <video
                src="/chara-model-predict-demo.mp4"
                autoPlay
                loop
                muted
                style={{ width: "100%", maxWidth: "600px" }}
              />
            </Box>
          )}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default CharaModelPredictionToolContent;
