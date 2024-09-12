import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import Grid from "@mui/material/Grid";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { upscaleParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, type UpscaleScaleOptions } from "../../types/const";
import ImageUploadButton from "../common/image-upload-button";

const UpscaleParamPanel = () => {
  const [upscaleParams, setUpscaleParams] = useRecoilState(upscaleParamsState);

  const handleScaleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const scale = Number.parseInt(event.target.value as "1" | "2" | "4" | "8") as UpscaleScaleOptions;
    setUpscaleParams({ ...upscaleParams, scale: scale });
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.upscale)}ツール
      </Typography>
      <Box mt={3}>
        <ImageUploadButton />
      </Box>

      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item width={"100%"} mt={2}>
          <FormControl>
            <FormLabel id="scale-radio-buttons-group-label">倍率選択</FormLabel>
            <RadioGroup
              row
              aria-labelledby="scale-radio-buttons-group-label"
              value={upscaleParams.scale}
              name="radio-buttons-group"
              onChange={handleScaleChange}
            >
              <FormControlLabel value="1" control={<Radio />} label="1x" />
              <FormControlLabel value="2" control={<Radio />} label="2x" />
              <FormControlLabel value="4" control={<Radio />} label="4x" />
              <FormControlLabel value="8" control={<Radio />} label="8x" />
            </RadioGroup>
          </FormControl>
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default UpscaleParamPanel;
