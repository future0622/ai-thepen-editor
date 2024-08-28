import { Box, Drawer, List, ListItem } from "@mui/material";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import { useState, type FC } from "react";
import { useRecoilValue } from "recoil";
import { rightSideMenuState } from "../../states/global-state";
import { DRAWER_WIDTH } from "../../types/const";

const RightSidebar: FC = () => {
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);

  const [sliderValue, setSliderValue] = useState<number>(30);

  const handleChange = (_: Event, newValue: number | number[]) => {
    setSliderValue(newValue as number);
  };
  return (
    <Drawer
      id="right-drawer"
      key={"right"}
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: DRAWER_WIDTH,
        },
      }}
      variant="persistent"
      anchor="right"
      open={isOpenRightSideMenu}
    >
      <Toolbar variant="dense" />
      <Toolbar variant="dense">作業履歴</Toolbar>
      <List>
        {["切抜き", "タグ付け", "ラフ修正", "背景透明化"].map((text, index) => (
          <ListItem key={text} disablePadding>
            <Box px={2} py={1} width={"100%"}>
              <Typography>{text}</Typography>
              <Typography
                component={"div"}
                textAlign={"right"}
                variant={"caption"}
              >{`2024/08/27 07:12`}</Typography>
            </Box>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default RightSidebar;
