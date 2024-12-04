import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  lineRemoveParamsState,
  lineRemoveProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ImageCanvas from "../common/input-image-canvas";
import LinerProgressBar from "../common/liner-progress-bar";

const LineRemoveToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [lineRemoveParams, setLineRemoveParams] = useRecoilState(lineRemoveParamsState);
  const [lineRemoveProcess, setLineRemoveProcess] = useRecoilState(lineRemoveProcessState);
  const isCanceledRef = useRef(false);

  const handleOperateLineRemove = async () => {
    if (!currentInputImage?.file) return;
    setLineRemoveProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      console.log("lineRemoveParamsから新規で画像作成", lineRemoveParams);
      if (!currentInputImage?.file) return;
      // const imageUrl = URL.createObjectURL(confirmedImage);
      // const file = new File([confirmedImage], currentInputImage.file.name, { type: confirmedImage.type });
      // setOperationHistories((prev) => [
      //   {
      //     id: (prev.length + 1).toString(),
      //     contentUrl: imageUrl,
      //     file: file,
      //     isSelecting: false,
      //     operation: EditorMenu.lineRemove,
      //     createdAt: new Date().toISOString(),
      //     croppedArea: currentInputImage.croppedArea,
      //   },
      //   ...prev.map((history) => history),
      // ]);
      // setCurrentOutputImage({ file, url: imageUrl });
      setIsOpenRightSideMenu(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("線消し処理に失敗しました。");
      }
    }
    setLineRemoveProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
    setLineRemoveParams((prev) => ({
      ...prev,
      cache: [],
    }));
  };
  const setProgress = (nextProgress: number) => {
    setLineRemoveProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setLineRemoveProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>線消し処理を行います</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
          {lineRemoveProcess.isSubmitting ? (
            <LinerProgressBar
              currentProgress={lineRemoveProcess.progress}
              maxProgress={DEFAULT_MAX_PROGRESS}
              progressMilSec={1000}
              cancelProcess={cancelProcess}
              setProgress={setProgress}
            />
          ) : (
            <Button sx={{ mx: 1 }} onClick={handleOperateLineRemove} variant="contained" color="primary" tabIndex={-1}>
              線消し処理を実行
            </Button>
          )}
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={12}>
          {currentInputImage?.url && <ImageCanvas editorMenu={EditorMenu.lineRemove} url={currentInputImage.url} />}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default LineRemoveToolContent;
