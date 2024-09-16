import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { generatingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type LoRaModelOptions,
  OFTEN_USE_PROMPT_SET,
  generatingControlNetModelOptionsLabel,
  loRaModelOptionsLabel,
} from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";
import StrengthSlider from "../common/inputs/strength-slider";

const GeneratingParamPanel = () => {
  const [generatingParams, setGeneratingParams] = useRecoilState(generatingParamsState);
  const [promptSetAnchorEl, setPromptSetAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedOftenUsePrompts, setSelectedOftenUsePrompts] = useState<string[]>([]);

  const handleClickShowPromptSet = (event: React.MouseEvent<HTMLButtonElement>) => {
    setPromptSetAnchorEl(event.currentTarget);
  };
  const handleClosePromptSet = () => {
    setPromptSetAnchorEl(null);
  };
  const handlePromptSetChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target;
    const value = target.value;
    if (selectedOftenUsePrompts.includes(value)) {
      setSelectedOftenUsePrompts((prev) => prev.filter((prompt) => prompt !== value));
    } else {
      setSelectedOftenUsePrompts((prev) => [...prev, value]);
    }
  };

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<LoRaModelOptions> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setGeneratingParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleConfirmPromptSet = () => {
    // 最後の一文字がカンマの場合は、カンマをつけない
    if (generatingParams.prompt.slice(-1) === ",") {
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
    handleClosePromptSet();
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
          <Box textAlign={"end"}>
            <Button color="primary" variant="text" aria-haspopup="true" onClick={handleClickShowPromptSet}>
              デフォルトセット
            </Button>
            <Menu
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              anchorEl={promptSetAnchorEl}
              open={Boolean(promptSetAnchorEl)}
              onClose={handleClosePromptSet}
              sx={{ width: 500 }}
            >
              <Box width={"20vw"} p={2}>
                {OFTEN_USE_PROMPT_SET.map((prompt, index) => (
                  <Box key={`${prompt}-${index}`} mb={1}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={selectedOftenUsePrompts.includes(prompt)}
                          onChange={handlePromptSetChange}
                          value={prompt}
                        />
                      }
                      label={prompt}
                    />
                  </Box>
                ))}
                <Box textAlign={"right"} mt={2}>
                  <Button color="primary" onClick={handleConfirmPromptSet}>
                    確定
                  </Button>
                </Box>
              </Box>
            </Menu>
          </Box>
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
