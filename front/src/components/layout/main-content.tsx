import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Toolbar from "@mui/material/Toolbar";
import { styled } from "@mui/material/styles";
import type React from "react";
import { useEffect, useRef } from "react";
import { useRecoilValue, useResetRecoilState, useSetRecoilState } from "recoil";
import {
  currentInputImageState,
  currentOutputImageState,
  faceInpaintParamsState,
  fixingParamsState,
  leftSideMenuState,
  mainContentWidthState,
  rightSideMenuState,
} from "../../states/global-state";
import { EditorMenu, EditorMenuLabel, LEFT_SIDEBAR_WIDTH, RIGHT_SIDEBAR_WIDTH } from "../../types/const";
import CropToolContent from "../crop/tool-content";
import FaceInpaintToolContent from "../face-inpaint/tool-content";
import FixingToolContent from "../fixing/tool-content";
import GeneratingToolContent from "../generating/tool-content";
import LineRemoveToolContent from "../minor-adjust/tool-content";
import PlacingToolContent from "../placing/tool-content";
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
  padding: theme.spacing(2),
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
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const containerRef = useRef<HTMLDivElement>(null);
  const setMainContentWidth = useSetRecoilState(mainContentWidthState);
  const setCurrentOutputImage = useSetRecoilState(currentOutputImageState);
  const currentInputImage = useRecoilValue(currentInputImageState);
  const resetFaceInpaintParams = useResetRecoilState(faceInpaintParamsState);
  const resetFixingParams = useResetRecoilState(fixingParamsState);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setMainContentWidth(containerRef.current.offsetWidth);
      }
    };
    // 初期の幅を取得
    updateWidth();
    // ウィンドウのリサイズ時に幅を更新
    window.addEventListener("resize", updateWidth);
    // クリーンアップ
    return () => {
      window.removeEventListener("resize", updateWidth);
    };
  }, [isOpenLeftSideMenu, isOpenRightSideMenu]);

  const onChangeTab = async (newValue: EditorMenu): Promise<void> => {
    setCurrentOutputImage(undefined);
    resetFaceInpaintParams();
    resetFixingParams();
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
          variant="scrollable"
          scrollButtons="auto"
          value={tab}
          onChange={(_, newValue) => onChangeTab(newValue)}
          aria-label="basic tabs example"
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
        {EditorMenu.crop === tab ? (
          <Box p={2}>
            <CropToolContent />
          </Box>
        ) : EditorMenu.minorAdjust === tab ? (
          <Box p={2}>
            <LineRemoveToolContent />
          </Box>
        ) : EditorMenu.tag === tab ? (
          <Box p={2}>
            <TaggingToolContent />
          </Box>
        ) : EditorMenu.fill === tab ? (
          <Box p={2}>
            <FixingToolContent />
          </Box>
        ) : EditorMenu.generate === tab ? (
          <Box p={2}>
            <GeneratingToolContent />
          </Box>
        ) : EditorMenu.faceInpaint === tab ? (
          <Box p={2}>
            <FaceInpaintToolContent />
          </Box>
        ) : EditorMenu.upscale === tab ? (
          <Box p={2}>
            <UpscaleToolContent />
          </Box>
        ) : EditorMenu.transparent === tab ? (
          <Box p={2}>
            <TransparentToolContent />
          </Box>
        ) : EditorMenu.placing === tab ? (
          <Box p={2}>
            <PlacingToolContent />
          </Box>
        ) : (
          <></>
        )}
      </Box>
    </MainContentWrapper>
  );
};

export default MainContent;
