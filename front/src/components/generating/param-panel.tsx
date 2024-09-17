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
import { generatingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type LoRaModelOptions,
  generatingControlNetModelOptionsLabel,
  loRaModelOptionsLabel,
} from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import DefaultPromptSelector from "../common/inputs/default-prompt-seleter";
import StrengthSlider from "../common/inputs/strength-slider";

const GeneratingParamPanel = () => {
  const [generatingParams, setGeneratingParams] = useRecoilState(generatingParamsState);

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<LoRaModelOptions> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setGeneratingParams((prev) => ({ ...prev, [name]: value }));
  };

  const confirmPromptSet = (selectedOftenUsePrompts: string[]) => {
    if (generatingParams.prompt.slice(-1) === "," || generatingParams.prompt === "") {
      setGeneratingParams((prev) => ({
        ...prev,
        prompt: `${prev.prompt} ${selectedOftenUsePrompts.join(", ")}`,
      }));
    } else {
      setGeneratingParams((prev) => ({
        ...prev,
        prompt: `${prev.prompt}, ${selectedOftenUsePrompts.join(", ")}`,
      }));
    }
  };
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
              value={generatingParams.controlNetModel}
              // 現状はanytestのみなのでdisabled
              disabled
              name="controlNetModel"
              label="コントロールネットモデル"
              labelId="control-net-model-select-label"
              variant="outlined"
            >
              {Object.entries(generatingControlNetModelOptionsLabel).map(([key, label]) => (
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
              value={generatingParams.loraModel}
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
          <StrengthSlider title="LoRA強度" name="loraStrength" onStrengthChange={handleInputChange} />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            onChange={handleInputChange}
            multiline
            rows={6}
            name="prompt"
            label="プロンプト"
            value={generatingParams.prompt}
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
            value={generatingParams.negativePrompt}
            variant="outlined"
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default GeneratingParamPanel;
