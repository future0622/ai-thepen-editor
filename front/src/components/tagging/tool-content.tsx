import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentImageState,
  rightSideMenuState,
  submittingState,
  taggingParamsState,
} from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR } from "../../types/const";
import Loading from "../common/loading";

const TaggingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const currentImage = useRecoilValue(currentImageState);
  const [tags, setTags] = useState<string>("");
  const taggingRequestParams = useRecoilValue(taggingParamsState);

  const handleOperateTagging = async () => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    try {
      await AIProcessRequest.tagging(accessToken, currentImage.file, taggingRequestParams).then((tags) => {
        setTags(tags.join(", "));
        setIsOpenRightSideMenu(true);
      });
    } catch (error) {
      console.error(error);
      alert("タグ付け処理に失敗しました。");
    }
    setSubmitting(false);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(tags).then(() => {
      alert("タグ情報をクリップボードにコピーしました");
    });
  };

  return (
    <Fragment>
      {submitting ? (
        <Box sx={{ width: "100%", height: 300 }}>
          <Loading />
        </Box>
      ) : (
        <Fragment>
          <Typography width={"100%"}>タグ付け処理を行います</Typography>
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
                <Grid container spacing={1}>
                  <Grid item flexGrow={1} />
                  <Grid item>
                    <Button
                      sx={{ mb: 2 }}
                      onClick={handleOperateTagging}
                      variant="contained"
                      color="primary"
                      tabIndex={-1}
                    >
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
                </Grid>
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
      )}
    </Fragment>
  );
};

export default TaggingToolContent;
