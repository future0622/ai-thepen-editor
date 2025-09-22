import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRecoilState } from "recoil";
import { generateBackgroundParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const GenerateBackgroundParamPanel = () => {
  const [params, setParams] = useRecoilState(generateBackgroundParamsState);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;

    if (name === "num") {
      const numValue = parseInt(value) || 1;
      setParams((prev) => ({ ...prev, [name]: Math.max(1, Math.min(4, numValue)) }));
    } else {
      setParams((prev) => ({ ...prev, [name]: value }));
    }
  };

  return (
    <>
      <Box p={2}>
        <Typography width={"100%"} textAlign={"center"}>
          {EditorMenuLabel.get(EditorMenu.generateBackground)}
        </Typography>
        <Typography mt={1} width={"100%"} textAlign={"left"}>
          実写画像を漫画の背景風に変換します
        </Typography>

        <Box mt={3}>
          <BaseImageUploadButton />
        </Box>

        <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              onChange={handleInputChange}
              name="num"
              label="生成枚数"
              type="number"
              InputProps={{ inputProps: { min: 1, max: 4 } }}
              value={params.num}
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
                label="追加リクエスト"
                value={params.prompt}
                variant="outlined"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={params.NL_mode}
                    onChange={(e) => setParams((prev) => ({ ...prev, NL_mode: e.target.checked }))}
                    name="NL_mode"
                  />
                }
                label="日本語モード"
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default GenerateBackgroundParamPanel;
