import { Checkbox, FormControl, FormControlLabel, InputLabel, MenuItem, Select } from "@mui/material";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import { type SelectChangeEvent } from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRecoilState } from "recoil";
import { fixingParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const FixingParamPanel = () => {
  const [fixingParams, setFixingParams] = useRecoilState(fixingParamsState);

  const MODEL_OPTIONS = [
    { value: "flux-kontext-pro", label: "モデルA（FLUX Kontext Pro）" },
    { value: "gpt-image-1", label: "モデルB（GPT-image-1）" },
    { value: "gemini-2.5-flash-image", label: "モデルC（gemini-2.5-flash-image）" },
  ];

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<string> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    console.log(name, value);
    setFixingParams((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.fill)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        画像の全体または一部を、リクエスト文の内容に沿って修正します
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="model-select-label">モデル選択</InputLabel>
            <Select
              name="model"
              value={fixingParams.model}
              label="モデル選択"
              onChange={handleInputChange}
              variant="outlined"
            >
              {MODEL_OPTIONS.map((model) => (
                <MenuItem key={model.value} value={model.value}>
                  {model.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} px={1} margin={"0 auto"}>
          <Typography>ペンの太さ {fixingParams.currentLineWidth}px</Typography>
          <Slider
            name={"currentLineWidth"}
            onChange={handleInputChange}
            step={1}
            min={10}
            max={80}
            value={fixingParams.currentLineWidth}
            marks={[
              { value: 10, label: "10" },
              { value: 80, label: "80" },
            ]}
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
              if (fixingParams.num < 1) {
                setFixingParams((prev) => ({ ...prev, num: 1 }));
              } else if (fixingParams.num > 4) {
                setFixingParams((prev) => ({ ...prev, num: 4 }));
              }
            }}
            value={fixingParams.num}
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
              value={fixingParams.prompt}
              variant="outlined"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={fixingParams.NL_mode}
                  onChange={(e) => setFixingParams((prev) => ({ ...prev, NL_mode: e.target.checked }))}
                  name="NL_mode"
                />
              }
              label="日本語モード"
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
export default FixingParamPanel;
