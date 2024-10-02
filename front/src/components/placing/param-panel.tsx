import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { EditorMenu, EditorMenuLabel } from "../../types/const";

const PlacingParamPanel = () => {
  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.placing)}ツール
      </Typography>
    </Fragment>
  );
};
export default PlacingParamPanel;
