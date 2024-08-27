import { Box, Button, Drawer, Grid, List, ListItem } from "@mui/material";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import { type FC } from "react";
import { useRecoilValue } from "recoil";
import {
  operationHistoriesState,
  rightSideMenuState,
} from "../../states/global-state";
import { EditorMenuLabel, RIGHT_SIDEBAR_WIDTH } from "../../types/const";

const RightSidebar: FC = () => {
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const operationHistories = useRecoilValue(operationHistoriesState);

  return (
    <Drawer
      id="right-drawer"
      key={"right"}
      sx={{
        width: RIGHT_SIDEBAR_WIDTH,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: RIGHT_SIDEBAR_WIDTH,
        },
      }}
      variant="persistent"
      anchor="right"
      open={isOpenRightSideMenu}
    >
      <Toolbar variant="dense" />
      <Toolbar variant="dense">作業履歴</Toolbar>
      <List>
        {operationHistories.map((history, idx) => (
          <ListItem key={`${history.operation}-${idx}`} disablePadding>
            <Box px={2} py={1} width={"100%"}>
              <Typography>{EditorMenuLabel.get(history.operation)}</Typography>
              {/* サイズを調整したイメージ表示 */}
              <img
                width={240}
                style={{ border: "1px solid lightgray" }}
                src={history.contentUrl}
                alt={history.operation}
              />
              {/* ダウンロードボタン追加 */}
              <Grid container>
                <Grid item>
                  <Button color="primary" variant="text">
                    ダウンロード
                  </Button>
                </Grid>
                <Grid item flexGrow={1} />
                <Grid item>
                  <Typography
                    component={"div"}
                    textAlign={"right"}
                    variant={"caption"}
                  >
                    {history.createdAt}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default RightSidebar;
