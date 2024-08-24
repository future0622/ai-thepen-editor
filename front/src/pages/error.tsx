import { useAuth0 } from "@auth0/auth0-react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Link } from "react-router-dom";

// biome-ignore lint/suspicious/noShadowRestrictedNames: <explanation>
const Error = () => {
  const { isAuthenticated, loginWithRedirect, logout } = useAuth0();

  const handleLogout = async (): Promise<void> => {
    await logout();
  };
  const handleLogin = async (): Promise<void> => {
    await loginWithRedirect();
  };

  return (
    <>
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static" color="primary">
          <Toolbar variant="dense">
            <Box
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
            />
            <Box sx={{ flexGrow: 1 }} />
            {isAuthenticated ? (
              <Button variant="text" color="inherit" onClick={() => handleLogout()}>
                ログアウト
              </Button>
            ) : (
              <Button variant="text" color="inherit" onClick={() => handleLogin()}>
                ログイン
              </Button>
            )}
          </Toolbar>
        </AppBar>
      </Box>
      <Box p={2}>
        <Typography variant="h6" component="div">
          404 Not Found
        </Typography>
      </Box>
      <Divider />
      <Box p={2}>
        <Link to="/login">
          <Typography variant="body2" component="div">
            ログインページはこちらをクリックしてください。
          </Typography>
        </Link>
      </Box>
    </>
  );
};
export default Error;
