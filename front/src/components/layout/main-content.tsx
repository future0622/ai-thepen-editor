import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Toolbar from "@mui/material/Toolbar";
import { styled } from "@mui/material/styles";
import React, { useRef } from "react";
import { useRecoilValue, useResetRecoilState, useSetRecoilState } from "recoil";
import {
  canvasUiState,
  currentInputImageState,
  currentOutputImageState,
  leftSideMenuState,
  rightSideMenuState,
  userTeamState,
} from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_MAIN_CONTENT_BG_COLOR,
  LAYOUT_MAIN_CONTENT_TEXT_COLOR,
  LEFT_SIDEBAR_WIDTH,
  ParentTab,
  ParentTabLabel,
  RIGHT_SIDEBAR_WIDTH,
} from "../../types/const";
import CharaGeneratingToolContent from "../chara-generating/tool-content";
import CharaModelPredictionToolContent from "../chara-model-prediction/tool-content";
import CropToolContent from "../crop/tool-content";
import FaceExpressionToolContent from "../face-expression/tool-content";
import FaceInpaintToolContent from "../face-inpaint/tool-content";
import FixingToolContent from "../fixing/tool-content";
import GeneratingToolContent from "../generating/tool-content";
import LineRemoveToolContent from "../minor-adjust/tool-content";
import PlacingToolContent from "../placing/tool-content";
import PoseExtractionToolContent from "../pose-extraction/tool-content";
import TaggingToolContent from "../tagging/tool-content";
import TransparentToolContent from "../transparent/tool-content";
import UpscaleToolContent from "../upscale/tool-content";

const MainContentWrapper = styled("main", {
  shouldForwardProp: (prop) => prop !== "open",
})<{
  openleft: "true" | "false";
  openright: "true" | "false";
}>(({ theme, openleft, openright }) => ({
  flexGrow: 1,
  overflowY: "auto",
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  marginRight: -RIGHT_SIDEBAR_WIDTH,
  ...(openright === "true" && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginRight: 0,
  }),
  marginLeft: -LEFT_SIDEBAR_WIDTH,
  ...(openleft === "true" && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: 0,
  }),
  position: "relative",
}));

const MainContent: React.FC<{
  setTab: (newValue: EditorMenu) => void;
  tab: EditorMenu;
}> = ({ setTab, tab }) => {
  const [parentTab, setParentTab] = React.useState(ParentTab.main);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const containerRef = useRef<HTMLDivElement>(null);
  const setCurrentOutputImage = useSetRecoilState(currentOutputImageState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const resetCanvasUIState = useResetRecoilState(canvasUiState);
  const userTeam = useRecoilValue(userTeamState);

  const resetState = () => {
    setCurrentOutputImage(undefined);
    resetCanvasUIState();
  };

  const onChangeParentTab = (newValue: ParentTab): void => {
    resetState();
    if (newValue === ParentTab.main) {
      setTab(EditorMenu.crop);
    } else if (newValue === ParentTab.beta1) {
      setTab(EditorMenu.faceExpression);
    } else if (newValue === ParentTab.beta2) {
      setTab(EditorMenu.poseExtraction);
    } else if (newValue === ParentTab.beta3) {
      setTab(EditorMenu.charaModelPrediction);
    }

    setParentTab(newValue);
  };
  const onChangeTab = (newValue: EditorMenu): void => {
    resetState();
    setTab(newValue);
  };
  return (
    <MainContentWrapper
      openleft={isOpenLeftSideMenu.toString() as "true" | "false"}
      openright={isOpenRightSideMenu.toString() as "true" | "false"}
      ref={containerRef}
    >
      <Toolbar variant="dense" />
      <Box sx={{ overflowX: "auto", width: "100%" }}>
        <Tabs 
          value={parentTab} 
          onChange={(_, newValue) => onChangeParentTab(newValue)}
          sx={{
            backgroundColor: "#333333",
            "& .MuiTab-root": {
              color: "#cccccc",
              "&.Mui-selected": {
                color: "#ffffff",
              },
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "#ffffff",
            },
          }}
        >
          <Tab value={ParentTab.main} label={ParentTabLabel.get(ParentTab.main)} />
          {userTeam === "admin" && <Tab value={ParentTab.beta1} label={ParentTabLabel.get(ParentTab.beta1)} />}
          {userTeam === "admin" && <Tab value={ParentTab.beta2} label={ParentTabLabel.get(ParentTab.beta2)} />}
          {userTeam === "admin" && <Tab value={ParentTab.beta3} label={ParentTabLabel.get(ParentTab.beta3)} />}
        </Tabs>

        {parentTab === ParentTab.main && (
          <Tabs 
            variant="scrollable" 
            scrollButtons="auto" 
            value={tab} 
            onChange={(_, newValue) => onChangeTab(newValue)}
            sx={{
              backgroundColor: "#666666",
              "& .MuiTab-root": {
                color: "#cccccc",
                "&.Mui-selected": {
                  color: "#ffffff",
                },
              },
            }}
          >
            <Tab value={EditorMenu.crop} label={EditorMenuLabel.get(EditorMenu.crop)} />
            <Tab value={EditorMenu.minorAdjust} label={EditorMenuLabel.get(EditorMenu.minorAdjust)} />
            <Tab value={EditorMenu.tag} label={EditorMenuLabel.get(EditorMenu.tag)} />
            <Tab value={EditorMenu.fill} label={EditorMenuLabel.get(EditorMenu.fill)} />
            <Tab value={EditorMenu.generate} label={EditorMenuLabel.get(EditorMenu.generate)} />
            <Tab value={EditorMenu.faceInpaint} label={EditorMenuLabel.get(EditorMenu.faceInpaint)} />
            <Tab value={EditorMenu.upscale} label={EditorMenuLabel.get(EditorMenu.upscale)} />
            <Tab value={EditorMenu.transparent} label={EditorMenuLabel.get(EditorMenu.transparent)} />
            <Tab
              disabled={!currentInputImage?.croppedArea}
              value={EditorMenu.placing}
              label={EditorMenuLabel.get(EditorMenu.placing)}
            />
          </Tabs>
        )}

        {parentTab === ParentTab.beta1 && (
          <Tabs 
            value={tab} 
            onChange={(_, newValue) => onChangeTab(newValue)}
            sx={{
              backgroundColor: "#666666",
              "& .MuiTab-root": {
                color: "#cccccc",
                "&.Mui-selected": {
                  color: "#ffffff",
                },
              },
            }}
          >
            <Tab value={EditorMenu.faceExpression} label={EditorMenuLabel.get(EditorMenu.faceExpression)} />
          </Tabs>
        )}
        {parentTab === ParentTab.beta2 && (
          <Tabs 
            value={tab} 
            onChange={(_, newValue) => onChangeTab(newValue)}
            sx={{
              backgroundColor: "#666666",
              "& .MuiTab-root": {
                color: "#cccccc",
                "&.Mui-selected": {
                  color: "#ffffff",
                },
              },
            }}
          >
            <Tab value={EditorMenu.poseExtraction} label={EditorMenuLabel.get(EditorMenu.poseExtraction)} />
            <Tab value={EditorMenu.charaGenerating} label={EditorMenuLabel.get(EditorMenu.charaGenerating)} />
          </Tabs>
        )}
        {parentTab === ParentTab.beta3 && (
          <Tabs 
            value={tab} 
            onChange={(_, newValue) => onChangeTab(newValue)}
            sx={{
              backgroundColor: "#666666",
              "& .MuiTab-root": {
                color: "#cccccc",
                "&.Mui-selected": {
                  color: "#ffffff",
                },
              },
            }}
          >
            <Tab value={EditorMenu.charaModelPrediction} label={EditorMenuLabel.get(EditorMenu.charaModelPrediction)} />
          </Tabs>
        )}

        <Box p={2} minHeight={'80vh'} bgcolor={LAYOUT_MAIN_CONTENT_BG_COLOR} color={LAYOUT_MAIN_CONTENT_TEXT_COLOR}>
          {EditorMenu.crop === tab ? (
              <CropToolContent />
          ) : EditorMenu.minorAdjust === tab ? (
              <LineRemoveToolContent />
          ) : EditorMenu.tag === tab ? (
              <TaggingToolContent />
          ) : EditorMenu.fill === tab ? (
              <FixingToolContent />
          ) : EditorMenu.generate === tab ? (
              <GeneratingToolContent />
          ) : EditorMenu.faceInpaint === tab ? (
              <FaceInpaintToolContent />
          ) : EditorMenu.upscale === tab ? (
              <UpscaleToolContent />
          ) : EditorMenu.transparent === tab ? (
              <TransparentToolContent />
          ) : EditorMenu.placing === tab ? (
              <PlacingToolContent />
          ) : EditorMenu.faceExpression === tab ? (
              <FaceExpressionToolContent />
          ) : EditorMenu.poseExtraction === tab ? (
              <PoseExtractionToolContent />
          ) : EditorMenu.charaGenerating === tab ? (
              <CharaGeneratingToolContent />
          ) : EditorMenu.charaModelPrediction === tab ? (
              <CharaModelPredictionToolContent />
            ) : (
              <></>
            )}
        </Box>
      </Box>
    </MainContentWrapper>
  );
};

export default MainContent;
