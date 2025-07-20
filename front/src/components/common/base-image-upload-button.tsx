import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { styled } from "@mui/material";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useRecoilState, useResetRecoilState, useSetRecoilState } from "recoil";
import {
  currentInputImageState,
  faceInpaintDrawLineState,
  fixingDrawLineState,
  operationHistoriesState,
} from "../../states/global-state";
import { EditorMenu, LAYOUT_BUTTON_BG_COLOR, LAYOUT_HOVER_COLOR } from "../../types/const";

export const HiddenFileInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});
const BaseImageUploadButton = () => {
  const [currentImage, setCurrentImage] = useRecoilState(currentInputImageState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const restFixingDrawLine = useResetRecoilState(fixingDrawLineState);
  const restFaceInpaintDrawLine = useResetRecoilState(faceInpaintDrawLineState);

  const handleOnClickUploadImageBtn = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;
    const file = files[0];
    const previewUrl = URL.createObjectURL(file);
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: previewUrl,
        file: file,
        isSelecting: true,
        operation: EditorMenu.upload,
        croppedArea: currentImage?.croppedArea || null,
        originalSize: currentImage?.originalSize || null,
        createdAt: new Date().toISOString(),
        config: null,
        filledImage: null,
      },
      ...prev.map((history) => ({ ...history, isSelecting: false })),
    ]);
    setCurrentImage((prev) => ({
      ...prev,
      file: file,
      url: previewUrl,
      croppedArea: currentImage?.croppedArea || null,
      originalSize: currentImage?.originalSize || null,
    }));
    restFixingDrawLine();
    restFaceInpaintDrawLine();
  };

  return (
    <Box textAlign={"center"}>
      <Button 
        startIcon={<CloudUploadIcon />} 
        component="label" 
        variant="contained"
        sx={{
          backgroundColor: LAYOUT_BUTTON_BG_COLOR,
          "&:hover": {
            backgroundColor: LAYOUT_HOVER_COLOR,
          },
        }}
      >
        画像アップロード
        <HiddenFileInput
          type="file"
          multiple={false}
          accept=".jpg, .jpeg, .png"
          onClick={(e: React.MouseEvent<HTMLInputElement>) => {
            (e.target as HTMLInputElement).value = "";
          }}
          onChange={handleOnClickUploadImageBtn}
        />
      </Button>
    </Box>
  );
};

export default BaseImageUploadButton;
