import Typography from "@mui/material/Typography";

import Box from "@mui/material/Box";
import { EditorMenu, EditorMenuLabel } from "../../types/const";

const TaggingParamPanel = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.tag)}
      </Typography>
    </Box>
  );
};
export default TaggingParamPanel;
