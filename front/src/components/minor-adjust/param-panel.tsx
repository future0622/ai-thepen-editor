import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup } from "@mui/material";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import { useRecoilState, useSetRecoilState } from "recoil";
import { canvasUiState, minorAdjustParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, type MinorAdjustMode } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const MinorAdjustParamPanel = () => {
  const [minorAdjustParams, setMinorAdjustParams] = useRecoilState(minorAdjustParamsState);
  const setCanvasState = useSetRecoilState(canvasUiState);

  const handleInputChange = (event: React.ChangeEvent | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setMinorAdjustParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const mode = event.target.value as MinorAdjustMode;
    setCanvasState((prev) => ({ ...prev, isPanning: false }));
    setMinorAdjustParams({ ...minorAdjustParams, mode: mode });
  };

  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.minorAdjust)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        切り抜いたコマを、消しゴム又はペンで修正します
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item width={"100%"} mt={2}>
          <FormControl>
            <FormLabel id="radio-buttons-group-label">モード</FormLabel>
            <RadioGroup
              row
              aria-labelledby="radio-buttons-group-label"
              value={minorAdjustParams.mode}
              name="radio-buttons-group"
              onChange={handleModeChange}
            >
              <FormControlLabel value="eraser" control={<Radio />} label="消しゴム" />
              <FormControlLabel value="pen" control={<Radio />} label="ペン" />
            </RadioGroup>
          </FormControl>
        </Grid>
        <Grid item xs={12} px={1} margin={"0 auto"}>
          <Typography>消しゴムの太さ {minorAdjustParams.eraserLineWidth}px</Typography>
          <Slider
            name={"eraserLineWidth"}
            onChange={handleInputChange}
            step={1}
            min={1}
            max={80}
            value={minorAdjustParams.eraserLineWidth}
            marks={[
              { value: 1, label: "1" },
              { value: 80, label: "80" },
            ]}
          />
        </Grid>
        <Grid item xs={12} px={1} margin={"0 auto"}>
          <Typography>ペンの太さ {minorAdjustParams.penLineWidth}px</Typography>
          <Slider
            name={"penLineWidth"}
            onChange={handleInputChange}
            step={1}
            min={1}
            max={80}
            value={minorAdjustParams.penLineWidth}
            marks={[
              { value: 1, label: "1" },
              { value: 80, label: "80" },
            ]}
          />
        </Grid>
      </Grid>
    </Box>
  );
};
export default MinorAdjustParamPanel;
