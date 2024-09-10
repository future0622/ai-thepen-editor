import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

import { Fragment } from "react/jsx-runtime";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";

const TaggingParamPanel = () => {
  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.tag)}ツール
      </Typography>

      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <ImageUploadButton />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default TaggingParamPanel;
