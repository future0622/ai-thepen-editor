import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { Fragment, useRef } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    currentInputImageState,
    rightSideMenuState,
    taggingParamsState,
    taggingProcessState,
    tagsState,
} from "../../states/global-state";
import {
    CANVAS_BACKGROUND_COLOR,
    DEFAULT_MAX_PROGRESS,
} from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import LinerProgressBar from "../common/liner-progress-bar";

const TaggingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentImage = useRecoilValue(currentInputImageState);
  const taggingRequestParams = useRecoilValue(taggingParamsState);
  const [taggingProcess, setTaggingProcess] =
    useRecoilState(taggingProcessState);
  const [tags, setTags] = useRecoilState(tagsState);
  const isCanceledRef = useRef(false);

  const handleOperateTagging = async () => {
    if (!currentImage?.file) return;
    setTaggingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const tags = await AIProcessRequest.tagging(
        accessToken,
        currentImage.file,
        taggingRequestParams,
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setTaggingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      setTags(tags.join(", "));
      alert(
        "タグ付処理が完了しました。タグ情報をコピーして、クリップボードにコピーしてください。",
      );
      setIsOpenRightSideMenu(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("タグ付け処理に失敗しました。");
      }
    }
    setTaggingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(tags).then(() => {
      alert("タグ情報をクリップボードにコピーしました");
    });
  };

  const setProgress = (nextProgress: number) => {
    setTaggingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setTaggingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>タグ付け処理を行います</Typography>
        </Grid>
        <Grid item flexGrow={1} />
        <Grid item></Grid>
      </Grid>
      {currentImage?.url && (
        <Grid container spacing={2} mt={0}>
          <Grid item xs={6}>
            <ExecuteButtonContainer
              executeButton={
                taggingProcess.isSubmitting ? (
                  <LinerProgressBar
                    currentProgress={taggingProcess.progress}
                    maxProgress={DEFAULT_MAX_PROGRESS}
                    progressMilSec={200}
                    cancelProcess={cancelProcess}
                    setProgress={setProgress}
                  />
                ) : (
                  <Button
                    onClick={handleOperateTagging}
                    variant="contained"
                    color="primary"
                    tabIndex={-1}
                  >
                    実行
                  </Button>
                )
              }
            >
              <Box
                textAlign={"center"}
                height={"70vh"}
                paddingX={2}
                paddingY={4}
                sx={{ background: CANVAS_BACKGROUND_COLOR }}
              >
                <img
                  src={currentImage.url}
                  alt="Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  }}
                />
              </Box>
            </ExecuteButtonContainer>
          </Grid>

          <Grid item xs={6}>
            <ExecuteButtonContainer
              executeButton={
                <Tooltip title="クリップボードにコピー">
                  <Button
                    variant="contained"
                    startIcon={<ContentCopyIcon />}
                    onClick={handleCopyToClipboard}
                  >
                    コピー
                  </Button>
                </Tooltip>
              }
            >
              <TextField
                fullWidth
                multiline
                rows={20}
                label="タグ"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                variant="outlined"
              />
            </ExecuteButtonContainer>
          </Grid>
        </Grid>
      )}
    </Fragment>
  );
};

export default TaggingToolContent;
