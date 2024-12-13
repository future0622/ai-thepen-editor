import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import {
  currentInputImageState,
  currentOutputImageState,
  lineRemoveParamsState,
  lineRemoveProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import { FileUtil } from "../../utils/file-util";
import ImageCanvas from "../common/input-image-canvas";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const LineRemoveToolContent = () => {
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const setLineRemoveParams = useSetRecoilState(lineRemoveParamsState);
  const [lineRemoveProcess, setLineRemoveProcess] = useRecoilState(lineRemoveProcessState);
  const [confirmedLineRemoveTargetLines, setConfirmedLineRemoveTargetLines] = useState<
    { points: number[]; lineWidth: number }[]
  >([]); // points: [x1,y1,x2,y2...]
  const [stageUrl, setStageUrl] = useState<string | undefined>(undefined);

  const isCanceledRef = useRef(false);

  const handleOperateLineRemove = async () => {
    if (!currentInputImage?.file) return;
    setLineRemoveProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      if (!currentInputImage?.file) return;
      if (!stageUrl) return;
      const file = FileUtil.dataURLToFile(stageUrl, `line_removed_${currentInputImage.file.name}`);
      setCurrentOutputImage({ file, url: stageUrl });

      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: stageUrl,
          isSelecting: false,
          file: file,
          operation: EditorMenu.lineRemove,
          createdAt: new Date().toISOString(),
          croppedArea: currentInputImage.croppedArea,
          config: null,
        },
        ...prev.map((history) => history),
      ]);
      setConfirmedLineRemoveTargetLines([]);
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
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <ImageCanvas
              editorMenu={EditorMenu.lineRemove}
              url={currentInputImage.url}
              setStageUrl={setStageUrl}
              confirmedLineRemoveTargetLines={confirmedLineRemoveTargetLines}
              setConfirmedLineRemoveTargetLines={setConfirmedLineRemoveTargetLines}
            />
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
    </Fragment>
  );
};

export default LineRemoveToolContent;
