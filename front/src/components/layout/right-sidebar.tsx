import { Box, Button, Drawer, Grid, List, ListItem } from "@mui/material";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import type { FC } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { currentImageState, operationHistoriesState, rightSideMenuState } from "../../states/global-state";
import { EditorMenuLabel, RIGHT_SIDEBAR_WIDTH } from "../../types/const";
import type { OperationHistoryVO } from "../../types/vos/operation-history-vo";

const RightSidebar: FC = () => {
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const [operationHistories, setOperationHistories] = useRecoilState(operationHistoriesState);
  const setCurrentImage = useSetRecoilState(currentImageState);

  const handleSelectHistory = async (selectedHistory: OperationHistoryVO) => {
    setOperationHistories((prev) =>
      prev.map((history) =>
        history.id === selectedHistory.id ? { ...history, isSelecting: true } : { ...history, isSelecting: false },
      ),
    );
    const blob = await fetch(selectedHistory.contentUrl).then((r) => r.blob());
    const file = new File([blob], selectedHistory.contentName, { type: blob.type });
    setCurrentImage({ file, url: selectedHistory.contentUrl });
  };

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
      <Typography fontSize={18} my={4} width={"100%"} textAlign={"center"}>
        作業履歴
      </Typography>
      <List>
        {operationHistories.map((history, idx) => (
          <ListItem
            onClick={() => handleSelectHistory(history)}
            key={`${history.operation}-${idx}`}
            disablePadding
            sx={{ cursor: "pointer" }}
          >
            <Box px={2} py={1} width={"100%"}>
              <Typography>
                {history.contentName}　（{EditorMenuLabel.get(history.operation)}）
              </Typography>
              {/* サイズを調整したイメージ表示 */}
              <img
                width={240}
                style={{ border: history.isSelecting ? "4px solid lightgray" : "1px solid lightgray" }}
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
                  <Typography component={"div"} textAlign={"right"} variant={"caption"}>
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
