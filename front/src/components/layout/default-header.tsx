import { useAuth0 } from "@auth0/auth0-react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ToolParameterIcon from "@mui/icons-material/HandymanOutlined";
import AppBar from "@mui/material/AppBar";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";
import { leftSideMenuState, rightSideMenuState } from "../../states/global-state";
import { getLayoutBgColor, LAYOUT_HOVER_COLOR, LAYOUT_SIDEBAR_CONTENT_BG_COLOR } from "../../types/const";
const DefaultHeader = () => {
  const { logout } = useAuth0();
  const navigate = useNavigate();
  const [isOpenLeftSideMenu, setIsOpenLeftSideMenu] = useRecoilState(leftSideMenuState);

  const [isOpenRightSideMenu, setIsOpenRightSideMenu] = useRecoilState(rightSideMenuState);

  const handleLogout = async (): Promise<void> => {
    await logout();
  };

  const toggleLeftSideMenu = (): void => {
    setIsOpenLeftSideMenu(!isOpenLeftSideMenu);
  };

  const toggleRightSideMenu = (): void => {
    setIsOpenRightSideMenu(!isOpenRightSideMenu);
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: getLayoutBgColor(),
      }}
    >
      <Toolbar variant="dense">
        <IconButton color="inherit" aria-label="open left drawer" edge="start" onClick={toggleLeftSideMenu}>
          {isOpenLeftSideMenu ? (
            <Stack direction={"row"}>
              <ToolParameterIcon />
              <ChevronLeftIcon />
            </Stack>
          ) : (
            <Stack direction={"row"}>
              <ToolParameterIcon />
              <ChevronRightIcon />
            </Stack>
          )}
        </IconButton>
        <Typography
          onClick={() => navigate("/")}
          sx={{
            width: "100%",
            ":hover": {
              cursor: "pointer",
            },
            textAlign: "center",
          }}
          variant="h6"
          component="div"
        >
          PEN editor
        </Typography>
        <Button
          sx={{
            width: 120,
            backgroundColor: LAYOUT_SIDEBAR_CONTENT_BG_COLOR,
            "&:hover": {
              backgroundColor: LAYOUT_HOVER_COLOR,
            },
          }}
          color="primary"
          onClick={handleLogout}
        >
          ログアウト
        </Button>
        <IconButton color="inherit" aria-label="open drawer" edge="end" onClick={toggleRightSideMenu}>
          {isOpenRightSideMenu ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};

export default DefaultHeader;
