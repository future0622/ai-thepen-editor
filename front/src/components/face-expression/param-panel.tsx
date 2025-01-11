import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import type { SelectChangeEvent } from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";

import { TextField } from "@mui/material";
import { useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { faceExpressionParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  FaceExpressionTab,
  FaceExpressionTabLabel,
  type LoRaModelOptions,
} from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const FaceExpressionParamPanel = () => {
  const [faceExpressionParams, setFaceExpressionParams] = useRecoilState(faceExpressionParamsState);
  const [tab, setTab] = useState(FaceExpressionTab.head);

  const onChangeTab = (newValue: FaceExpressionTab): void => {
    setTab(newValue);
  };

  const handleInputChange = (event: React.ChangeEvent | SelectChangeEvent<LoRaModelOptions> | Event) => {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const name = target.name;
    const [key, subKey] = name.split(".");
    setFaceExpressionParams((prev) => {
      return {
        ...prev,
        [key]: {
          ...prev[key as keyof typeof faceExpressionParams],
          [subKey]: value,
        },
      };
    });
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.faceExpression)}ツール
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
      <Box mt={2}>
        <Tabs variant="scrollable" scrollButtons="auto" value={tab} onChange={(_, newValue) => onChangeTab(newValue)}>
          <Tab value={FaceExpressionTab.head} label={FaceExpressionTabLabel.get(FaceExpressionTab.head)} />
          <Tab value={FaceExpressionTab.eyes} label={FaceExpressionTabLabel.get(FaceExpressionTab.eyes)} />
          <Tab value={FaceExpressionTab.mouth} label={FaceExpressionTabLabel.get(FaceExpressionTab.mouth)} />
          <Tab value={FaceExpressionTab.settings} label={FaceExpressionTabLabel.get(FaceExpressionTab.settings)} />
        </Tabs>
        {tab === FaceExpressionTab.head && (
          <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>回転上下 {faceExpressionParams.head.rotatePitch}</Typography>
              <Slider
                name={"head.rotatePitch"}
                onChange={handleInputChange}
                min={-20}
                max={20}
                step={0.1}
                value={faceExpressionParams.head.rotatePitch}
              />
            </Grid>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>回転 - 左右(首振り) {faceExpressionParams.head.rotateYaw}</Typography>
              <Slider
                name={"head.rotateYaw"}
                onChange={handleInputChange}
                min={-20}
                max={20}
                step={0.1}
                value={faceExpressionParams.head.rotateYaw}
              />
            </Grid>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>回転 - 左右(傾き) {faceExpressionParams.head.rotateRoll}</Typography>
              <Slider
                name={"head.rotateRoll"}
                onChange={handleInputChange}
                min={-20}
                max={20}
                step={0.1}
                value={faceExpressionParams.head.rotateRoll}
              />
            </Grid>
          </Grid>
        )}
        {tab === FaceExpressionTab.eyes && (
          <Grid container rowSpacing={2} columnSpacing={1} mt={2} fontSize={10}>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>眉毛 - 上下 {faceExpressionParams.eyes.eyebrow}</Typography>
              <Slider
                name={"eyes.eyebrow"}
                onChange={handleInputChange}
                min={-10}
                max={15}
                step={0.1}
                value={faceExpressionParams.eyes.eyebrow}
              />
            </Grid>
            <Grid item xs={6} px={1} margin={"0 auto"}>
              <Typography>瞬き - 両目 {faceExpressionParams.eyes.blink}</Typography>
              <Slider
                name={"eyes.blink"}
                onChange={handleInputChange}
                min={-20}
                max={5}
                step={0.1}
                value={faceExpressionParams.eyes.blink}
              />
            </Grid>
            <Grid item xs={6} px={1} margin={"0 auto"}>
              <Typography>瞬き - 片目 {faceExpressionParams.eyes.wink}</Typography>
              <Slider
                name={"eyes.wink"}
                onChange={handleInputChange}
                min={0}
                max={25}
                step={0.1}
                value={faceExpressionParams.eyes.wink}
              />
            </Grid>
            <Grid item xs={6} px={1} margin={"0 auto"}>
              <Typography>眼球 - 左右 {faceExpressionParams.eyes.pupilX}</Typography>
              <Slider
                name={"eyes.pupilX"}
                onChange={handleInputChange}
                min={-15}
                max={15}
                step={0.1}
                value={faceExpressionParams.eyes.pupilX}
              />
            </Grid>
            <Grid item xs={6} px={1} margin={"0 auto"}>
              <Typography>眼球 - 上下 {faceExpressionParams.eyes.pupilY}</Typography>
              <Slider
                name={"eyes.pupilY"}
                onChange={handleInputChange}
                min={-15}
                max={15}
                step={0.1}
                value={faceExpressionParams.eyes.pupilY}
              />
            </Grid>
          </Grid>
        )}
        {tab === FaceExpressionTab.mouth && (
          <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
            <Grid item xs={6} px={1} margin={"0 auto"}>
              <Typography>あ {faceExpressionParams.mouth.aaa}</Typography>
              <Slider
                name={"mouth.aaa"}
                onChange={handleInputChange}
                min={-30}
                max={120}
                step={1}
                value={faceExpressionParams.mouth.aaa}
              />
            </Grid>
            <Grid item xs={6} px={1} margin={"0 auto"}>
              <Typography>い {faceExpressionParams.mouth.eee}</Typography>
              <Slider
                name={"mouth.eee"}
                onChange={handleInputChange}
                min={-25}
                max={15}
                step={0.1}
                value={faceExpressionParams.mouth.eee}
              />
            </Grid>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>う {faceExpressionParams.mouth.woo}</Typography>
              <Slider
                name={"mouth.woo"}
                onChange={handleInputChange}
                min={-20}
                max={15}
                step={0.1}
                value={faceExpressionParams.mouth.woo}
              />
            </Grid>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>笑顔 {faceExpressionParams.mouth.smile}</Typography>
              <Slider
                name={"mouth.smile"}
                onChange={handleInputChange}
                min={-0.3}
                max={1.3}
                step={0.1}
                value={faceExpressionParams.mouth.smile}
              />
            </Grid>
          </Grid>
        )}
        {tab === FaceExpressionTab.settings && (
          <Grid container rowSpacing={2} columnSpacing={1} mt={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                onChange={handleInputChange}
                name="settings.srcRatio"
                label="ソース比率"
                type="number"
                value={faceExpressionParams.settings.srcRatio}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>サンプル比率 {faceExpressionParams.settings.sampleRatio}</Typography>
              <Slider
                name={"settings.sampleRatio"}
                onChange={handleInputChange}
                min={-0.2}
                max={1.2}
                step={0.01}
                value={faceExpressionParams.settings.sampleRatio}
              />
            </Grid>
            <Grid item xs={12} px={1} margin={"0 auto"}>
              <Typography>切り抜き定数 {faceExpressionParams.settings.cropFactor}</Typography>
              <Slider
                name={"settings.cropFactor"}
                onChange={handleInputChange}
                min={1.5}
                max={2.5}
                step={0.01}
                value={faceExpressionParams.settings.cropFactor}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                onChange={handleInputChange}
                name="settings.outputQuality"
                label="出力クオリティ"
                type="number"
                InputProps={{ inputProps: { min: 0, max: 100 } }}
                value={faceExpressionParams.settings.outputQuality}
                variant="outlined"
              />
            </Grid>
          </Grid>
        )}
      </Box>
    </Fragment>
  );
};
export default FaceExpressionParamPanel;
