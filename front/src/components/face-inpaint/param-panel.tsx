import { useAuth0 } from "@auth0/auth0-react";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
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
import Tooltip from "@mui/material/Tooltip/Tooltip";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { ModelRequest } from "../../requests/model-request";
import {
  availableLoraModelsState,
  currentInputImageState,
  faceInpaintParamsState,
  inpaintFeatureTagOptionsState as featureTagOptionsState,
} from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_BUTTON_BG_COLOR,
  LAYOUT_BUTTON_MAIN_BG_COLOR,
  LAYOUT_BUTTON_MAIN_HOVER_COLOR,
  LAYOUT_HOVER_COLOR,
  OFTEN_USE_PROMPT_SET_LABELS,
  convertAvailableModelsToLoRaModelGroups,
  faceInpaintControlNetModelOptionsLabel,
} from "../../types/const";
import type { AvailableModelVO } from "../../types/vos/available-models-vo";
import BaseImageUploadButton, { HiddenFileInput } from "../common/base-image-upload-button";
import { LoRaSelectRadioList } from "../common/inputs/lora-select-radio-list";
import StrengthSlider from "../common/inputs/strength-slider";
import RequiredRequestDialog from "../common/required-request-dialog";

const FaceInpaintParamPanel = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [faceInpaintParams, setFaceInpaintParams] = useRecoilState(faceInpaintParamsState);
  const [featureTagOptions, setFeatureTagOptions] = useRecoilState(featureTagOptionsState);
  const [dialogOpen, setDialogOpen] = useState(false);

  const currentInputImage = useRecoilValue(currentInputImageState);
  const availableLoraModels = useRecoilValue(availableLoraModelsState);
  const loraModelGroups = convertAvailableModelsToLoRaModelGroups(availableLoraModels);

  const handleInputChange = async (event: React.ChangeEvent | Event) => {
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
      const accessToken = await getAccessTokenSilently();
      const jaFeatureTags = await ModelRequest.getTags(featureTags, selectedModel?.model_id || "", accessToken);

      const tagMapping = featureTags.map((tag, index) => ({
        en: tag,
        ja: jaFeatureTags[index] || tag,
      }));

      setFeatureTagOptions(tagMapping);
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
          特定の領域のみオートペン入れを行います
        </Typography>
        <Box mt={3}>
          <BaseImageUploadButton />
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
            {(faceInpaintParams.oftenUsePrompts.length > 0 || faceInpaintParams.featureTags.length > 0) && (
              <Box mt={2} p={2} border={1} borderColor="divider" borderRadius={1}>
                <Typography variant="subtitle2" mb={1}>
                  選択中のリクエスト:
                </Typography>
                {faceInpaintParams.oftenUsePrompts.length > 0 && (
                  <Box mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      {faceInpaintParams.oftenUsePrompts
                        .map((prompt: string) => OFTEN_USE_PROMPT_SET_LABELS[prompt] || prompt)
                        .join(", ")}
                    </Typography>
                  </Box>
                )}
                {faceInpaintParams.featureTags.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2">選択中の特徴タグ: </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {faceInpaintParams.featureTags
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
                value={faceInpaintParams.prompt}
                variant="outlined"
              />
              <Box display="flex" alignItems="center" gap={1}>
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
                    value={faceInpaintParams.placeInPanel}
                    checked={faceInpaintParams.placeInPanel}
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
                <Box sx={{ position: "relative", width: "100%", textAlign: "center" }}>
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
                          accept=".png"
                          onClick={(e: React.MouseEvent<HTMLInputElement>) => {
                            (e.target as HTMLInputElement).value = "";
                          }}
                          onChange={handleOnClickUploadRefImageBtn}
                        />
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} mt={2}>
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
                <Box display="flex" alignItems="center" gap={1}>
                  <StrengthSlider
                    title="キャラクターに近づける →"
                    value={faceInpaintParams.loraStrength}
                    name="loraStrength"
                    onStrengthChange={handleInputChange}
                  />
                  <Tooltip
                    title="AI学習したキャラクターデザインに近づけるための設定です。デフォルト値10（推奨）"
                    arrow
                    enterDelay={300}
                  >
                    <HelpOutlineIcon fontSize="small" />
                  </Tooltip>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" gap={1}>
                  <TextField
                    fullWidth
                    onChange={handleInputChange}
                    name="seedValue"
                    label="シード値"
                    type="number"
                    value={faceInpaintParams.seedValue}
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
                    value={faceInpaintParams.negativePrompt}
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
        generatingParams={faceInpaintParams}
        setGeneratingParams={setFaceInpaintParams}
        featureTagOptions={featureTagOptions}
        handlePromptSetChange={handlePromptSetChange}
      />
    </>
  );
};
export default FaceInpaintParamPanel;
