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

const TransparentToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);

  const handleOperateTransparent = async () => {
    if (!currentImage?.file) return;
    // if ext is not png,alert and return
    if (currentImage.file.name.split(".").pop() !== "png") {
      alert("透過処理はPNG形式の画像のみ対応しています。");
      return;
    }
    setSubmitting(true);
    try {
      await AIProcessRequest.transparent(accessToken, currentImage.file).then((transparentImage) => {
        const imageUrl = URL.createObjectURL(transparentImage);
        const file = new File([transparentImage], currentImage.file.name, { type: transparentImage.type });
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: imageUrl,
            file: file,
            isSelecting: true,
            operation: EditorMenu.transparent,
            createdAt: new Date().toISOString(),
          },
          ...prev.map((history) => ({ ...history, isSelecting: false })),
        ]);
        setCurrentImage({ file, url: imageUrl });
        setIsOpenRightSideMenu(true);
      });
    } catch (error) {
      console.error(error);
      alert("透過処理に失敗しました。");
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
              editorMenu={EditorMenu.transparent}
              url={currentImage.url}
              operateTransparent={handleOperateTransparent}
            />
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default TransparentToolContent;
