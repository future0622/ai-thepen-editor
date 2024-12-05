import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { styled } from "@mui/material";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useSetRecoilState } from "recoil";
import { currentInputImageState, operationHistoriesState } from "../../states/global-state";
import { EditorMenu } from "../../types/const";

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
  const setCurrentImage = useSetRecoilState(currentInputImageState);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);

  const handleOnClickUploadImageBtn = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileLimit = 1024 * 1024 * 5;
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;
    const file = files[0];
    if (file.size > fileLimit) {
      alert("5MB以下のファイルを選択してください");
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setCurrentImage({ file, url: previewUrl, croppedArea: null });
    setOperationHistories((prev) => [
      {
        id: (prev.length + 1).toString(),
        contentUrl: previewUrl,
        file: file,
        isSelecting: true,
        operation: EditorMenu.upload,
        croppedArea: null,
        createdAt: new Date().toISOString(),
        config: null,
      },
      ...prev.map((history) => ({ ...history, isSelecting: false })),
    ]);
  };

  return (
    <Box textAlign={"center"}>
      <Button color="primary" startIcon={<CloudUploadIcon />} component="label" variant="contained">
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
