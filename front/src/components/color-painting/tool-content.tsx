import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment, useRef, useState } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
    accessTokenState,
    colorPaintingParamsState,
    colorPaintingProcessState,
    currentInputImageState,
    currentOutputImageState,
    operationHistoriesState,
    rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";
import OutputSelectionDialog from "../common/output-selection-dialog";

const ColorPaintingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(
    currentOutputImageState,
  );
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] =
    useState(false);
  const colorPaintingRequestParams = useRecoilValue(colorPaintingParamsState);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<{
    config: string;
    referencedColored: string[];
    areasOnly: string[];
  }>({
    config: "",
    referencedColored: [],
    areasOnly: [],
  });

  const [colorPaintingProcess, setColorPaintingProcess] = useRecoilState(
    colorPaintingProcessState,
  );
  const isCanceledRef = useRef(false);

  const handleOperateColorPainting = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    if (!colorPaintingRequestParams.loraModel) {
      alert("キャラクターが選択されていません。");
      return;
    }
    setColorPaintingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const generatedOutputs = await AIProcessRequest.colorPainting(
        accessToken,
        currentInputImage.file,
        colorPaintingRequestParams,
        currentInputImage.croppedArea,
      );

      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setColorPaintingProcess((prev) => ({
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
      setOutputConfig({
        config: generatedOutputs.config,
        referencedColored: generatedOutputs.referencedColored,
        areasOnly: generatedOutputs.areasOnly,
      });
      setIsOpenConfirmOutputImageDialog(true);
    } catch (error) {
      console.error(error);
      if (isCanceledRef.current === false) {
        alert("生成処理に失敗しました。");
      }
    }
    setColorPaintingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleConfirmOutputImage = (confirmedImage: Blob) => {
    if (!currentInputImage?.file) return;

    // confirmedImageと一致するoutputImagesのインデックスを特定
    const selectedIndex = outputImages.findIndex(
      (outputImage) => outputImage === confirmedImage,
    );

    const imageUrl = URL.createObjectURL(confirmedImage);
    const file = new File([confirmedImage], currentInputImage.file.name, {
      type: confirmedImage.type,
    });

    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: imageUrl,
        file: file,
        isSelecting: false,
        croppedArea: currentInputImage.croppedArea,
        originalSize: currentInputImage.originalSize,
        operation: EditorMenu.colorPainting,
        createdAt: new Date().toISOString(),
        filledImage: null,
        config: outputConfig.config,
        referencedColored:
          outputConfig.referencedColored[selectedIndex] ||
          outputConfig.referencedColored[0],
        areasOnly:
          outputConfig.areasOnly[selectedIndex] || outputConfig.areasOnly[0],
      },
      ...prev.map((history) => history),
    ]);
    setCurrentOutputImage({ file, url: imageUrl });
    setIsOpenRightSideMenu(true);
    setIsOpenConfirmOutputImageDialog(false);
  };

  const setProgress = (nextProgress: number) => {
    setColorPaintingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setColorPaintingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>
            ・下塗りしたい画像をアップロードしてください
          </Typography>
          <Typography width={"100%"}>
            ・キャラクターを選択してください
          </Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item />
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          <ExecuteButtonContainer
            executeButton={
              colorPaintingProcess.isSubmitting ? (
                <LinerProgressBar
                  currentProgress={colorPaintingProcess.progress}
                  maxProgress={DEFAULT_MAX_PROGRESS}
                  progressMilSec={1000}
                  cancelProcess={cancelProcess}
                  setProgress={setProgress}
                />
              ) : (
                <Button
                  onClick={handleOperateColorPainting}
                  variant="contained"
                  color="primary"
                  tabIndex={-1}
                >
                  実行
                </Button>
              )
            }
          >
            {currentInputImage?.url && (
              <ImageCanvas
                mouseDownAction={() => {}}
                mouseMoveAction={() => {}}
                mouseUpAction={() => {}}
                imageUrl={currentInputImage.url}
              />
            )}
          </ExecuteButtonContainer>
        </Grid>
        <Grid item xs={6}>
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

export default ColorPaintingToolContent;
