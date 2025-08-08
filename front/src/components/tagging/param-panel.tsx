import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useRecoilState } from "recoil";
import { currentInputImageState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, LAYOUT_BUTTON_BG_COLOR, LAYOUT_HOVER_COLOR } from "../../types/const";

const TaggingParamPanel = () => {
  const [, setCurrentInputImage] = useRecoilState(currentInputImageState);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCurrentInputImage({
        file,
        url,
        croppedArea: null,
        originalSize: null,
      });
    }
  };

  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.tag)}
      </Typography>
      <Box mt={2}>
        <input
          accept="image/*"
          style={{ display: "none" }}
          id="tagging-image-upload"
          type="file"
          onChange={handleImageUpload}
        />
        <label htmlFor="tagging-image-upload">
          <Button
            sx={{
              backgroundColor: LAYOUT_BUTTON_BG_COLOR,
              "&:hover": {
                backgroundColor: LAYOUT_HOVER_COLOR,
              },
            }}
            startIcon={<CloudUploadIcon />}
            component="label"
            variant="contained"
          >
            画像アップロード
          </Button>
        </label>
      </Box>
    </Box>
  );
};
export default TaggingParamPanel;
