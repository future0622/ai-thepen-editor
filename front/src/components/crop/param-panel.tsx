import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const CropParamPanel = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.crop)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        ネームから、オートペン入れしたい領域を切り抜きます
      </Typography>

      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
    </Box>
  );
};
export default CropParamPanel;
