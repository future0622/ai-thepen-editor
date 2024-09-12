import Box from "@mui/material/Box";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentImageState,
  generatingParamsState,
  operationHistoriesState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/image-canvas";
import Loading from "../common/loading";

const GeneratingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);
  const generatingRequestParams = useRecoilValue(generatingParamsState);

  const handleOperateGenerating = async () => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    try {
      await AIProcessRequest.generating(accessToken, currentImage.file, generatingRequestParams).then(
        (generatedImage) => {
          const imageUrl = URL.createObjectURL(generatedImage);
          const file = new File([generatedImage], currentImage.file.name, { type: generatedImage.type });
          setOperationHistories((prev) => [
            {
              id: (prev.length + 1).toString(),
              contentUrl: imageUrl,
              file: file,
              isSelecting: true,
              operation: EditorMenu.generate,
              createdAt: new Date().toISOString(),
            },
            ...prev.map((history) => ({ ...history, isSelecting: false })),
          ]);
          setCurrentImage({ file, url: imageUrl });
          setIsOpenRightSideMenu(true);
        },
      );
    } catch (error) {
      console.error(error);
      alert("生成処理に失敗しました。");
    }
    setSubmitting(false);
  };

  return (
    <Fragment>
      {submitting ? (
        <Box sx={{ width: "100%", height: 300 }}>
          <Loading />
        </Box>
      ) : (
        <Fragment>
          {currentImage?.url && (
            <ImageCanvas
              editorMenu={EditorMenu.generate}
              url={currentImage.url}
              operateGenerating={handleOperateGenerating}
            />
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default GeneratingToolContent;
