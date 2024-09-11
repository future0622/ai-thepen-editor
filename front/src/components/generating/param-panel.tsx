import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import { generatingParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, controlNetModelOptionsLabel, loRaModelOptionsLabel } from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import StrengthSlider from "../common/inputs/strength-slider";

const GeneratingParamPanel = () => {
  const generatingParamsValue = useRecoilValue(generatingParamsState);

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.generate)}ツール
      </Typography>
      <Box mt={3}>
        <ImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="control-net-model-select-label">コントロールネットモデル</InputLabel>
            <Select
              value={generatingParamsValue.controlNetModel}
              // 現状はanytestのみなのでdisabled
              disabled
              label="コントロールネットモデル"
              labelId="control-net-model-select-label"
              variant="outlined"
            >
              {Object.entries(controlNetModelOptionsLabel).map(([key, label]) => (
                <MenuItem key={key} value={key}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="lora-model-select-label">LoRAモデル</InputLabel>
            <Select
              value={generatingParamsValue.loraModel}
              label="LoRAモデル"
              labelId="lora-model-select-label"
              variant="outlined"
            >
              {Object.entries(loRaModelOptionsLabel).map(([key, label]) => (
                <MenuItem key={key} value={key}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <StrengthSlider />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={6}
            label="プロンプト"
            value={generatingParamsValue.prompt}
            variant="outlined"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={6}
            label="ネガティブプロンプト"
            value={generatingParamsValue.negativePrompt}
            variant="outlined"
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default GeneratingParamPanel;
