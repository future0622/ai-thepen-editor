import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";

import Box from "@mui/material/Box";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import { taggingParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, taggingModelOptionsLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const TaggingParamPanel = () => {
  const taggingParamsValue = useRecoilValue(taggingParamsState);

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.tag)}ツール
      </Typography>

      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="tagging-model-select-label">モデル</InputLabel>
            <Select
              value={taggingParamsValue.model}
              // 現状はtaggerのみなのでdisabled
              disabled
              label="モデル"
              labelId="tagging-model-select-label"
              variant="outlined"
            >
              {Object.entries(taggingModelOptionsLabel).map(([key, label]) => (
                <MenuItem key={key} value={key}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default TaggingParamPanel;
