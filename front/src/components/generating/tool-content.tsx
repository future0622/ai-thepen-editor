import { useAuth0 } from "@auth0/auth0-react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { AIProcessRequest } from "../../requests/ai-process-request";
import {
  accessTokenState,
  currentInputImageState,
  currentOutputImageState,
  generatingParamsState,
  generatingProcessState,
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { DEFAULT_MAX_PROGRESS, EditorMenu } from "../../types/const";
import ExecuteButtonContainer from "../common/execute-button-container";
import ImageCanvas from "../common/input-image-canvas-v2";
import LinerProgressBar from "../common/liner-progress-bar";
import OutputImageCanvas from "../common/output-image-canvas";

const GeneratingToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const [currentOutputImage, setCurrentOutputImage] = useRecoilState(currentOutputImageState);
  const [isOpenConfirmOutputImageDialog, setIsOpenConfirmOutputImageDialog] = useState(false);
  const generatingRequestParams = useRecoilValue(generatingParamsState);
  const [outputImages, setOutputImages] = useState<Blob[]>([]);
  const [outputConfig, setOutputConfig] = useState<string>("");
  const { user } = useAuth0();

  const [generatingProcess, setGeneratingProcess] = useRecoilState(generatingProcessState);
  const isCanceledRef = useRef(false);

  const handleOperateGenerating = async () => {
    if (!currentInputImage?.file) {
      alert("画像が選択されていません。");
      return;
    }
    if (!generatingRequestParams.loraModel) {
      alert("キャラクター定義ファイルが選択されていません。");
      return;
    }
    setGeneratingProcess((prev) => ({
      ...prev,
      progress: 0,
      isSubmitting: true,
    }));
    try {
      const generatedOutputs = await AIProcessRequest.generating(
        accessToken,
        currentInputImage.file,
        generatingRequestParams,
        currentInputImage.croppedArea,
        user?.email || "",
      );
      if (isCanceledRef.current === true) {
        isCanceledRef.current = false;
        setGeneratingProcess((prev) => ({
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
    setGeneratingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  const handleConfirmOutputImage = (confirmedImage: Blob) => {
    if (!currentInputImage?.file) return;
    const imageUrl = URL.createObjectURL(confirmedImage);
    const file = new File([confirmedImage], currentInputImage.file.name, { type: confirmedImage.type });
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: imageUrl,
        file: file,
        isSelecting: false,
        croppedArea: currentInputImage.croppedArea,
        originalSize: currentInputImage.originalSize,
        operation: EditorMenu.generate,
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
    setGeneratingProcess((prev) => ({
      ...prev,
      progress: nextProgress,
    }));
  };
  const cancelProcess = () => {
    isCanceledRef.current = true;
    setGeneratingProcess((prev) => ({
      ...prev,
      isSubmitting: false,
    }));
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>・キャラクターを選択して下さい</Typography>
          <Typography width={"100%"}>・ネームの様子を説明してください</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item />
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={6}>
          {currentInputImage?.url && (
            <ImageCanvas
              mouseDownAction={() => {}}
              mouseMoveAction={() => {}}
              mouseUpAction={() => {}}
              imageUrl={currentInputImage.url}
            />
          )}
        </Grid>
        <Grid item xs={6}>
          {currentOutputImage?.url && <OutputImageCanvas url={currentOutputImage.url} />}
        </Grid>
      </Grid>
      <ExecuteButtonContainer>
        {generatingProcess.isSubmitting ? (
          <LinerProgressBar
            currentProgress={generatingProcess.progress}
            maxProgress={DEFAULT_MAX_PROGRESS}
            progressMilSec={1000}
            cancelProcess={cancelProcess}
            setProgress={setProgress}
          />
        ) : (
          <Button onClick={handleOperateGenerating} variant="contained" color="primary" tabIndex={-1}>
            実行
          </Button>
        )}
      </ExecuteButtonContainer>
      {/* CONFIRM DIALOG */}
      <Dialog fullWidth maxWidth="md" open={isOpenConfirmOutputImageDialog}>
        <DialogTitle>画像選択</DialogTitle>
        <DialogContent>
          <Typography fontSize={14} variant="caption">
            画像をダブルクリックして選択してください。
          </Typography>
          <Grid container spacing={2}>
            {outputImages.map((image) => {
              const imageUrl = URL.createObjectURL(image);
              return (
                <Grid item key={imageUrl} xs={6}>
                  <img
                    onDoubleClick={() => handleConfirmOutputImage(image)}
                    src={imageUrl}
                    alt="Preview"
                    style={{ maxWidth: "100%", border: "1px solid lightgray" }}
                  />
                </Grid>
              );
            })}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button autoFocus color="inherit" onClick={() => setIsOpenConfirmOutputImageDialog(false)}>
            キャンセル
          </Button>
        </DialogActions>
      </Dialog>
    </Fragment>
  );
};

export default GeneratingToolContent;
