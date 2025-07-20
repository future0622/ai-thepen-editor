import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const TransparentParamPanel = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.transparent)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        拡大したコマの白い背景を透明な背景に変換します
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
    </Box>
  );
};
export default TransparentParamPanel;
