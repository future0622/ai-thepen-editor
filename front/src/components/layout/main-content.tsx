import { styled } from "@mui/material/styles";
import { DRAWER_WIDTH } from "../../types/const";

const MainContent = styled("main", {
  shouldForwardProp: (prop) => prop !== "open",
})<{
  isOpenLeftSideMenu: boolean;
  isOpenRightSideMenu: boolean;
}>(({ theme, isOpenLeftSideMenu, isOpenRightSideMenu }) => ({
  flexGrow: 1,
  overflowY: "auto",
  padding: theme.spacing(2),
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  marginRight: -DRAWER_WIDTH,
  ...(isOpenRightSideMenu && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginRight: 0,
  }),
  marginLeft: -DRAWER_WIDTH,
  ...(isOpenLeftSideMenu && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: 0,
  }),
  position: "relative",
}));

export default MainContent;
