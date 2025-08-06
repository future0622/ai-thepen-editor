import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Slider } from "@mui/material";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { availableLoraModelsState, currentInputImageState, generatingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type GeneratingControlNetModelOptions,
  OFTEN_USE_PROMPT_SET,
  OFTEN_USE_PROMPT_SET_CATEGORY_LABELS,
  OFTEN_USE_PROMPT_SET_LABELS,
  type OftenUsePromptSetKeyType,
  convertAvailableModelsToLoRaModelGroups,
  generatingControlNetModelOptionsLabel,
} from "../../types/const";
import { AvailableModelVO } from "../../types/vos/available-models-vo";
import BaseImageUploadButton from "../common/base-image-upload-button";
import { LoRaSelectRadioList } from "../common/inputs/lora-select-radio-list";
import StrengthSlider from "../common/inputs/strength-slider";

const GeneratingParamPanel = () => {
  const [generatingParams, setGeneratingParams] = useRecoilState(generatingParamsState);
  const [featureTagOptions, setFeatureTagOptions] = useState<string[]>([]);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const availableLoraModels = useRecoilValue(availableLoraModelsState);
  const loraModelGroups = convertAvailableModelsToLoRaModelGroups(availableLoraModels);

  const handleInputChange = (
    event: React.ChangeEvent | SelectChangeEvent<GeneratingControlNetModelOptions> | Event,
  ) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    if (name === "loraModel") {
      const selectedModel = availableLoraModels.find((model: AvailableModelVO) => model.model_id === value);
      setGeneratingParams((prev) => ({
        ...prev,
        loraModel: selectedModel || null,
        featureTags: [],
      }));
      const featureTags = selectedModel?.params.feature_tags || [];
      setFeatureTagOptions(featureTags);
    } else {
      setGeneratingParams((prev) => ({ ...prev, [name]: value }));
    }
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
    }));
  };

  return (
    <>
      <Box p={2}>
        <Typography width={"100%"} textAlign={"center"}>
          {EditorMenuLabel.get(EditorMenu.generate)}
        </Typography>
        <Typography mt={1} width={"100%"} textAlign={"left"}>
          切り抜いたネームに対して、オートでペン入れを行います
        </Typography>
        <Box mt={3}>
          <BaseImageUploadButton />
        </Box>
        <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
          <Grid item xs={12}>
            <Typography>キャラクターを選ぶ: {generatingParams.loraModel?.display_name || "未選択"}</Typography>
            {loraModelGroups.map((group) => (
              <Accordion sx={{ mt: 1 }} key={group.artist}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>{group.artist}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0 }}>
                  {group.works.map((work) => (
                    <LoRaSelectRadioList
                      key={work.title}
                      title={work.title}
                      models={work.models}
                      selectedLoRaValue={generatingParams.loraModel}
                      handleInputChange={handleInputChange}
                    />
                  ))}
                </AccordionDetails>
              </Accordion>
            ))}
          </Grid>
          <Grid item xs={12}>
            <StrengthSlider
              title="ネームに近づける →"
              name="controlNetStrength"
              value={generatingParams.controlNetStrength}
              onStrengthChange={handleInputChange}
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
            <Box display="flex" flexDirection="column" alignItems="end">
              <TextField
                fullWidth
                onChange={handleInputChange}
                multiline
                rows={6}
                name="prompt"
                label="リクエスト"
                value={generatingParams.prompt}
                variant="outlined"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={generatingParams.NL_mode}
                    onChange={(e) => setGeneratingParams((prev) => ({ ...prev, NL_mode: e.target.checked }))}
                    name="NL_mode"
                  />
                }
                label="日本語モード"
              />
            </Box>
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Checkbox
                  disabled={!currentInputImage?.croppedArea}
                  onChange={(event) => handleTogglePlaceInPanel(event)}
                  value={generatingParams.placeInPanel}
                  checked={generatingParams.placeInPanel}
                />
              }
              label={"切り抜きコマに対応する"}
            />
          </Grid>
          <Grid item xs={12}>
            <Box>
              <Typography>{`線の太さ: ${generatingParams.boldness}`}</Typography>
              <Slider
                name={"boldness"}
                onChange={handleInputChange}
                step={0.2}
                min={-4}
                max={4}
                value={generatingParams.boldness}
                marks={[
                  { value: -4, label: "-4" },
                  { value: 0, label: "0" },
                  { value: 4, label: "4" },
                ]}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
      <Box mt={2}>
        <Accordion sx={{ mt: 1, borderRadius: 4 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>詳細設定</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel id="control-net-model-select-label">作画制御(構図)ファイル</InputLabel>
                  <Select
                    value={generatingParams.controlNetModel}
                    onChange={handleInputChange}
                    name="controlNetModel"
                    label="作画制御(構図)ファイル"
                    labelId="control-net-model-select-label"
                    variant="outlined"
                    sx={{ border: "1px solid #ccc" }}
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
                  title="キャラクターに近づける →"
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
                  multiline
                  rows={6}
                  name="negativePrompt"
                  label="NGリクエスト"
                  value={generatingParams.negativePrompt}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12}>
                <Box>
                  選択中のリクエスト:{" "}
                  {generatingParams.oftenUsePrompts.map((prompt) => OFTEN_USE_PROMPT_SET_LABELS[prompt]).join(", ")}
                </Box>
                {Object.keys(OFTEN_USE_PROMPT_SET).map((key) => {
                  const typedKey = key as OftenUsePromptSetKeyType;
                  return (
                    <Accordion key={typedKey} sx={{ my: 1 }}>
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        aria-controls="panel2-content"
                        id="panel2-header"
                      >
                        <Typography>{OFTEN_USE_PROMPT_SET_CATEGORY_LABELS[typedKey]}</Typography>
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
                              label={OFTEN_USE_PROMPT_SET_LABELS[prompt] || prompt}
                            />
                          </Box>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
              </Grid>
              <Grid item xs={12}>
                <Accordion sx={{ my: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel2-content" id="panel2-header">
                    <Typography>特徴タグ: {generatingParams.featureTags.join(", ")}</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box mb={2} display="flex" gap={1}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setGeneratingParams((prev) => ({ ...prev, featureTags: featureTagOptions }))}
                        sx={{ fontSize: "0.75rem" }}
                      >
                        全選択
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setGeneratingParams((prev) => ({ ...prev, featureTags: [] }))}
                        sx={{ fontSize: "0.75rem" }}
                      >
                        全解除
                      </Button>
                    </Box>
                    {featureTagOptions.map((featureTag) => (
                      <Box key={`${featureTag}`} mb={1}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={generatingParams.featureTags.includes(featureTag)}
                              onChange={() => {
                                const newTags = generatingParams.featureTags.includes(featureTag)
                                  ? generatingParams.featureTags.filter((tag) => tag !== featureTag)
                                  : [...generatingParams.featureTags, featureTag];
                                setGeneratingParams((prev) => ({ ...prev, featureTags: newTags }));
                              }}
                              value={featureTag}
                            />
                          }
                          label={featureTag}
                        />
                      </Box>
                    ))}
                  </AccordionDetails>
                </Accordion>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Box>
    </>
  );
};
export default GeneratingParamPanel;
