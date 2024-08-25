import { useAuth0 } from "@auth0/auth0-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { useEffect, useState } from "react";
import { useRecoilValue } from "recoil";
import DefaultLayout from "../components/layout/default-layout";
import { ItemRequest } from "../requests/item-request";
import { accessTokenState, currentUserState } from "../states/global-state";
import { EditorMenu, MAIN_HEIGHT, MAX_FETCH_LIMIT } from "../types/const";

const Main = () => {
  const { isAuthenticated } = useAuth0();
  const accessToken = useRecoilValue(accessTokenState);
  const currentUser = useRecoilValue(currentUserState);
  const [tab, setTab] = useState(EditorMenu.crop);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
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
      <Box display="flex" justifyContent="center" width="100%" height={MAIN_HEIGHT}>
        {/* LEFT SIDE MENU */}
        <Box width={400} p={2} sx={{ backgroundColor: "#DEDEDE" }}>
          <Box>LEFT SIDE MENU</Box>
          <Button onClick={onClickAuthTest} color="primary">
            Auth Test
          </Button>
        </Box>

        {/* MAIN SIDE MENU */}
        <Box width="100%">
          <Tabs value={tab} onChange={(_, newValue) => onChangeTab(newValue)} aria-label="basic tabs example">
            <Tab value={EditorMenu.crop} label="切り抜き" />
            <Tab value={EditorMenu.tag} label="タグ付け" />
            <Tab value={EditorMenu.fill} label="ラフ修正" />
            <Tab value={EditorMenu.generate} label="ペン入れ" />
            <Tab value={EditorMenu.upscale} label="拡大" />
            <Tab value={EditorMenu.transparent} label="背景透明化" />
          </Tabs>
          {EditorMenu.crop === tab ? (
            <Box p={2}>CROP</Box>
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

        {/* RIGHT SIDE MENU */}
        {/* <Box width={400}>TBD</Box> */}
      </Box>
      <Divider />
    </DefaultLayout>
  );
};
export default Main;
