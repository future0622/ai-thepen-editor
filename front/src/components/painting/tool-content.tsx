import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment, useRef, useState } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    currentOutputImageState,
    operationHistoriesState,
    paintingParamsState,
    paintingProcessState,
    rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";
import OutputSelectionDialog from "../common/output-selection-dialog";

const PaintingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] =
    useState(false);
  const paintingRequestParams = useRecoilValue(paintingParamsState);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<string>("");

  const [paintingProcess, setPaintingProcess] =
    useRecoilState(paintingProcessState);
  const isCanceledRef = useRef(false);

  const handleOperatePainting = async () => {
    if (!paintingRequestParams.lineartImage) {
      alert("線画画像が選択されていません。");
      return;
    }
    if (!paintingRequestParams.colorImage) {
      alert("下塗り画像が選択されていません。");
      return;
    }
    if (!paintingRequestParams.loraModel) {
      alert("キャラクターが選択されていません。");
      return;
    }
    setPaintingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const generatedOutputs = await AIProcessRequest.painting(
        accessToken,
        paintingRequestParams,
      );

      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setPaintingProcess((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
        return;
      }

      const generatedImages = generatedOutputs.images;
      if (generatedImages.length === 0) {
        throw new Error("生成画像が0件です");
      }
      setOutputImages(generatedImages);
      setOutputConfig(generatedOutputs.config);
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("生成処理に失敗しました。");
      }
    }
    setPaintingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleConfirmOutputImage = (confirmedImage: Blob) => {
    if (!paintingRequestParams.lineartImage) return;
    const imageUrl = URL.createObjectURL(confirmedImage);
    const file = new File(
      [confirmedImage],
      paintingRequestParams.lineartImage.file.name,
      {
        type: confirmedImage.type,
      },
    );
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: imageUrl,
        file: file,
        isSelecting: false,
        croppedArea: null,
        originalSize: null,
        operation: EditorMenu.painting,
        createdAt: new Date().toISOString(),
        config: outputConfig,
        filledImage: null,
      },
      ...prev.map((history) => history),
    ]);
    setCurrentOutputImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  const setProgress = (nextProgress: number) => {
    setPaintingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setPaintingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>
            ・線画と下塗りの画像をアップロードしてください
          </Typography>
          <Typography width={"100%"}>
            ・キャラクターを選択してください
          </Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item />
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={4}>
          {paintingRequestParams.lineartImage?.url && (
            <ImageCanvas
              mouseDownAction={() => {}}
              mouseMoveAction={() => {}}
              mouseUpAction={() => {}}
              imageUrl={paintingRequestParams.lineartImage.url}
            />
          )}
        </Grid>
        <Grid item xs={4}>
          <ExecuteButtonContainer
            executeButton={
              paintingProcess.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={paintingProcess.progress}
                  maxProgress={DEFAULT_MAX_PROGRESS}
                  progressMilSec={1000}
                  cancelProcess={cancelProcess}
                  setProgress={setProgress}
                />
              ) : (
                <Button
                  onClick={handleOperatePainting}
                  variant="contained"
                  color="primary"
                  tabIndex={-1}
                >
                  実行
                </Button>
              )
            }
          >
            {paintingRequestParams.colorImage?.url && (
              <ImageCanvas
                mouseDownAction={() => {}}
                mouseMoveAction={() => {}}
                mouseUpAction={() => {}}
                imageUrl={paintingRequestParams.colorImage.url}
              />
            )}
          </ExecuteButtonContainer>
        </Grid>
        <Grid item xs={4}>
          {currentOutputImage?.url && (
            <OutputImageCanvas url={currentOutputImage.url} />
          )}
        </Grid>
      </Grid>
      {/* CONFIRM DIALOG */}
      <OutputSelectionDialog
        open={isOpenConfirmOutputImageDialog}
        onClose={() => setIsOpenConfirmOutputImageDialog(false)}
        handleConfirmOutputImage={handleConfirmOutputImage}
        outputImages={outputImages}
      />
    </Fragment>
  );
};

export default PaintingToolContent;
