import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

import { Fragment } from "react/jsx-runtime";
import { EditorMenu, EditorMenuLabel } from "../../types/const";

const CropParamPanel = () => {
  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.crop)}ツールセット
      </Typography>

      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        パラメータ
      </Grid>
    </Fragment>
  );
};
export default CropParamPanel;
