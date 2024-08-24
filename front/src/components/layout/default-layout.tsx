import { type User, useAuth0 } from "@auth0/auth0-react";
import { type FC, Fragment, useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { accessTokenState, currentUserState } from "../../states/global-state";
import Loading from "../common/loading";
import DefaultHeader from "./default-header";

type Props = {
  children: JSX.Element | JSX.Element[];
};

const DefaultLayout: FC<Props> = ({ children }) => {
  const { user, getAccessTokenSilently } = useAuth0();
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [accessToken, setAccessToken] = useRecoilState(accessTokenState);
  const [currentUser, setCurrentUser] = useRecoilState(currentUserState);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    const initialize = async (): Promise<void> => {
      const newAccessToken = await getAccessTokenSilently();
      setAccessToken(newAccessToken);
      setCurrentUser(user as User);
    };
    if (!isLoaded) {
      initialize();
      setIsLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return accessToken && currentUser ? (
    <Fragment>
      <DefaultHeader />
      {children}
    </Fragment>
  ) : (
    <Loading />
  );
};

export default DefaultLayout;
