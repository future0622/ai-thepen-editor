import Box from "@mui/material/Box";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentImageState,
  fixingParamsState,
  operationHistoriesState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/image-canvas";
import Loading from "../common/loading";

const FixingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);
  const fixingRequestParams = useRecoilValue(fixingParamsState);

  const handleOperateFixing = async (fillCoordinate: number[][]) => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    // 取り急ぎは一つのみ対象にする
    const targetCoordinate = fillCoordinate[0];
    try {
      // TODO
      await AIProcessRequest.fixing(accessToken, currentImage.file, targetCoordinate, fixingRequestParams).then(
        (fixedImages) => {
          const fixedImage = fixedImages[0];
          const imageUrl = URL.createObjectURL(fixedImage);
          const file = new File([fixedImage], currentImage.file.name, { type: fixedImage.type });
          setOperationHistories((prev) => [
            {
              id: (prev.length + 1).toString(),
              contentUrl: imageUrl,
              file: file,
              isSelecting: true,
              operation: EditorMenu.fill,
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
      alert("塗りつぶし処理に失敗しました。");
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
            <ImageCanvas editorMenu={EditorMenu.fill} url={currentImage.url} operateFixing={handleOperateFixing} />
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default FixingToolContent;
