import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { lineRemoveParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const LineRemoveParamPanel = () => {
  const [lineRemoveParams, setLineRemoveParams] = useRecoilState(lineRemoveParamsState);
  const handleInputChange = (event: React.ChangeEvent | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setLineRemoveParams((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.lineRemove)}ツール
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12} px={1} margin={"0 auto"}>
          <Typography>ペンの太さ {lineRemoveParams.currentLineWidth}px</Typography>
          <Slider
            name={"currentLineWidth"}
            onChange={handleInputChange}
            step={1}
            min={10}
            max={80}
            value={lineRemoveParams.currentLineWidth}
            marks={[
              { value: 10, label: "10" },
              { value: 80, label: "80" },
            ]}
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default LineRemoveParamPanel;
