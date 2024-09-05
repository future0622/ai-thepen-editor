import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import ScaleInput from "../common/inputs/scale-input";

const UpscaleParamPanel = () => {
  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.upscale)}ツールセット
      </Typography>

      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item width={"100%"}>
          <ImageUploadButton />
        </Grid>
        <Grid item width={"100%"}>
          <ScaleInput title="倍率選択" />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default UpscaleParamPanel;
