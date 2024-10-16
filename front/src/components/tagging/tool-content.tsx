import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  rightSideMenuState,
  taggingParamsState,
  taggingProcessState,
} from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR } from "../../types/const";
import LinerProgressBar from "../common/liner-progress-bar-v2";

const TaggingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentImage = useRecoilValue(currentInputImageState);
  const taggingRequestParams = useRecoilValue(taggingParamsState);
  const [taggingProcess, setTaggingProcess] = useRecoilState(taggingProcessState);
  const [tags, setTags] = useState<string>(taggingProcess.converted);
  const isCanceledRef = useRef(false);

  const handleOperateTagging = async () => {
    if (!currentImage?.file) return;
    setTaggingProcess((prev) => ({
      ...prev,
      progress: {
        completeMilSec: 100,
        maxProgress: 90,
        currentProgress: 0,
      },
      isSubmitting: true,
    }));
    try {
      const tags = await AIProcessRequest.tagging(accessToken, currentImage.file, taggingRequestParams);
      if (isCanceledRef.current === true) {
        console.log("canceled");
        isCanceledRef.current = false;
        setTaggingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      setTaggingProcess((prev) => ({
        ...prev,
        results: tags,
        isSubmitting: false,
        converted: tags.join(", "),
      }));
      setTags(tags.join(", "));
      alert("タグ付処理が完了しました。タグ情報をコピーして、クリップボードにコピーしてください。");
      setIsOpenRightSideMenu(true);
    } catch (error) {
      console.error(error);
      setTaggingProcess((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
      alert("タグ付け処理に失敗しました。");
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(tags).then(() => {
      alert("タグ情報をクリップボードにコピーしました");
    });
  };

  const setProgress = (nextProgress: number) => {
    setTaggingProcess((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        currentProgress: nextProgress,
      },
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
        {taggingProcess.isSubmitting ? (
          <Box mb={2}>
            <LinerProgressBar
              cancelProcess={cancelProcess}
              progress={taggingProcess.progress}
              setProgress={setProgress}
            />
          </Box>
        ) : (
          <>
            <Grid item>
              <Button onClick={handleOperateTagging} variant="contained" color="primary" tabIndex={-1}>
                タグ付を実行
              </Button>
            </Grid>
            <Grid item>
              <Tooltip title="クリップボードにコピー">
                <Button variant="contained" startIcon={<ContentCopyIcon />} onClick={handleCopyToClipboard}>
                  コピー
                </Button>
              </Tooltip>
            </Grid>
          </>
        )}
      </Grid>
      {currentImage?.url && (
        <Grid container spacing={2} mt={0}>
          <Grid item xs={6}>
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
                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
              />
            </Box>
          </Grid>

          <Grid item xs={6}>
            <TextField
              fullWidth
              multiline
              rows={20}
              label="タグ"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              variant="outlined"
            />
          </Grid>
        </Grid>
      )}
    </Fragment>
  );
};

export default TaggingToolContent;
