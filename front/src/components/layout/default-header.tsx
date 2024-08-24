import { useAuth0 } from "@auth0/auth0-react";
import { Typography } from "@mui/material";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import { useNavigate } from "react-router-dom";

const DefaultHeader = () => {
  const navigate = useNavigate();
  const { logout } = useAuth0();

  const handleLogout = async (): Promise<void> => {
    await logout();
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="primary">
        <Toolbar variant="dense">
          {/* <Box
            onClick={() => navigate("/")}
            component="img"
            sx={{
              height: 28,
              ":hover": {
                cursor: "pointer",
              },
            }}
            alt="Logo"
            src="/logo-white.png"
            mr={2}
          /> */}
          <Typography
            onClick={() => navigate("/")}
            sx={{
              ":hover": {
                cursor: "pointer",
              },
            }}
            variant="h6"
            component="div"
          >
            PEN Editor
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Button variant="text" color="inherit" onClick={() => handleLogout()}>
            ログアウト
          </Button>
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default DefaultHeader;
