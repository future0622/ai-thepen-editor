import { useAuth0 } from "@auth0/auth0-react";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Toolbar from "@mui/material/Toolbar";
import * as React from "react";
import { useRecoilValue } from "recoil";
import DefaultHeader from "../components/layout/default-header";
import DefaultLayout from "../components/layout/default-layout";
import LeftSidebar from "../components/layout/left-sidebar";
import MainContent from "../components/layout/main-content";
import RightSidebar from "../components/layout/right-sidebar";
import { ItemRequest } from "../requests/item-request";
import {
  accessTokenState,
  currentUserState,
  leftSideMenuState,
  rightSideMenuState,
} from "../states/global-state";
import { EditorMenu, EditorMenuLabel, MAX_FETCH_LIMIT } from "../types/const";

const MainPage = () => {
  const { isAuthenticated } = useAuth0();
  const accessToken = useRecoilValue(accessTokenState);
  const currentUser = useRecoilValue(currentUserState);
  const [tab, setTab] = React.useState(EditorMenu.crop);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, currentUser]);

  const onClickAuthTest = async (): Promise<void> => {
    const result = await ItemRequest.get(accessToken, {
      offset: 0,
      limit: MAX_FETCH_LIMIT,
    });
    console.log(result);
  };

  const onChangeTab = async (newValue: EditorMenu): Promise<void> => {
    setTab(newValue);
  };

  return (
    <DefaultLayout>
      <Box sx={{ display: "flex" }}>
        <CssBaseline />
        <DefaultHeader />
        {/* LEFT SIDE MENU */}
        <LeftSidebar type={tab} />
        {/* MAIN  */}
        <MainContent
          isOpenLeftSideMenu={isOpenLeftSideMenu}
          isOpenRightSideMenu={isOpenRightSideMenu}
        >
          <Toolbar variant="dense" />
          <Box width="100%">
            <Tabs
              value={tab}
              onChange={(_, newValue) => onChangeTab(newValue)}
              aria-label="basic tabs example"
            >
              <Tab
                value={EditorMenu.crop}
                label={EditorMenuLabel.get(EditorMenu.crop)}
              />
              <Tab
                value={EditorMenu.tag}
                label={EditorMenuLabel.get(EditorMenu.tag)}
              />
              <Tab
                value={EditorMenu.fill}
                label={EditorMenuLabel.get(EditorMenu.fill)}
              />
              <Tab
                value={EditorMenu.generate}
                label={EditorMenuLabel.get(EditorMenu.generate)}
              />
              <Tab
                value={EditorMenu.upscale}
                label={EditorMenuLabel.get(EditorMenu.upscale)}
              />
              <Tab
                value={EditorMenu.transparent}
                label={EditorMenuLabel.get(EditorMenu.transparent)}
              />
            </Tabs>
            {EditorMenu.crop === tab ? (
              <Box p={2}>
                <Box p={2}>CROP</Box>
              </Box>
            ) : EditorMenu.tag === tab ? (
              <Box p={2}>TAG</Box>
            ) : EditorMenu.fill === tab ? (
              <Box p={2}>FILL</Box>
            ) : EditorMenu.generate === tab ? (
              <Box p={2}>GENERATE</Box>
            ) : EditorMenu.upscale === tab ? (
              <Box p={2}>UPSCALE</Box>
            ) : EditorMenu.transparent === tab ? (
              <Box p={2}>TRANSPARENT</Box>
            ) : (
              <></>
            )}
          </Box>
        </MainContent>
        {/* RIGHT SIDE MENU */}
        <RightSidebar />
      </Box>
    </DefaultLayout>
  );
};
export default MainPage;
