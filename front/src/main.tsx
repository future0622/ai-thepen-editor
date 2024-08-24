import { Auth0Provider } from "@auth0/auth0-react";
import ThemeProvider from "@mui/material/styles/ThemeProvider";
import React from "react";
import ReactDOM from "react-dom/client";
import { RecoilRoot } from "recoil";
import MuiTheme from "./config/mui-theme.tsx";
import "./index.css";
import App from "./pages/_app.tsx";

// biome-ignore lint/style/noNonNullAssertion: <explanation>
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={MuiTheme}>
      <Auth0Provider
        domain={import.meta.env.VITE_APP_AUTH0_DOMAIN}
        clientId={import.meta.env.VITE_APP_AUTH0_CLIENT_ID}
        authorizationParams={{
          redirect_uri: window.location.origin,
          audience: `https://${import.meta.env.VITE_APP_AUTH0_DOMAIN}/api/v2/`,
          scope: "read:current_user email profile",
        }}
        useRefreshTokens={true}
        cacheLocation="localstorage"
      >
        <RecoilRoot>
          <App />
        </RecoilRoot>
      </Auth0Provider>
    </ThemeProvider>
  </React.StrictMode>,
);
