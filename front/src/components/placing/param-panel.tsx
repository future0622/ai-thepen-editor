import { Box } from "@mui/material";
import Typography from "@mui/material/Typography";
import { EditorMenu, EditorMenuLabel } from "../../types/const";

const PlacingParamPanel = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.placing)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        背景透明化したコマを、最初に切り抜いた位置に戻します
      </Typography>
    </Box>
  );
};
export default PlacingParamPanel;
