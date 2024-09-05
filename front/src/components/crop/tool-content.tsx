import Box from "@mui/material/Box";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentImageState,
  operationHistoriesState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/image-canvas";
import Loading from "../common/loading";

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);

  const handleOperateCrop = async (cropTargetRect: number[] | null) => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    try {
      await AIProcessRequest.crop(accessToken, currentImage.file, cropTargetRect).then((croppedImage) => {
        const imageUrl = URL.createObjectURL(croppedImage);
        const file = new File([croppedImage], currentImage.file.name, { type: croppedImage.type });
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: imageUrl,
            file: file,
            isSelecting: true,
            operation: EditorMenu.crop,
            createdAt: new Date().toISOString(),
          },
          ...prev.map((history) => ({ ...history, isSelecting: false })),
        ]);
        setCurrentImage({ file, url: imageUrl });
        setIsOpenRightSideMenu(true);
      });
    } catch (error) {
      console.error(error);
      alert("切り抜き処理に失敗しました。");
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
            <ImageCanvas editorMenu={EditorMenu.crop} url={currentImage.url} operateCrop={handleOperateCrop} />
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default CropToolContent;
