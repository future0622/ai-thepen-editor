import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const TransparentParamPanel = () => {
  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.transparent)}ツール
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
    </Fragment>
  );
};
export default TransparentParamPanel;
