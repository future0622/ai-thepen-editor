import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import Button from "@mui/material/Button";
import { Checkbox, FormControl, FormControlLabel, InputLabel, MenuItem, Select } from "@mui/material";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import { type SelectChangeEvent } from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRecoilState } from "recoil";
import { fixingParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_BUTTON_BG_COLOR,
  LAYOUT_HOVER_COLOR,
} from "../../types/const";
import BaseImageUploadButton, { HiddenFileInput } from "../common/base-image-upload-button";

const FixingParamPanel = () => {
  const [fixingParams, setFixingParams] = useRecoilState(fixingParamsState);

  const MODEL_OPTIONS = [
    { value: "model-a", label: "モデルA" },
    { value: "model-b", label: "モデルB" },
    { value: "model-c", label: "モデルC" },
  ];

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<string> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    setFixingParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleOnClickUploadRefImageBtn = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;

    const newImages: { file: File; url: string }[] = [];
    const remainingSlots = 6 - fixingParams.refImages.length;
    const filesToAdd = Math.min(files.length, remainingSlots);

    for (let i = 0; i < filesToAdd; i++) {
      const file = files[i];
      const previewUrl = URL.createObjectURL(file);
      newImages.push({ file, url: previewUrl });
    }

    setFixingParams((prev) => ({
      ...prev,
      refImages: [...prev.refImages, ...newImages],
    }));
  };

  const handleRemoveRefImage = (index: number) => {
    setFixingParams((prev) => ({
      ...prev,
      refImages: prev.refImages.filter((_, i) => i !== index),
    }));
  };

  return (
    <>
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

      {/* 別の参照画像を使用する */}
      <Box mt={2}>
        <Box sx={{ position: "relative", width: "100%", textAlign: "center" }}>
          <Typography
            variant="subtitle1"
            fontSize={14}
            width={"80%"}
            sx={{
              position: "absolute",
              top: 0,
              left: "50%",
              transform: "translate(-50%, -50%)",
            }}
            fontWeight={"bold"}
          >
            別の参照画像を使用する
          </Typography>

          <Box
            sx={{
              border: `2px dashed ${LAYOUT_BUTTON_BG_COLOR}`,
              borderRadius: 2,
              padding: 3,
            }}
          >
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
                disabled={fixingParams.refImages.length >= 6}
              >
                画像アップロード ({fixingParams.refImages.length}/6)
                <HiddenFileInput
                  type="file"
                  multiple={true}
                  accept=".png"
                  onClick={(e: React.MouseEvent<HTMLInputElement>) => {
                    (e.target as HTMLInputElement).value = "";
                  }}
                  onChange={handleOnClickUploadRefImageBtn}
                />
              </Button>
            </Box>

            {fixingParams.refImages.length > 0 && (
              <Box mt={2}>
                <Typography variant="subtitle2" mb={1}>
                  参照画像:
                </Typography>
                <Grid container spacing={1}>
                  {fixingParams.refImages.map((image, index) => (
                    <Grid item xs={4} key={index}>
                      <Box position="relative">
                        <img
                          src={image.url}
                          alt={`参照画像${index + 1}`}
                          style={{
                            width: "100%",
                            height: "auto",
                            borderRadius: "4px",
                            border: "1px solid #ccc",
                          }}
                        />
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 4,
                            right: 4,
                            backgroundColor: "rgba(255, 255, 255, 0.8)",
                            "&:hover": {
                              backgroundColor: "rgba(255, 255, 255, 0.9)",
                            },
                          }}
                          onClick={() => handleRemoveRefImage(index)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel>モデル選択</InputLabel>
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
    </>
  );
};
export default FixingParamPanel;
