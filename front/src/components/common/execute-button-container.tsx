import Box from "@mui/material/Box";
import type { FC, ReactNode } from "react";

type Props = {
  children: ReactNode;
};

const ExecuteButtonContainer: FC<Props> = ({ children }) => {
  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1000,
      }}
    >
      {children}
    </Box>
  );
};

export default ExecuteButtonContainer;
