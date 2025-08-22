import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import { accessTokenState, currentInputImageState, imageSearchProcessState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR, DEFAULT_MAX_PROGRESS } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import LinerProgressBar from "../common/liner-progress-bar";

const ImageSearchToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const [currentImage, setCurrentImage] = useRecoilState(currentInputImageState);
  const [imageId, setImageId] = useState("");
  const [imageSearchProcess, setImageSearchProcess] = useRecoilState(imageSearchProcessState);
  const isCanceledRef = useRef(false);

  const setProgress = (nextProgress: number) => {
    setImageSearchProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setImageSearchProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleOperateImageSearch = async () => {
    setImageSearchProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const imageSearchImages = await AIProcessRequest.imageSearch(accessToken, { imageId });
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setImageSearchProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }
      if (imageSearchImages.length === 0) {
        throw Error;
      }
      setCurrentImage({
        file: new File([imageSearchImages[0]], "image_search.png"),
        url: URL.createObjectURL(imageSearchImages[0]),
        croppedArea: null,
        originalSize: null,
      });
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("画像検索処理に失敗しました。");
      }
    }
    setImageSearchProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>ストック画像検索を行います</Typography>
        </Grid>
        <Grid item flexGrow={1} />
        <Grid item>
          <ExecuteButtonContainer>
            {imageSearchProcess.isSubmitting ? (
              <LinerProgressBar
                currentProgress={imageSearchProcess.progress}
                maxProgress={DEFAULT_MAX_PROGRESS}
                progressMilSec={200}
                cancelProcess={cancelProcess}
                setProgress={setProgress}
              />
            ) : (
              <>
                <Button onClick={handleOperateImageSearch} variant="contained" color="primary" tabIndex={-1}>
                  画像を取得
                </Button>
              </>
            )}
          </ExecuteButtonContainer>
        </Grid>
      </Grid>
      <Grid container>
        <Grid item>
          <TextField
            fullWidth
            name="imageId"
            label="画像ID"
            value={imageId}
            onChange={(e) => setImageId(e.target.value)}
          />
        </Grid>
        <Grid item flexGrow={1} />
        <Grid item>
          {currentImage?.url && (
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
          )}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default ImageSearchToolContent;
