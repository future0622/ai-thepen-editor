import Box from "@mui/material/Box";
import type { FC, ReactNode } from "react";

type Props = {
  children: ReactNode;
  executeButton: ReactNode;
};

const ExecuteButtonContainer: FC<Props> = ({ children, executeButton }) => {
  return (
    <Box position="relative">
      {children}
      <Box position="absolute" top={0} right={0}>
        {executeButton}
      </Box>
    </Box>
  );
};

export default ExecuteButtonContainer;
