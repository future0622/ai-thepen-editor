import { useAuth0 } from "@auth0/auth0-react";
import AddIcon from "@mui/icons-material/Add";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { Button, Slider } from "@mui/material";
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
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { ModelRequest } from "../../requests/model-request";
import {
  availableLoraModelsState,
  currentInputImageState,
  generatingFeatureTagOptionsState as featureTagOptionsState,
  generatingParamsState,
} from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type GeneratingControlNetModelOptions,
  LAYOUT_BUTTON_MAIN_BG_COLOR,
  LAYOUT_BUTTON_MAIN_HOVER_COLOR,
  OFTEN_USE_PROMPT_SET_LABELS,
  convertAvailableModelsToLoRaModelGroups,
  generatingControlNetModelOptionsLabel,
} from "../../types/const";
import type { AvailableModelVO } from "../../types/vos/available-models-vo";
import BaseImageUploadButton from "../common/base-image-upload-button";
import { LoRaSelectRadioList } from "../common/inputs/lora-select-radio-list";
import StrengthSlider from "../common/inputs/strength-slider";
import RequiredRequestDialog from "../common/required-request-dialog";

const GeneratingParamPanel = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [generatingParams, setGeneratingParams] = useRecoilState(generatingParamsState);
  const [featureTagOptions, setFeatureTagOptions] = useRecoilState(featureTagOptionsState);
  const [dialogOpen, setDialogOpen] = useState(false);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const availableLoraModels = useRecoilValue(availableLoraModelsState);
  const loraModelGroups = convertAvailableModelsToLoRaModelGroups(availableLoraModels);

  const handleInputChange = async (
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
      const accessToken = await getAccessTokenSilently();
      const jaFeatureTags = await ModelRequest.getTags(featureTags, selectedModel?.model_id || "", accessToken);

      const tagMapping = featureTags.map((tag, index) => ({
        en: tag,
        ja: jaFeatureTags[index] || tag,
      }));

      setFeatureTagOptions(tagMapping);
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
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body1">ネームに近づける →</Typography>
              <Tooltip
                title={
                  <Typography fontSize={12}>
                    ネームに近づける度合いを調整できます。デフォルト値6（推奨）
                    <br />
                    ・数値を上げる → 読み込んだネームに近い仕上がり
                    <br />
                    ・数値を下げる → AI学習したキャラクターデザインに近い仕上がり
                  </Typography>
                }
                arrow
                enterDelay={300}
              >
                <HelpOutlineIcon fontSize="small" />
              </Tooltip>
            </Box>
            <StrengthSlider
              title=""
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
            <Box display="flex" alignItems="center" gap={1}>
              <Button
                sx={{
                  backgroundColor: LAYOUT_BUTTON_MAIN_BG_COLOR,
                  "&:hover": { backgroundColor: LAYOUT_BUTTON_MAIN_HOVER_COLOR },
                }}
                variant="contained"
                onClick={() => setDialogOpen(true)}
                startIcon={<AddIcon />}
              >
                必須リクエスト
              </Button>
              <Tooltip
                title={
                  <Typography fontSize={12}>
                    キャラクターを正しく生成するために必要な情報を指定します。
                    <br />
                    （例：構図、キャラクターの目線、特徴タグなど）
                  </Typography>
                }
                arrow
                enterDelay={300}
              >
                <HelpOutlineIcon fontSize="small" />
              </Tooltip>
            </Box>
            {(generatingParams.oftenUsePrompts.length > 0 || generatingParams.featureTags.length > 0) && (
              <Box mt={2} p={2} border={1} borderColor="divider" borderRadius={1}>
                <Typography variant="subtitle2" mb={1}>
                  選択中のリクエスト:
                </Typography>
                {generatingParams.oftenUsePrompts.length > 0 && (
                  <Box mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      {generatingParams.oftenUsePrompts
                        .map((prompt: string) => OFTEN_USE_PROMPT_SET_LABELS[prompt] || prompt)
                        .join(", ")}
                    </Typography>
                  </Box>
                )}
                <Typography variant="subtitle2">選択中の特徴タグ: </Typography>
                {generatingParams.featureTags.length > 0 && (
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {generatingParams.featureTags
                        .map((enTag: string) => featureTagOptions.find((opt) => opt.en === enTag)?.ja || enTag)
                        .join(", ")}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" flexDirection="column" alignItems="end">
              <TextField
                fullWidth
                onChange={handleInputChange}
                multiline
                rows={6}
                name="prompt"
                label="追加リクエスト"
                value={generatingParams.prompt}
                variant="outlined"
              />
              <Box display="flex" alignItems="center" gap={1}>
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
                <Tooltip
                  title={
                    <Typography fontSize={12}>
                      日本語での入力が可能です。文章形式でも、単語を区切って入力しても認識されます。
                      <br />
                      例：ブレザーを着た悲しんでいる男性・ブレザー、悲しい、男性
                    </Typography>
                  }
                  arrow
                  enterDelay={300}
                >
                  <HelpOutlineIcon fontSize="small" />
                </Tooltip>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" gap={1}>
              <FormControlLabel
                control={
                  <Checkbox
                    disabled={!currentInputImage?.croppedArea}
                    onChange={(event) => handleTogglePlaceInPanel(event)}
                    value={generatingParams.placeInPanel}
                    checked={generatingParams.placeInPanel}
                  />
                }
                label={"線の太さ自動調整モード"}
              />
              <Tooltip
                title="CLIP STUDIOに仕上がりデータを配置する際、コマのサイズに合わせて線の太さを自動調整します。"
                arrow
                enterDelay={300}
              >
                <HelpOutlineIcon fontSize="small" />
              </Tooltip>
            </Box>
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
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography variant="body1">キャラクターに近づける →</Typography>
                  <Tooltip
                    title="AI学習したキャラクターデザインに近づけるための設定です。デフォルト値10（推奨）"
                    arrow
                    enterDelay={300}
                  >
                    <HelpOutlineIcon fontSize="small" />
                  </Tooltip>
                </Box>
                <StrengthSlider
                  title=""
                  value={generatingParams.loraStrength}
                  name="loraStrength"
                  onStrengthChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" gap={1}>
                  <TextField
                    fullWidth
                    onChange={handleInputChange}
                    name="seedValue"
                    label="シード値"
                    type="number"
                    value={generatingParams.seedValue}
                    variant="outlined"
                  />
                  <Tooltip
                    title="生成結果に変化をつけるための値です。同じプロンプトでも、シード値を変えると異なる結果が得られます。同じ値なら同じ結果を再現できます。"
                    arrow
                    enterDelay={300}
                  >
                    <HelpOutlineIcon fontSize="small" />
                  </Tooltip>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" alignItems="flex-start" gap={1}>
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
                  <Tooltip
                    title="生成してほしくない要素があれば、ここに英語でワードを追加して下さい。"
                    arrow
                    enterDelay={300}
                  >
                    <HelpOutlineIcon fontSize="small" />
                  </Tooltip>
                </Box>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Box>
      <RequiredRequestDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        generatingParams={generatingParams}
        setGeneratingParams={setGeneratingParams}
        featureTagOptions={featureTagOptions}
        handlePromptSetChange={handlePromptSetChange}
      />
    </>
  );
};
export default GeneratingParamPanel;
