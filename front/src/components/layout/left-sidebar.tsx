import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import Toolbar from "@mui/material/Toolbar";
import type { FC } from "react";
import { useRecoilValue } from "recoil";
import { leftSideMenuState } from "../../states/global-state";
import { EditorMenu, LAYOUT_BG_COLOR, LEFT_SIDEBAR_WIDTH } from "../../types/const";
import CharaGeneratingParamPanel from "../chara-generating/param-panel";
import CharaModelPredictionParamPanel from "../chara-model-prediction/param-panel";
import CropParamPanel from "../crop/param-panel";
import FaceExpressionParamPanel from "../face-expression/param-panel";
import FaceInpaintParamPanel from "../face-inpaint/param-panel";
import BatchProcessParamPanel from "../finish-batch/param-panel";
import FixingParamPanel from "../fixing/param-panel";
import GeneratingParamPanel from "../generating/param-panel";
import LineRemoveParamPanel from "../minor-adjust/param-panel";
import PlacingParamPanel from "../placing/param-panel";
import PoseExtractionParamPanel from "../pose-extraction/param-panel";
import TaggingParamPanel from "../tagging/param-panel";
import TransparentParamPanel from "../transparent/param-panel";
import UpscaleParamPanel from "../upscale/param-panel";
type Props = {
  type: EditorMenu;
  finishSubTab: "all" | "upscale" | "transparent" | "placing";
};

const LeftSidebar: FC<Props> = ({ type, finishSubTab }) => {
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);

  return (
    <Drawer
      id="left-drawer"
      key={"left"}
      sx={{
        width: LEFT_SIDEBAR_WIDTH,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: LEFT_SIDEBAR_WIDTH,
          backgroundColor: LAYOUT_BG_COLOR,
        },
      }}
      variant="persistent"
      anchor="left"
      open={isOpenLeftSideMenu}
    >
      <Toolbar variant="dense" />
      <Box px={3} pb={4}>
        {EditorMenu.crop === type ? (
          <CropParamPanel />
        ) : EditorMenu.minorAdjust === type ? (
          <LineRemoveParamPanel />
        ) : EditorMenu.tag === type ? (
          <TaggingParamPanel />
        ) : EditorMenu.fill === type ? (
          <FixingParamPanel />
        ) : EditorMenu.generate === type ? (
          <GeneratingParamPanel />
        ) : EditorMenu.faceInpaint === type ? (
          <FaceInpaintParamPanel />
        ) : EditorMenu.upscale === type ? (
          <UpscaleParamPanel />
        ) : EditorMenu.transparent === type ? (
          <TransparentParamPanel />
        ) : EditorMenu.placing === type ? (
          <PlacingParamPanel />
        ) : EditorMenu.finishBatch === type ? (
          <>
            {finishSubTab === "all" && <BatchProcessParamPanel />}
            {finishSubTab === "upscale" && <UpscaleParamPanel />}
            {finishSubTab === "transparent" && <TransparentParamPanel />}
            {finishSubTab === "placing" && <PlacingParamPanel />}
          </>
        ) : EditorMenu.faceExpression === type ? (
          <FaceExpressionParamPanel />
        ) : EditorMenu.poseExtraction === type ? (
          <PoseExtractionParamPanel />
        ) : EditorMenu.charaGenerating === type ? (
          <CharaGeneratingParamPanel />
        ) : EditorMenu.charaModelPrediction === type ? (
          <CharaModelPredictionParamPanel />
        ) : (
          <></>
        )}
      </Box>
    </Drawer>
  );
};

export default LeftSidebar;
