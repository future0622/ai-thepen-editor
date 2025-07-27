import { Checkbox, FormControlLabel } from "@mui/material";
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
  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<string> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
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
          <Box position="relative">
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
              sx={{
                position: "absolute",
                bottom: 2,
                right: 2,
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
export default FixingParamPanel;
