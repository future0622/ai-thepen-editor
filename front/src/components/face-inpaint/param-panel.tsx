import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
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
import Select from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { availableLoraModelsState, currentInputImageState, faceInpaintParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_BUTTON_BG_COLOR,
  LAYOUT_HOVER_COLOR,
  OFTEN_USE_PROMPT_SET,
  OFTEN_USE_PROMPT_SET_CATEGORY_LABELS,
  OFTEN_USE_PROMPT_SET_LABELS,
  type OftenUsePromptSetKeyType,
  convertAvailableModelsToLoRaModelGroups,
  faceInpaintControlNetModelOptionsLabel,
} from "../../types/const";
import { AvailableModelVO } from "../../types/vos/available-models-vo";
import BaseImageUploadButton, { HiddenFileInput } from "../common/base-image-upload-button";
import { LoRaSelectRadioList } from "../common/inputs/lora-select-radio-list";
import StrengthSlider from "../common/inputs/strength-slider";

const FaceInpaintParamPanel = () => {
  const [faceInpaintParams, setFaceInpaintParams] = useRecoilState(faceInpaintParamsState);
  const [featureTagOptions, setFeatureTagOptions] = useState<string[]>([]);

  const currentInputImage = useRecoilValue(currentInputImageState);
  const availableLoraModels = useRecoilValue(availableLoraModelsState);
  const loraModelGroups = convertAvailableModelsToLoRaModelGroups(availableLoraModels);

  const handleInputChange = (event: React.ChangeEvent | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    if (name === "loraModel") {
      const selectedModel = availableLoraModels.find((model: AvailableModelVO) => model.model_id === value);
      setFaceInpaintParams((prev) => ({
        ...prev,
        loraModel: selectedModel || null,
        featureTags: [],
      }));
      const featureTags = selectedModel?.params.feature_tags || [];
      setFeatureTagOptions(featureTags);
    } else {
      setFaceInpaintParams((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePromptSetChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target;
    const value = target.value;
    if (faceInpaintParams.oftenUsePrompts.includes(value)) {
      setFaceInpaintParams((prev) => ({
        ...prev,
        oftenUsePrompts: prev.oftenUsePrompts.filter((prompt) => prompt !== value),
      }));
    } else {
      setFaceInpaintParams((prev) => ({
        ...prev,
        oftenUsePrompts: [...prev.oftenUsePrompts, value],
      }));
    }
  };

  const handleOnClickUploadRefImageBtn = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;
    const file = files[0];
    const previewUrl = URL.createObjectURL(file);
    setFaceInpaintParams((prev) => ({ ...prev, refImage: { file, url: previewUrl } }));
  };

  const handleTogglePlaceInPanel = (event: React.ChangeEvent<HTMLInputElement>) => {
    // checkbox
    setFaceInpaintParams((prev) => ({
      ...prev,
      placeInPanel: event.target.checked,
    }));
  };

  return (
    <>
      <Box p={2}>
        <Typography width={"100%"} textAlign={"center"}>
          {EditorMenuLabel.get(EditorMenu.faceInpaint)}
        </Typography>
        <Typography mt={1} width={"100%"} textAlign={"left"}>
          オートペン入れを、特定の領域のみ行います
        </Typography>
        <Box mt={3}>
          <BaseImageUploadButton />
        </Box>
        <Box mt={3} sx={{ position: "relative", width: "100%", textAlign: "center" }}>
          {/* 上線上のタイトル */}
          <Typography
            variant="subtitle1"
            fontSize={14}
            width={"80%"}
            sx={{
              position: "absolute",
              top: 0,
              left: "50%",
              transform: "translate(-50%, -50%)", // 中央揃え
            }}
            fontWeight={"bold"}
          >
            別の参照画像を使用する
          </Typography>

          {/* 点線ボックス */}
          <Box
            sx={{
              border: `2px dashed ${LAYOUT_BUTTON_BG_COLOR}`, // 点線の枠
              borderRadius: 2, // 角丸
              padding: 3, // 内側の余白
            }}
          >
            {/* アップロードボタン */}
            <Box textAlign={"center"}>
              <Button
                sx={{
                  backgroundColor: LAYOUT_BUTTON_BG_COLOR,
                  "&:hover": {
                    backgroundColor: LAYOUT_HOVER_COLOR,
                  },
                }}
                startIcon={<CloudUploadIcon />}
                component="label"
                variant="contained"
              >
                画像アップロード
                <HiddenFileInput
                  type="file"
                  multiple={false}
                  accept=".jpg, .jpeg, .png"
                  onClick={(e: React.MouseEvent<HTMLInputElement>) => {
                    (e.target as HTMLInputElement).value = "";
                  }}
                  onChange={handleOnClickUploadRefImageBtn}
                />
              </Button>
            </Box>
          </Box>
        </Box>
        <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
          <Grid item xs={12} px={1} margin={"0 auto"}>
            <Typography>ペンの太さ {faceInpaintParams.currentLineWidth}px</Typography>
            <Slider
              name={"currentLineWidth"}
              onChange={handleInputChange}
              step={1}
              min={10}
              max={80}
              value={faceInpaintParams.currentLineWidth}
              marks={[
                { value: 10, label: "10" },
                { value: 80, label: "80" },
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography>キャラクターを選ぶ: {faceInpaintParams.loraModel?.display_name || "未選択"}</Typography>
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
                      selectedLoRaValue={faceInpaintParams.loraModel}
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
              value={faceInpaintParams.controlNetStrength}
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
              InputProps={{ inputProps: { min: 1, max: 2 } }}
              onBlur={() => {
                if (faceInpaintParams.num < 1) {
                  setFaceInpaintParams((prev) => ({ ...prev, num: 1 }));
                } else if (faceInpaintParams.num > 2) {
                  setFaceInpaintParams((prev) => ({ ...prev, num: 2 }));
                }
              }}
              value={faceInpaintParams.num}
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
                value={faceInpaintParams.prompt}
                variant="outlined"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={faceInpaintParams.NL_mode}
                    onChange={(e) => setFaceInpaintParams((prev) => ({ ...prev, NL_mode: e.target.checked }))}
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
                  value={faceInpaintParams.placeInPanel}
                  checked={faceInpaintParams.placeInPanel}
                />
              }
              label={"切り抜きコマに対応する"}
            />
          </Grid>
          <Grid item xs={12}>
            <Box>
              <Typography>{`線の太さ: ${faceInpaintParams.boldness}`}</Typography>
              <Slider
                name={"boldness"}
                onChange={handleInputChange}
                step={0.2}
                min={-4}
                max={4}
                value={faceInpaintParams.boldness}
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
                    value={faceInpaintParams.controlNetModel}
                    name="controlNetModel"
                    onChange={handleInputChange}
                    label="作画制御(構図)ファイル"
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
                  title="キャラクターに近づける →"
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
                  multiline
                  rows={6}
                  name="negativePrompt"
                  label="NGリクエスト"
                  value={faceInpaintParams.negativePrompt}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12}>
                <Box>
                  選択中のリクエスト:{" "}
                  {faceInpaintParams.oftenUsePrompts.map((prompt) => OFTEN_USE_PROMPT_SET_LABELS[prompt]).join(", ")}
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
                                  checked={faceInpaintParams.oftenUsePrompts.includes(prompt)}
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
                    <Typography>特徴タグ: {faceInpaintParams.featureTags.join(", ")}</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box mb={2} display="flex" gap={1}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFaceInpaintParams((prev) => ({ ...prev, featureTags: featureTagOptions }))}
                        sx={{ fontSize: "0.75rem" }}
                      >
                        全選択
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFaceInpaintParams((prev) => ({ ...prev, featureTags: [] }))}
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
                              checked={faceInpaintParams.featureTags.includes(featureTag)}
                              onChange={() => {
                                const newTags = faceInpaintParams.featureTags.includes(featureTag)
                                  ? faceInpaintParams.featureTags.filter((tag) => tag !== featureTag)
                                  : [...faceInpaintParams.featureTags, featureTag];
                                setFaceInpaintParams((prev) => ({ ...prev, featureTags: newTags }));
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
export default FaceInpaintParamPanel;
