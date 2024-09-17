import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { fixingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type LoRaModelOptions,
  fixingControlNetModelOptionsLabel,
  loRaModelOptionsLabel,
} from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import DefaultPromptSelector from "../common/inputs/default-prompt-seleter";
import StrengthSlider from "../common/inputs/strength-slider";

const FixingParamPanel = () => {
  const [fixingParams, setFixingParams] = useRecoilState(fixingParamsState);

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<LoRaModelOptions> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setFixingParams((prev) => ({ ...prev, [name]: value }));
  };

  const confirmPromptSet = (selectedOftenUsePrompts: string[]) => {
    if (fixingParams.prompt.slice(-1) === "," || fixingParams.prompt === "") {
      setFixingParams((prev) => ({
        ...prev,
        prompt: `${prev.prompt} ${selectedOftenUsePrompts.join(", ")}`,
      }));
    } else {
      setFixingParams((prev) => ({
        ...prev,
        prompt: `${prev.prompt}, ${selectedOftenUsePrompts.join(", ")}`,
      }));
    }
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.fill)}ツール
      </Typography>
      <Box mt={3}>
        <ImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="control-net-model-select-label">コントロールネットモデル</InputLabel>
            <Select
              value={fixingParams.controlNetModel}
              // 現状はanytestのみなのでdisabled
              disabled
              name="controlNetModel"
              label="コントロールネットモデル"
              labelId="control-net-model-select-label"
              variant="outlined"
            >
              {Object.entries(fixingControlNetModelOptionsLabel).map(([key, label]) => (
                <MenuItem key={key} value={key}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <StrengthSlider
            title="コントロールネットモデル強度"
            name="controlNetStrength"
            onStrengthChange={handleInputChange}
          />
        </Grid>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="lora-model-select-label">LoRAモデル</InputLabel>
            <Select
              onChange={handleInputChange}
              name="loraModel"
              value={fixingParams.loraModel}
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
          <TextField
            fullWidth
            onChange={handleInputChange}
            multiline
            rows={6}
            name="prompt"
            label="プロンプト"
            value={fixingParams.prompt}
            variant="outlined"
          />
          <DefaultPromptSelector confirmPromptSet={confirmPromptSet} />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            onChange={handleInputChange}
            multiline
            rows={6}
            name="negativePrompt"
            label="ネガティブプロンプト"
            value={fixingParams.negativePrompt}
            variant="outlined"
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default FixingParamPanel;
