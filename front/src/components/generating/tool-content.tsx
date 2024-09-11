import Box from "@mui/material/Box";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { currentImageState, submittingState } from "../../states/global-state";
import { EditorMenu } from "../../types/const";
import ImageCanvas from "../common/image-canvas";
import Loading from "../common/loading";

const GeneratingToolContent = () => {
  // const accessToken = useRecoilValue(accessTokenState);
  // const setOperationHistories = useSetRecoilState(operationHistoriesState);
  // const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);
  const [currentImage, setCurrentImage] = useRecoilState(currentImageState);

  // TODO
  // const handleOperateGenerating = async () => {
  //   if (!currentImage?.file) return;
  //   setSubmitting(true);

  //   setSubmitting(false);
  // };

  return (
    <Fragment>
      {submitting ? (
        <Box sx={{ width: "100%", height: 300 }}>
          <Loading />
        </Box>
      ) : (
        <Fragment>{currentImage?.url && <ImageCanvas editorMenu={EditorMenu.fill} url={currentImage.url} />}</Fragment>
      )}
    </Fragment>
  );
};

export default GeneratingToolContent;
