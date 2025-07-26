import { useAuth0 } from "@auth0/auth0-react";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import * as React from "react";
import { useRecoilValue } from "recoil";
import DefaultHeader from "../components/layout/default-header";
import DefaultLayout from "../components/layout/default-layout";
import LeftSidebar from "../components/layout/left-sidebar";
import MainContent from "../components/layout/main-content";
import RightSidebar from "../components/layout/right-sidebar";
import { currentUserState } from "../states/global-state";
import { EditorMenu } from "../types/const";

const MainPage = () => {
  const { isAuthenticated } = useAuth0();
  const currentUser = useRecoilValue(currentUserState);
  const [tab, setTab] = React.useState(EditorMenu.crop);
  const [finishSubTab, setFinishSubTab] = React.useState<"all" | "upscale" | "transparent" | "placing">("all");

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  React.useEffect(() => {}, [isAuthenticated, currentUser]);

  return (
    <DefaultLayout>
      <Box sx={{ display: "flex" }}>
        <CssBaseline />
        <DefaultHeader />
        {/* LEFT SIDE MENU */}
        <LeftSidebar type={tab} finishSubTab={finishSubTab} setFinishSubTab={setFinishSubTab} />
        {/* MAIN  */}
        <MainContent tab={tab} setTab={setTab} finishSubTab={finishSubTab} setFinishSubTab={setFinishSubTab} />
        {/* RIGHT SIDE MENU */}
        <RightSidebar />
      </Box>
    </DefaultLayout>
  );
};
export default MainPage;
