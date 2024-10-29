import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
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
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { faceInpaintParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type LoRaModelOptions,
  OFTEN_USE_PROMPT_SET,
  type OftenUsePromptSetKeyType,
  faceInpaintControlNetModelOptionsLabel,
  loRaModelOptionsLabel,
} from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import StrengthSlider from "../common/inputs/strength-slider";

const FaceInpaintParamPanel = () => {
  const [faceInpaintParams, setFaceInpaintParams] = useRecoilState(faceInpaintParamsState);
  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<LoRaModelOptions> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setFaceInpaintParams((prev) => ({ ...prev, [name]: value }));
  };

  const handlePromptSetChange = (event: React.ChangeEvent<HTMLInputElement>, key: OftenUsePromptSetKeyType) => {
    const target = event.target;
    const value = target.value;
    if (faceInpaintParams.oftenUsePrompts.includes(value)) {
      setFaceInpaintParams((prev) => ({
        ...prev,
        oftenUsePrompts: prev.oftenUsePrompts.filter((prompt) => prompt !== value),
      }));
    } else {
      const promptsInKey = OFTEN_USE_PROMPT_SET[key];
      const newSelectedPrompts = faceInpaintParams.oftenUsePrompts.filter((prompt) => !promptsInKey.includes(prompt));
      setFaceInpaintParams((prev) => ({
        ...prev,
        oftenUsePrompts: [...newSelectedPrompts, value],
      }));
    }
  };

  const lineWidthOption = [...Array(71)].map((_, i) => ({
    value: i + 10,
    label: i === 0 ? "10px" : i === 70 ? "80px" : "",
  }));

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.fill)}ツール
      </Typography>
      <Box mt={3}>
        <ImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12} px={1} margin={"0 auto"}>
          <Typography>ペンの太さ {faceInpaintParams.lineWidth}px</Typography>
          <Slider
            name={"lineWidth"}
            onChange={handleInputChange}
            step={1}
            min={10}
            max={80}
            value={faceInpaintParams.lineWidth}
            marks={lineWidthOption}
          />
        </Grid>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="control-net-model-select-label">コントロールネットモデル</InputLabel>
            <Select
              value={faceInpaintParams.controlNetModel}
              name="controlNetModel"
              label="コントロールネットモデル"
              labelId="control-net-model-select-label"
              variant="outlined"
            >
              {Object.entries(faceInpaintControlNetModelOptionsLabel).map(([key, label]) => (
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
            value={faceInpaintParams.controlNetStrength}
            onStrengthChange={handleInputChange}
          />
        </Grid>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="lora-model-select-label">LoRAモデル</InputLabel>
            <Select
              onChange={handleInputChange}
              name="loraModel"
              value={faceInpaintParams.loraModel}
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
            value={faceInpaintParams.loraStrength}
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
            value={faceInpaintParams.seedValue}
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
            disabled
            InputProps={{ inputProps: { min: 1, max: 4 } }}
            onBlur={() => {
              if (faceInpaintParams.num < 1) {
                setFaceInpaintParams((prev) => ({ ...prev, num: 1 }));
              } else if (faceInpaintParams.num > 4) {
                setFaceInpaintParams((prev) => ({ ...prev, num: 4 }));
              }
            }}
            value={faceInpaintParams.num}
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
            value={faceInpaintParams.prompt}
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
            value={faceInpaintParams.negativePrompt}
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
                            checked={faceInpaintParams.oftenUsePrompts.includes(prompt)}
                            onChange={(e) => handlePromptSetChange(e, typedKey)}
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
          <Typography>{`線の太さ: ${faceInpaintParams.boldness}`}</Typography>
          <Slider
            name={"boldness"}
            onChange={handleInputChange}
            step={1}
            min={-10}
            max={10}
            value={faceInpaintParams.boldness}
            marks={[
              { value: -10, label: "-10" },
              { value: 0, label: "0" },
              { value: 10, label: "10" },
            ]}
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default FaceInpaintParamPanel;
