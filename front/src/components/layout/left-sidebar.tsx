import ZoomInOutlinedIcon from "@mui/icons-material/ZoomInOutlined";
import ZoomOutOutlinedIcon from "@mui/icons-material/ZoomOutOutlined";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import FormControlLabel from "@mui/material/FormControlLabel";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Toolbar from "@mui/material/Toolbar";
import { type FC, useState } from "react";
import { useRecoilValue } from "recoil";
import { leftSideMenuState } from "../../states/global-state";
import { EditorMenu, LEFT_SIDEBAR_WIDTH } from "../../types/const";
import CropParamPanel from "../crop/param-panel";
import FixingParamPanel from "../fixing/param-panel";
import GeneratingParamPanel from "../generating/param-panel";
import TaggingParamPanel from "../tagging/param-panel";
import TransparentParamPanel from "../transparent/param-panel";
import UpscaleParamPanel from "../upscale/param-panel";
type Props = {
  type: EditorMenu;
};

const LeftSidebar: FC<Props> = ({ type }) => {
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);

  const [sliderValue, setSliderValue] = useState<number>(30);

  const handleChange = (_: Event, newValue: number | number[]) => {
    setSliderValue(newValue as number);
  };
  return (
    <Drawer
      id="left-drawer"
      key={"left"}
      sx={{
        width: LEFT_SIDEBAR_WIDTH,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: LEFT_SIDEBAR_WIDTH,
        },
      }}
      variant="persistent"
      anchor="left"
      open={isOpenLeftSideMenu}
    >
      <Toolbar variant="dense" />
      <Box px={3} pb={4}>
        {EditorMenu.crop === type ? (
          <CropParamPanel />
        ) : EditorMenu.tag === type ? (
          <TaggingParamPanel />
        ) : EditorMenu.fill === type ? (
          <FixingParamPanel />
        ) : EditorMenu.generate === type ? (
          <GeneratingParamPanel />
        ) : EditorMenu.upscale === type ? (
          <UpscaleParamPanel />
        ) : EditorMenu.transparent === type ? (
          <TransparentParamPanel />
        ) : (
          <>
            <FormControlLabel control={<Switch defaultChecked />} label="何かのスイッチ" />
            <Stack spacing={1} direction="row" sx={{ my: 1 }} alignItems="center">
              <ZoomOutOutlinedIcon />
              <Slider aria-label="Volume" value={sliderValue} onChange={handleChange} />
              <ZoomInOutlinedIcon />
            </Stack>
          </>
        )}
      </Box>
    </Drawer>
  );
};

export default LeftSidebar;
