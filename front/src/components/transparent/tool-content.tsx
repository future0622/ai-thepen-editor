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
  const currentImage = useRecoilValue(currentImageState);

  const handleOperateTransparent = async () => {
    if (!currentImage?.file) return;
    setSubmitting(true);
    await AIProcessRequest.transparent(accessToken, currentImage.file).then((transparentImage) => {
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: transparentImage,
          contentName: currentImage.file.name,
          isSelecting: false,
          operation: EditorMenu.transparent,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setIsOpenRightSideMenu(true);
    });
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
