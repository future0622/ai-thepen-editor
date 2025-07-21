import { Box, Typography } from "@mui/material";
import { FC } from "react";
import { EditorMenu, EditorMenuLabel } from "../../types/const";

const FinishBatchParamPanel: FC = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.finishBatch)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        オートペン入れしたコマを、CLIPSTUDIOフォーマットに仕上げます
      </Typography>
    </Box>
  );
};

export default FinishBatchParamPanel;
