import { useAuth0 } from "@auth0/auth0-react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Loading from "../components/common/loading";
// biome-ignore lint/suspicious/noShadowRestrictedNames: <explanation>
import Error from "./error";
import Login from "./login";
import Main from "./main";

type Props = {
  children: JSX.Element;
};

const App = () => {
  const { isLoading, isAuthenticated } = useAuth0();

  const Authenticated = (props: Props) => {
    return isLoading ? <Loading /> : isAuthenticated ? props.children : <Navigate to="/login" />;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Authenticated>
              <Main />
            </Authenticated>
          }
        />
        <Route path="/error" element={<Error />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate replace to="/error" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
