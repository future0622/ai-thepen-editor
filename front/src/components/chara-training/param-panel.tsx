import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { Button, MenuItem, TextField } from "@mui/material";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { charaTrainingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_BUTTON_BG_COLOR,
  LAYOUT_HOVER_COLOR,
  LoRaTrainingModelOptions,
} from "../../types/const";
import { HiddenFileInput } from "../common/base-image-upload-button";

const CharaTrainingParamPanel = () => {
  const [charaTrainingParams, setCharaTrainingParams] = useRecoilState(charaTrainingParamsState);

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<string> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setCharaTrainingParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleOnClickUploadImageBtn = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // 複数の画像ファイルとファイル名と対応するtxtファイルをアップロード
    // initialize
    setCharaTrainingParams((prev) => ({
      ...prev,
      imageFiles: [],
      captionFiles: [],
    }));
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.name.endsWith(".png")) {
        setCharaTrainingParams((prev) => ({
          ...prev,
          imageFiles: [...prev.imageFiles, file],
        }));
      } else if (file.name.endsWith(".txt")) {
        setCharaTrainingParams((prev) => ({
          ...prev,
          captionFiles: [...prev.captionFiles, file],
        }));
      }
    }
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.charaTraining)}
      </Typography>
      <Box mt={3}>
        <Box textAlign={"center"}>
          <Button
            startIcon={<CloudUploadIcon />}
            component="label"
            variant="contained"
            sx={{
              backgroundColor: LAYOUT_BUTTON_BG_COLOR,
              "&:hover": {
                backgroundColor: LAYOUT_HOVER_COLOR,
              },
            }}
          >
            画像と対応するtxtアップロード
            <HiddenFileInput
              type="file"
              multiple={true}
              accept=".png, .txt"
              onClick={(e: React.MouseEvent<HTMLInputElement>) => {
                (e.target as HTMLInputElement).value = "";
              }}
              onChange={handleOnClickUploadImageBtn}
            />
          </Button>
        </Box>
      </Box>
      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel id="control-net-model-select-label">ベースモデル</InputLabel>
            <Select
              value={charaTrainingParams.trainingBaseModel}
              onChange={handleInputChange}
              name="trainingBaseModel"
              label="ベースモデル"
              labelId="control-net-model-select-label"
              variant="outlined"
            >
              {Object.entries(LoRaTrainingModelOptions).map(([key, value]) => (
                <MenuItem key={key} value={value}>
                  {value}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} mt={2}>
          <TextField
            fullWidth
            onChange={handleInputChange}
            multiline
            rows={1}
            name="outputName"
            label="出力ファイル名"
            value={charaTrainingParams.outputName}
            variant="outlined"
          />
        </Grid>
      </Grid>
    </Fragment>
  );
};
export default CharaTrainingParamPanel;
