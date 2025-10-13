import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { availableLoraModelsState, paintingParamsState, operationHistoriesState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_BUTTON_BG_COLOR,
  LAYOUT_HOVER_COLOR,
  convertAvailableModelsToLoRaModelGroups,
} from "../../types/const";
import type { AvailableModelVO } from "../../types/vos/available-models-vo";
import { HiddenFileInput } from "../common/base-image-upload-button";
import { LoRaSelectRadioList } from "../common/inputs/lora-select-radio-list";

const PaintingParamPanel = () => {
  const [paintingParams, setPaintingParams] = useRecoilState(paintingParamsState);
  const availableLoraModels = useRecoilValue(availableLoraModelsState);
  const loraModelGroups = convertAvailableModelsToLoRaModelGroups(availableLoraModels, {
    colorPalette: false,
    painting: true,
  });
  const setOperationHistories = useSetRecoilState(operationHistoriesState);

  const handleInputChange = (event: React.ChangeEvent | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    if (name === "loraModel") {
      const selectedModel = availableLoraModels.find((model: AvailableModelVO) => model.model_id === value);
      setPaintingParams((prev) => ({
        ...prev,
        loraModel: selectedModel || null,
      }));
    } else {
      setPaintingParams((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleImageUpload =
    (imageType: "lineartImage" | "colorImage") => async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.currentTarget.files;
      if (!files || files?.length === 0) return;

      const file = files[0];
      const previewUrl = URL.createObjectURL(file);
      setPaintingParams((prev) => ({
        ...prev,
        [imageType]: { file, url: previewUrl },
      }));
      setOperationHistories((prev) => [
        {
          id: (prev.length + 1).toString(),
          contentUrl: previewUrl,
          file: file,
          isSelecting: true,
          operation: EditorMenu.upload,
          croppedArea: null,
          originalSize: null,
          createdAt: new Date().toISOString(),
          config: null,
          filledImage: null,
        },
        ...prev.map((history) => ({ ...history, isSelecting: false })),
      ]);
    };

  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.painting)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        指定されたキャラクターの着彩を生成します
      </Typography>

      {/* 線画アップロード */}
      <Box mt={3}>
        <Button
          sx={{
            backgroundColor: LAYOUT_BUTTON_BG_COLOR,
            "&:hover": {
              backgroundColor: LAYOUT_HOVER_COLOR,
            },
            width: "100%",
          }}
          startIcon={<CloudUploadIcon />}
          component="label"
          variant="contained"
        >
          線画をアップロード
          <HiddenFileInput
            type="file"
            accept=".png"
            onClick={(e: React.MouseEvent<HTMLInputElement>) => {
              (e.target as HTMLInputElement).value = "";
            }}
            onChange={handleImageUpload("lineartImage")}
          />
        </Button>
        {paintingParams.lineartImage && (
          <Box mt={2}>
            <img
              src={paintingParams.lineartImage.url}
              alt="線画"
              style={{
                width: "100%",
                height: "auto",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            />
          </Box>
        )}
      </Box>

      {/* 下塗りアップロード */}
      <Box mt={2}>
        <Button
          sx={{
            backgroundColor: LAYOUT_BUTTON_BG_COLOR,
            "&:hover": {
              backgroundColor: LAYOUT_HOVER_COLOR,
            },
            width: "100%",
          }}
          startIcon={<CloudUploadIcon />}
          component="label"
          variant="contained"
        >
          下塗りをアップロード
          <HiddenFileInput
            type="file"
            accept=".png"
            onClick={(e: React.MouseEvent<HTMLInputElement>) => {
              (e.target as HTMLInputElement).value = "";
            }}
            onChange={handleImageUpload("colorImage")}
          />
        </Button>
        {paintingParams.colorImage && (
          <Box mt={2}>
            <img
              src={paintingParams.colorImage.url}
              alt="下塗り"
              style={{
                width: "100%",
                height: "auto",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            />
          </Box>
        )}
      </Box>

      <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
        <Grid item xs={12}>
          <Typography>キャラクターを選ぶ: {paintingParams.loraModel?.display_name || "未選択"}</Typography>
          {loraModelGroups.map((group) => (
            <Accordion sx={{ mt: 1 }} key={group.artist}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>{group.artist}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                {group.works.map((work) => (
                  <LoRaSelectRadioList
                    key={work.title}
                    title={work.title}
                    models={work.models}
                    selectedLoRaValue={paintingParams.loraModel}
                    handleInputChange={handleInputChange}
                  />
                ))}
              </AccordionDetails>
            </Accordion>
          ))}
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
              if (paintingParams.num < 1) {
                setPaintingParams((prev) => ({ ...prev, num: 1 }));
              } else if (paintingParams.num > 4) {
                setPaintingParams((prev) => ({ ...prev, num: 4 }));
              }
            }}
            value={paintingParams.num}
            variant="outlined"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default PaintingParamPanel;
