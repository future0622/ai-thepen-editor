import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Loading from "../components/common/loading";
// biome-ignore lint/suspicious/noShadowRestrictedNames: <explanation>
import Error from "./error";
import Login from "./login";
import Main from "./main";

type Props = {
  children: JSX.Element;
};

const App = () => {
  const Authenticated = (props: Props) => {
    const { isLoading, isAuthenticated, getAccessTokenSilently } = useAuth0();
    const navigate = useNavigate();

    useEffect(() => {
      const checkToken = async () => {
        try {
          await getAccessTokenSilently();
        } catch (error) {
          console.log(error);
          navigate("/login");
        }
      };
      // isAuthenticated が true であればトークンをチェック
      if (isAuthenticated) {
        checkToken();
      }
    }, [getAccessTokenSilently, isAuthenticated, navigate]);

    if (isLoading) return <Loading />;

    return isAuthenticated ? props.children : <Navigate to="/login" />;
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
