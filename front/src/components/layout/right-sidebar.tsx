import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Grid from "@mui/material/Grid";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import JSZip from "jszip";

import { useAuth0 } from "@auth0/auth0-react";
import type { FC } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { StorageRequest } from "../../requests/storage-request";
import {
  accessTokenState,
  canvasUiState,
  currentInputImageState,
  currentOutputImageState,
  generatingParamsState,
  operationHistoriesState,
  rightSideMenuState,
  userTeamState,
} from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  LAYOUT_BG_COLOR,
  RIGHT_SIDEBAR_SELECTED_LINE_COLOR,
  RIGHT_SIDEBAR_WIDTH,
} from "../../types/const";
import type { OperationHistoryVO } from "../../types/vos/operation-history-vo";
import { DateUtil } from "../../utils/date-util";

const RightSidebar: FC = () => {
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const { user } = useAuth0();
  const userTeam = useRecoilValue(userTeamState);
  const accessToken = useRecoilValue(accessTokenState);
  const [operationHistories, setOperationHistories] = useRecoilState(operationHistoriesState);
  const setCurrentInputImage = useSetRecoilState(currentInputImageState);
  const setCurrentOutputImage = useSetRecoilState(currentOutputImageState);
  const setGeneratingParams = useSetRecoilState(generatingParamsState);
  const [, setCanvasState] = useRecoilState(canvasUiState);

  const handleSelectHistory = async (selectedHistory: OperationHistoryVO) => {
    setOperationHistories((prev) =>
      prev.map((history) =>
        history.id === selectedHistory.id ? { ...history, isSelecting: true } : { ...history, isSelecting: false },
      ),
    );
    setCurrentOutputImage(undefined);
    setCanvasState({
      stageScale: 1,
      isPanning: false,
      dragStartPosition: { x: 0, y: 0 },
      stagePosition: { x: 0, y: 0 },
      imagePosition: { x: 0, y: 0 },
      imageScale: 1,
      imageSize: { width: 0, height: 0 },
    });
    setCurrentInputImage({
      file: selectedHistory.file,
      url: selectedHistory.contentUrl,
      croppedArea: selectedHistory.croppedArea,
      originalSize: selectedHistory.originalSize,
    });

    // 切り抜き済みの場合は線の太さ自動調整モードチェック
    setGeneratingParams((prev) => ({ ...prev, placeInPanel: Boolean(selectedHistory.croppedArea) }));

    // 画像と設定ファイルをS3にアップロード
    if (!user || !user.email || !accessToken) return;
    const uploadFiles: File[] = [];
    const response = await fetch(selectedHistory.contentUrl);
    const imageBlob = await response.blob();
    const fileName = `${selectedHistory.operation}-${selectedHistory.file.name}`;
    const imageFile = new File([imageBlob], fileName, { type: imageBlob.type });
    uploadFiles.push(imageFile);

    if (selectedHistory.operation === EditorMenu.crop && selectedHistory.croppedArea) {
      const croppedAreaJson = {
        cropped_area: {
          left: selectedHistory.croppedArea[0],
          top: selectedHistory.croppedArea[1],
          right: selectedHistory.croppedArea[2],
          bottom: selectedHistory.croppedArea[3],
        },
      };
      const jsonString = JSON.stringify(croppedAreaJson, null, 2);
      const configFile = new File([jsonString], "config_cropping.json", { type: "application/json" });
      uploadFiles.push(configFile);
    } else if (selectedHistory.operation === EditorMenu.generate) {
      const config = selectedHistory.config;
      if (config) {
        const jsonString = JSON.stringify(config, null, 2);
        const configFile = new File([jsonString], "config_generating.json", { type: "application/json" });
        uploadFiles.push(configFile);
      }
    } else if (selectedHistory.operation === EditorMenu.faceInpaint) {
      const config = selectedHistory.config;
      if (config) {
        const jsonString = JSON.stringify(config, null, 2);
        const configFile = new File([jsonString], "config_inpainting.json", { type: "application/json" });
        uploadFiles.push(configFile);
      }
      if (selectedHistory.filledImage) {
        const response = await fetch(selectedHistory.filledImage);
        const imageBlob = await response.blob();
        const filledImageFile = new File([imageBlob], "filled_image.png", { type: imageBlob.type });
        uploadFiles.push(filledImageFile);
      }
    }

    await StorageRequest.uploadToS3(accessToken, user.email, uploadFiles, selectedHistory.operation);
  };

  const handleDownloadHistory = async (id: string) => {
    const history = operationHistories.find((history) => history.id === id);
    if (!history) return;
    const response = await fetch(history.contentUrl);
    const imageBlob = await response.blob();
    const fileName = `${history.operation}-${history.file.name}`;

    // For admin users, create zip with config files
    const zip = new JSZip();
    zip.file(fileName, imageBlob);

    if (history.operation === EditorMenu.crop && history.croppedArea) {
      const croppedAreaJson = {
        cropped_area: {
          left: history.croppedArea[0],
          top: history.croppedArea[1],
          right: history.croppedArea[2],
          bottom: history.croppedArea[3],
        },
      };
      const jsonString = JSON.stringify(croppedAreaJson, null, 2);
      zip.file("config_cropping.json", jsonString);
    } else if (history.operation === EditorMenu.generate) {
      const config = history.config;
      if (config) {
        const jsonString = JSON.stringify(config, null, 2);
        zip.file("config_generating.json", jsonString);
      }
    } else if (history.operation === EditorMenu.faceInpaint) {
      const config = history.config;
      if (config) {
        const jsonString = JSON.stringify(config, null, 2);
        zip.file("config_inpainting.json", jsonString);
      }
      if (history.filledImage) {
        const response = await fetch(history.filledImage);
        const imageBlob = await response.blob();
        zip.file("filled_image.png", imageBlob);
      }
    } else if (history.operation === EditorMenu.colorPainting) {
      const config = history.config;
      if (config) {
        const jsonString = JSON.stringify(config, null, 2);
        zip.file("config_color_painting.json", jsonString);
      }
      if (history.referencedColored) {
        const response = await fetch(history.referencedColored);
        const imageBlob = await response.blob();
        zip.file("reference_colored.png", imageBlob);
      }
      if (history.areasOnly) {
        const response = await fetch(history.areasOnly);
        const imageBlob = await response.blob();
        zip.file("areas_only.png", imageBlob);
      }
    } else if (history.operation === EditorMenu.painting) {
      const config = history.config;
      if (config) {
        const jsonString = JSON.stringify(config, null, 2);
        zip.file("config_generating.json", jsonString);
      }
    }
    // For non-admin users, download image directly
    if (userTeam !== "admin" && userTeam !== "cmam") {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(imageBlob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      return;
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(zipBlob);
    link.download = `${DateUtil.toDateTime(new Date().toISOString())}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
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
          backgroundColor: LAYOUT_BG_COLOR,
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
          <ListItem key={`${history.operation}-${idx}`} disablePadding sx={{ cursor: "pointer" }}>
            <Box px={2} mt={2}>
              <Box onClick={() => handleSelectHistory(history)}>
                <Typography>
                  {history.file.name} （{EditorMenuLabel.get(history.operation)}）
                </Typography>
                {/* サイズを調整したイメージ表示 */}
                <img
                  width={240}
                  style={{
                    border: history.isSelecting
                      ? `4px solid ${RIGHT_SIDEBAR_SELECTED_LINE_COLOR}`
                      : "1px solid lightgray",
                  }}
                  src={history.contentUrl}
                  alt={history.operation}
                />
                {/* ダウンロードボタン追加 */}
              </Box>
              <Grid container>
                <Grid item>
                  <Button sx={{ color: "white" }} variant="text" onClick={() => handleDownloadHistory(history.id)}>
                    ダウンロード
                  </Button>
                </Grid>
                <Grid item flexGrow={1} />
                <Grid item>
                  <Typography component={"div"} textAlign={"right"} variant={"caption"}>
                    {DateUtil.toDateTime(history.createdAt)}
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
