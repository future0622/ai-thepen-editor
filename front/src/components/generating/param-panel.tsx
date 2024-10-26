import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Slider } from "@mui/material";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue } from "recoil";
import { currentInputImageState, generatingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type GeneratingControlNetModelOptions,
  type LoRaModelOptions,
  OFTEN_USE_PROMPT_SET,
  type OftenUsePromptSetKeyType,
  generatingControlNetModelOptionsLabel,
  loRaModelOptionsLabel,
} from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import StrengthSlider from "../common/inputs/strength-slider";

const GeneratingParamPanel = () => {
  const [generatingParams, setGeneratingParams] = useRecoilState(generatingParamsState);
  const currentInputImage = useRecoilValue(currentInputImageState);

  const handleInputChange = (
    event:
      | React.ChangeEvent
      | SelectChangeEvent<GeneratingControlNetModelOptions>
      | SelectChangeEvent<LoRaModelOptions>
      | Event,
  ) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setGeneratingParams((prev) => ({ ...prev, [name]: value }));
  };

  const handlePromptSetChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target;
    const value = target.value;
    if (generatingParams.oftenUsePrompts.includes(value)) {
      setGeneratingParams((prev) => ({
        ...prev,
        oftenUsePrompts: prev.oftenUsePrompts.filter((prompt) => prompt !== value),
      }));
    } else {
      setGeneratingParams((prev) => ({
        ...prev,
        oftenUsePrompts: [...prev.oftenUsePrompts, value],
      }));
    }
  };

  const handleTogglePlaceInPanel = (event: React.ChangeEvent<HTMLInputElement>) => {
    // checkbox
    setGeneratingParams((prev) => ({
      ...prev,
      placeInPanel: event.target.checked,
      boldness: event.target.checked ? prev.boldness : 0,
    }));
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
              onChange={handleInputChange}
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
            value={generatingParams.controlNetStrength}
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
          <StrengthSlider
            title="LoRA強度"
            value={generatingParams.loraStrength}
            name="loraStrength"
            onStrengthChange={handleInputChange}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            onChange={handleInputChange}
            name="seedValue"
            label="シード値"
            type="number"
            value={generatingParams.seedValue}
            variant="outlined"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            onChange={handleInputChange}
            name="num"
            label="生成枚数"
            type="number"
            InputProps={{ inputProps: { min: 1, max: 4 } }}
            onBlur={() => {
              if (generatingParams.num < 1) {
                setGeneratingParams((prev) => ({ ...prev, num: 1 }));
              } else if (generatingParams.num > 4) {
                setGeneratingParams((prev) => ({ ...prev, num: 4 }));
              }
            }}
            value={generatingParams.num}
            variant="outlined"
          />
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
        <Grid item xs={12}>
          {Object.keys(OFTEN_USE_PROMPT_SET).map((key) => {
            const typedKey = key as OftenUsePromptSetKeyType;
            return (
              <Accordion key={typedKey} sx={{ my: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel2-content" id="panel2-header">
                  <Typography>{typedKey}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {OFTEN_USE_PROMPT_SET[typedKey].map((prompt) => (
                    <Box key={`${prompt}`} mb={1}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={generatingParams.oftenUsePrompts.includes(prompt)}
                            onChange={(e) => handlePromptSetChange(e)}
                            value={prompt}
                          />
                        }
                        label={prompt}
                      />
                    </Box>
                  ))}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Grid>
        <Grid item xs={12}>
          {currentInputImage?.croppedArea !== null && (
            <FormControlLabel
              control={
                <Checkbox
                  onChange={(event) => handleTogglePlaceInPanel(event)}
                  value={generatingParams.placeInPanel}
                  checked={generatingParams.placeInPanel}
                />
              }
              label={"切り抜きコマに対応する"}
            />
          )}
        </Grid>
        <Grid item xs={12}>
          {currentInputImage?.croppedArea !== null && (
            <Box>
              <Typography>{`線の太さ: ${generatingParams.boldness}`}</Typography>
              <Slider
                disabled={!generatingParams.placeInPanel}
                name={"boldness"}
                onChange={handleInputChange}
                step={1}
                min={-10}
                max={10}
                value={generatingParams.boldness}
                marks={[
                  { value: -10, label: "-10" },
                  { value: 0, label: "0" },
                  { value: 10, label: "10" },
                ]}
              />
            </Box>
          )}
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default GeneratingParamPanel;
