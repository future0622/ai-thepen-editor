import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Fragment, useRef } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    currentInputImageState,
    imageSearchParamsState,
    imageSearchProcessState,
    operationHistoriesState,
} from "../../states/global-state";
import {
    CANVAS_BACKGROUND_COLOR,
    DEFAULT_MAX_PROGRESS,
    EditorMenu,
} from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import LinerProgressBar from "../common/liner-progress-bar";

const ImageSearchToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const [currentImage, setCurrentImage] = useRecoilState(
    currentInputImageState,
  );
  const [imageSearchParams] = useRecoilState(imageSearchParamsState);
  const [imageSearchProcess, setImageSearchProcess] = useRecoilState(
    imageSearchProcessState,
  );
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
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
      const imageSearchImages = await AIProcessRequest.imageSearch(
        accessToken,
        { imageId: imageSearchParams.imageId },
      );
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
      const file = new File([imageSearchImages[0]], "image_search.png");
      const previewUrl = URL.createObjectURL(imageSearchImages[0]);

      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: previewUrl,
          file: file,
          isSelecting: true,
          operation: EditorMenu.imageSearch,
          croppedArea: currentImage?.croppedArea || null,
          originalSize: currentImage?.originalSize || null,
          createdAt: new Date().toISOString(),
          config: null,
          filledImage: null,
        },
        ...prev.map((history) => ({ ...history, isSelecting: false })),
      ]);

      setCurrentImage({
        file: file,
        url: previewUrl,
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
      <ExecuteButtonContainer
        executeButton={
          imageSearchProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={imageSearchProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={200}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <>
              <Button
                onClick={handleOperateImageSearch}
                variant="contained"
                color="primary"
                tabIndex={-1}
              >
                画像を取得
              </Button>
            </>
          )
        }
      >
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
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
            />
          </Box>
        )}
      </ExecuteButtonContainer>
    </Fragment>
  );
};

export default ImageSearchToolContent;
