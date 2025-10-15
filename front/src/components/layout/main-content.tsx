import { useAuth0 } from "@auth0/auth0-react";
import ArrowRightAltIcon from "@mui/icons-material/ArrowRightAlt";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Toolbar from "@mui/material/Toolbar";
import { styled } from "@mui/material/styles";
import React, { useRef } from "react";
import { useRecoilValue, useResetRecoilState, useSetRecoilState } from "recoil";
import { UiRequest } from "../../requests/ui-request";
import {
  canvasUiState,
  colorPaintingParamsState,
  currentOutputImageState,
  currentUserState,
  faceInpaintParamsState,
  generatingParamsState,
  leftSideMenuState,
  paintingParamsState,
  popupMessageState,
  rightSideMenuState,
  teamAvailableFuncIdsState,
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
import ChangeBackgroundAngleToolContent from "../change-background-angle/tool-content";
import CharaGeneratingToolContent from "../chara-generating/tool-content";
import CharaModelPredictionToolContent from "../chara-model-prediction/tool-content";
import CharaTrainingToolContent from "../chara-training/tool-content";
import ColorPaintingToolContent from "../color-painting/tool-content";
import CropToolContent from "../crop/tool-content";
import FaceExpressionToolContent from "../face-expression/tool-content";
import FaceInpaintToolContent from "../face-inpaint/tool-content";
import FinishBatchToolContent from "../finish-batch/tool-content";
import FixingToolContent from "../fixing/tool-content";
import GenerateBackgroundToolContent from "../generate-background/tool-content";
import GeneratingToolContent from "../generating/tool-content";
import ImageSearchToolContent from "../image-search/tool-content";
import LineRemoveToolContent from "../minor-adjust/tool-content";
import PaintingToolContent from "../painting/tool-content";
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
  finishSubTab: "all" | "upscale" | "transparent" | "placing";
}> = ({ setTab, tab, finishSubTab }) => {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [parentTab, setParentTab] = React.useState(ParentTab.main);
  const [openDialog, setOpenDialog] = React.useState(false);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const containerRef = useRef<HTMLDivElement>(null);
  const setCurrentOutputImage = useSetRecoilState(currentOutputImageState);
  const resetCanvasUIState = useResetRecoilState(canvasUiState);
  const setGeneratingParams = useSetRecoilState(generatingParamsState);
  const setFaceInpaintParams = useSetRecoilState(faceInpaintParamsState);
  const setColorPaintingParams = useSetRecoilState(colorPaintingParamsState);
  const setPaintingParams = useSetRecoilState(paintingParamsState);
  const userTeam = useRecoilValue(userTeamState);
  const teamAvailableFuncIds = useRecoilValue(teamAvailableFuncIdsState);
  const popupMessage = useRecoilValue(popupMessageState);
  const setPopupMessage = useSetRecoilState(popupMessageState);

  const currentUser = useRecoilValue(currentUserState);

  React.useEffect(() => {
    const fetchPopupStatus = async () => {
      try {
        const accessToken = await getAccessTokenSilently();
        const popupData = await UiRequest.fetchPopupStatus(accessToken);
        setPopupMessage(popupData);
      } catch (error) {
        console.error("Failed to fetch popup status:", error);
      }
    };

    if (isAuthenticated) {
      fetchPopupStatus();
    }
  }, [isAuthenticated, currentUser]);

  React.useEffect(() => {
    if (popupMessage && popupMessage.enable_display) {
      setOpenDialog(true);
    }
  }, [popupMessage]);

  const resetState = () => {
    setCurrentOutputImage(undefined);
    setFaceInpaintParams((prev) => ({
      ...prev,
    }));
    setGeneratingParams((prev) => ({
      ...prev,
    }));
    setColorPaintingParams((prev) => ({
      ...prev,
    }));
    setPaintingParams((prev) => ({
      ...prev,
    }));
    resetCanvasUIState();
  };

  const onChangeParentTab = (newValue: ParentTab): void => {
    resetState();
    if (newValue === ParentTab.main) {
      setTab(EditorMenu.crop);
    } else if (newValue === ParentTab.sub) {
      setTab(EditorMenu.fill);
    }
    setParentTab(newValue);
  };
  const onChangeTab = (newValue: EditorMenu): void => {
    resetState();
    setTab(newValue);
  };

  // サブ機能が利用可能かどうかを判定する関数
  const isSubFuncAvailable = (funcId: string): boolean => {
    // admin の場合は全て利用可能
    if (userTeam === "admin") {
      return true;
    }
    // available_func_ids に含まれているかチェック
    return teamAvailableFuncIds.includes(funcId);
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
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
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
          <Tab value={ParentTab.sub} label={ParentTabLabel.get(ParentTab.sub)} />
        </Tabs>

        {parentTab === ParentTab.main && (
          <Tabs
            variant="scrollable"
            scrollButtons="auto"
            value={tab}
            onChange={(_, newValue) => onChangeTab(newValue)}
            sx={{
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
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
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <ArrowRightAltIcon />
            </Box>
            <Tab value={EditorMenu.minorAdjust} label={EditorMenuLabel.get(EditorMenu.minorAdjust)} />
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <ArrowRightAltIcon />
            </Box>
            <Tab value={EditorMenu.generate} label={EditorMenuLabel.get(EditorMenu.generate)} />
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <ArrowRightAltIcon />
            </Box>
            <Tab value={EditorMenu.faceInpaint} label={EditorMenuLabel.get(EditorMenu.faceInpaint)} />
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <ArrowRightAltIcon />
            </Box>
            <Tab value={EditorMenu.finishBatch} label={EditorMenuLabel.get(EditorMenu.finishBatch)} />
          </Tabs>
        )}

        {parentTab === ParentTab.sub && (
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
            {isSubFuncAvailable("fixing") && (
              <Tab value={EditorMenu.fill} label={EditorMenuLabel.get(EditorMenu.fill)} />
            )}
            {isSubFuncAvailable("generate_background") && (
              <Tab value={EditorMenu.generateBackground} label={EditorMenuLabel.get(EditorMenu.generateBackground)} />
            )}
            {isSubFuncAvailable("change_background_angle") && (
              <Tab
                value={EditorMenu.changeBackgroundAngle}
                label={EditorMenuLabel.get(EditorMenu.changeBackgroundAngle)}
              />
            )}
            {isSubFuncAvailable("image_searcher") && (
              <Tab value={EditorMenu.imageSearch} label={EditorMenuLabel.get(EditorMenu.imageSearch)} />
            )}
            {isSubFuncAvailable("color_generating") && (
              <Tab value={EditorMenu.colorPainting} label={EditorMenuLabel.get(EditorMenu.colorPainting)} />
            )}
            {isSubFuncAvailable("painting") && (
              <Tab value={EditorMenu.painting} label={EditorMenuLabel.get(EditorMenu.painting)} />
            )}
            {isSubFuncAvailable("tagging") && (
              <Tab value={EditorMenu.tag} label={EditorMenuLabel.get(EditorMenu.tag)} />
            )}
            {isSubFuncAvailable("face_expression") && (
              <Tab
                value={EditorMenu.faceExpression}
                label={EditorMenuLabel.get(EditorMenu.faceExpression)}
              />
            )}
            {isSubFuncAvailable("pose_extraction") && (
              <Tab
                value={EditorMenu.poseExtraction}
                label={EditorMenuLabel.get(EditorMenu.poseExtraction)}
              />
            )}
            {isSubFuncAvailable("chara_generating") && (
              <Tab
                value={EditorMenu.charaGenerating}
                label={EditorMenuLabel.get(EditorMenu.charaGenerating)}
              />
            )}
            {isSubFuncAvailable("chara_estimation") && (
              <Tab
                value={EditorMenu.charaModelPrediction}
                label={EditorMenuLabel.get(EditorMenu.charaModelPrediction)}
              />
            )}
            {isSubFuncAvailable("lora_training") && (
              <Tab
                value={EditorMenu.charaTraining}
                label={EditorMenuLabel.get(EditorMenu.charaTraining)}
              />
            )}
          </Tabs>
        )}

        <Box p={2} minHeight={"80vh"} bgcolor={LAYOUT_MAIN_CONTENT_BG_COLOR} color={LAYOUT_MAIN_CONTENT_TEXT_COLOR}>
          {EditorMenu.crop === tab ? (
            <CropToolContent />
          ) : EditorMenu.minorAdjust === tab ? (
            <LineRemoveToolContent />
          ) : EditorMenu.tag === tab ? (
            <TaggingToolContent />
          ) : EditorMenu.imageSearch === tab ? (
            <ImageSearchToolContent />
          ) : EditorMenu.colorPainting === tab ? (
            <ColorPaintingToolContent />
          ) : EditorMenu.painting === tab ? (
            <PaintingToolContent />
          ) : EditorMenu.fill === tab ? (
            <FixingToolContent />
          ) : EditorMenu.generateBackground === tab ? (
            <GenerateBackgroundToolContent />
          ) : EditorMenu.changeBackgroundAngle === tab ? (
            <ChangeBackgroundAngleToolContent />
          ) : EditorMenu.generate === tab ? (
            <GeneratingToolContent />
          ) : EditorMenu.faceInpaint === tab ? (
            <FaceInpaintToolContent />
          ) : EditorMenu.finishBatch === tab ? (
            finishSubTab === "all" ? (
              <FinishBatchToolContent />
            ) : finishSubTab === "upscale" ? (
              <UpscaleToolContent />
            ) : finishSubTab === "transparent" ? (
              <TransparentToolContent />
            ) : finishSubTab === "placing" ? (
              <PlacingToolContent />
            ) : (
              <FinishBatchToolContent />
            )
          ) : EditorMenu.faceExpression === tab ? (
            <FaceExpressionToolContent />
          ) : EditorMenu.poseExtraction === tab ? (
            <PoseExtractionToolContent />
          ) : EditorMenu.charaGenerating === tab ? (
            <CharaGeneratingToolContent />
          ) : EditorMenu.charaModelPrediction === tab ? (
            <CharaModelPredictionToolContent />
          ) : EditorMenu.charaTraining === tab ? (
            <CharaTrainingToolContent />
          ) : (
            <></>
          )}
        </Box>
      </Box>

      <Dialog
        open={openDialog}
        onClose={(_, reason) => {
          if (reason === "escapeKeyDown" || reason === "backdropClick") {
            return;
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>お知らせ</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ whiteSpace: "pre-line" }}>{popupMessage?.message}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenDialog(false)}
            variant="contained"
            color="primary"
            disabled={popupMessage?.enable_lock}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </MainContentWrapper>
  );
};

export default MainContent;
