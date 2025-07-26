import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import { FC } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { currentInputImageState, upscaleParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, UpscaleScaleOptions } from "../../types/const";

type Props = {
  finishSubTab: "all" | "upscale" | "transparent" | "placing";
  setFinishSubTab?: (value: "all" | "upscale" | "transparent" | "placing") => void;
};

const FinishBatchParamPanel: FC<Props> = ({ finishSubTab = "all", setFinishSubTab }) => {
  const currentInputImage = useRecoilValue(currentInputImageState);

  const getSubTabDescription = (tab: string) => {
    switch (tab) {
      case "all":
        return "拡大、背景透明化、ネームへの再配置を一括で実行します";
      case "upscale":
        return "オートペン入れしたコマを、拡大します";
      case "transparent":
        return "拡大したコマの白い背景を透明な背景に変換します";
      case "placing":
        return "背景透明化したコマを、最初に切り抜いた位置に戻します";
      default:
        return "";
    }
  };

  const handleCheckboxChange = (value: "upscale" | "transparent" | "placing") => {
    if (!setFinishSubTab) return;
    // 同じ値をクリックした場合は"all"に戻す
    if (value === finishSubTab) {
      setFinishSubTab("all");
    } else {
      setFinishSubTab(value);
    }
  };

  const [upscaleParams, setUpscaleParams] = useRecoilState(upscaleParamsState);

  const handleScaleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const scale = Number.parseInt(event.target.value as "2" | "4" | "8") as UpscaleScaleOptions;
    setUpscaleParams({ ...upscaleParams, scale: scale });
  };

  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.finishBatch)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        オートペン入れしたコマを、CLIPSTUDIOフォーマットに仕上げます
      </Typography>

      <Box mt={2} mb={2}>
        <Stack spacing={1}>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={finishSubTab === "upscale"}
                onChange={() => handleCheckboxChange("upscale")}
                sx={{
                  color: "#888888",
                  "&.Mui-checked": {
                    color: "#ffffff",
                  },
                }}
              />
            }
            label="拡大"
            sx={{
              "& .MuiFormControlLabel-label": {
                color: "#cccccc",
                fontSize: "0.875rem",
              },
            }}
          />
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={finishSubTab === "transparent"}
                onChange={() => handleCheckboxChange("transparent")}
                sx={{
                  color: "#888888",
                  "&.Mui-checked": {
                    color: "#ffffff",
                  },
                }}
              />
            }
            label="背景透明化"
            sx={{
              "& .MuiFormControlLabel-label": {
                color: "#cccccc",
                fontSize: "0.875rem",
              },
            }}
          />
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={finishSubTab === "placing"}
                onChange={() => handleCheckboxChange("placing")}
                disabled={!currentInputImage?.croppedArea}
                sx={{
                  color: "#888888",
                  "&.Mui-checked": {
                    color: "#ffffff",
                  },
                }}
              />
            }
            label="ネームへの再配置"
            disabled={!currentInputImage?.croppedArea}
            sx={{
              "& .MuiFormControlLabel-label": {
                color: "#cccccc",
                fontSize: "0.875rem",
              },
            }}
          />
        </Stack>
      </Box>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        {getSubTabDescription(finishSubTab)}
      </Typography>

      {finishSubTab === "upscale" && (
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
                <FormControlLabel value="2" control={<Radio />} label="2x" />
                <FormControlLabel value="4" control={<Radio />} label="4x" />
                <FormControlLabel value="8" control={<Radio />} label="8x" />
              </RadioGroup>
            </FormControl>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default FinishBatchParamPanel;
