import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";

export enum ProjectSidebarType {
  playground = "playground",
  task = "task",
  item = "item",
}

type Props = {
  type: ProjectSidebarType;
};

const ProjectSidebar: FC<Props> = ({ type }) => {
  const navigate = useNavigate();

  return (
    <Box minWidth="250px" height="100%">
      <List>
        <ListItem disablePadding onClick={() => navigate("/projects/playground")}>
          <ListItemButton selected={type === ProjectSidebarType.playground}>
            <ListItemIcon>
              <RocketLaunchOutlinedIcon />
            </ListItemIcon>
            <ListItemText primary="プレイグラウンド" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding onClick={() => navigate("/projects/tasks")}>
          <ListItemButton selected={type === ProjectSidebarType.task}>
            <ListItemIcon>
              <FolderOutlinedIcon />
            </ListItemIcon>
            <ListItemText primary="ファイルマネジメント" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding onClick={() => navigate("/projects/items")}>
          <ListItemButton selected={type === ProjectSidebarType.item}>
            <ListItemIcon>
              <SettingsOutlinedIcon />
            </ListItemIcon>
            <ListItemText primary="項目設定" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );
};

export default ProjectSidebar;
