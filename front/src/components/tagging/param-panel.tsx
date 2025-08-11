import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const TaggingParamPanel = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.tag)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        画像から、タグを取得します
      </Typography>

      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
    </Box>
  );
};
export default TaggingParamPanel;
