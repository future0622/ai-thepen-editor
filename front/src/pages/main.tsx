import { useAuth0 } from "@auth0/auth0-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import { useEffect } from "react";
import { useRecoilValue } from "recoil";
import DefaultLayout from "../components/layout/default-layout";
import { ItemRequest } from "../requests/item-request";
import { accessTokenState, currentUserState } from "../states/global-state";
import { MAX_FETCH_LIMIT } from "../types/const";

const Main = () => {
  const { isAuthenticated } = useAuth0();
  const accessToken = useRecoilValue(accessTokenState);
  const currentUser = useRecoilValue(currentUserState);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, currentUser]);

  const onClickAuthTest = async (): Promise<void> => {
    const result = await ItemRequest.get(accessToken, {
      offset: 0,
      limit: MAX_FETCH_LIMIT,
    });
    console.log(result);
  };

  return (
    <DefaultLayout>
      <Box p={2}>
        <Typography variant="h6" component="div">
          Main
        </Typography>
        <Typography variant="h6" component="div">
          {currentUser?.nickname}
        </Typography>
        <Button variant="contained" color="primary" onClick={() => onClickAuthTest()}>
          Authテスト
        </Button>
      </Box>
      <Divider />
    </DefaultLayout>
  );
};
export default Main;
