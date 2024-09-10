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
  upscaleParamsState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/image-canvas";
import Loading from "../common/loading";

const UpscaleToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);

  const upscaleParams = useRecoilValue(upscaleParamsState);

  const handleOperateUpscale = async () => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    try {
      await AIProcessRequest.upscale(accessToken, currentImage.file, upscaleParams).then((upscaleImage) => {
        const imageUrl = URL.createObjectURL(upscaleImage);
        const file = new File([upscaleImage], currentImage.file.name, { type: upscaleImage.type });
        setOperationHistories((prev) => [
          {
            id: (prev.length + 1).toString(),
            contentUrl: imageUrl,
            file: file,
            isSelecting: true,
            operation: EditorMenu.upscale,
            createdAt: new Date().toISOString(),
          },
          ...prev.map((history) => ({ ...history, isSelecting: false })),
        ]);
        setCurrentImage({ file, url: imageUrl });
        setIsOpenRightSideMenu(true);
      });
    } catch (error) {
      console.error(error);
      alert("拡大処理に失敗しました。");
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
            <ImageCanvas editorMenu={EditorMenu.upscale} url={currentImage.url} operateUpscale={handleOperateUpscale} />
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default UpscaleToolContent;
