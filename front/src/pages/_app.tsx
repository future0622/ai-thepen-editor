import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import Loading from "../components/common/loading";
// biome-ignore lint/suspicious/noShadowRestrictedNames: <explanation>
import { ModelRequest } from "../requests/model-request";
import { availableLoraModelsState } from "../states/global-state";
import Error from "./error";
import Login from "./login";
import Main from "./main";

type Props = {
  children: JSX.Element;
};

const App = () => {
  const Authenticated = (props: Props) => {
    const { isLoading, isAuthenticated, getAccessTokenSilently, user } = useAuth0();
    const navigate = useNavigate();
    const setAvailableLoraModels = useSetRecoilState(availableLoraModelsState);

    useEffect(() => {
      const checkToken = async () => {
        try {
          await getAccessTokenSilently();
        } catch (error) {
          console.log(error);
          navigate("/login");
        }
      };
      const getAndSetAvailableModels = async (email: string) => {
        try {
          const availableModels = await ModelRequest.getAvailableModels(email);
          console.log("Available Models:", availableModels);
          const availableLoraModels = availableModels.find((model) => model.model_type === "loras");
          // sort models by model_order, artist_order, title_order
          availableLoraModels?.model_params.sort((a, b) => {
            return (
              a.params.model_order - b.params.model_order ||
              a.params.artist_order - b.params.artist_order ||
              a.params.title_order - b.params.title_order
            );
          });
          setAvailableLoraModels(availableLoraModels?.model_params || []);
        } catch (error) {
          console.error("Error fetching available models:", error);
          navigate("/error");
        }
      };
      // isAuthenticated が true であればトークンをチェック
      if (isAuthenticated && user?.email) {
        checkToken();
        getAndSetAvailableModels(user.email);
      }
    }, [getAccessTokenSilently, isAuthenticated, navigate, setAvailableLoraModels]);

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
