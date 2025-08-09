import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type React from "react";
import { useEffect } from "react";

const LinerProgressBar: React.FC<{
  progressMilSec: number;
  maxProgress: number;
  currentProgress: number;
  setProgress: (nextProgress: number) => void;
  cancelProcess: () => void;
}> = ({ currentProgress, maxProgress, progressMilSec, setProgress, cancelProcess }) => {
  useEffect(() => {
    const timer = setInterval(() => {
      if (currentProgress < maxProgress) {
        setProgress(currentProgress + 1);
      }
    }, progressMilSec);
    return () => {
      clearInterval(timer);
    };
  }, [currentProgress, maxProgress, progressMilSec, setProgress]);

  const handleClickCancel = () => {
    cancelProcess();
  };

  return (
    <Box display="flex" alignItems="center" mt={1} bgcolor={"#f5f5f5"} borderRadius={4} p={1}>
      <Box width="200px" mr={1}>
        <LinearProgress
          variant="determinate"
          value={currentProgress}
          sx={{
            height: 8,
            borderRadius: 4,
            backgroundColor: "rgba(0, 0, 0, 0.1)",
            "& .MuiLinearProgress-bar": {
              borderRadius: 4,
              backgroundColor: "#575859ff",
            },
          }}
        />
      </Box>
      <Box minWidth={32}>
        <Typography variant="body2" color="black" fontWeight="medium">{`${currentProgress}%`}</Typography>
      </Box>
      <Box minWidth={32}>
        <Tooltip title="実行中の処理をキャンセルします">
          <IconButton
            aria-label="delete"
            size="small"
            onClick={handleClickCancel}
            sx={{
              backgroundColor: "#ff4444",
              color: "white",
              "&:hover": {
                backgroundColor: "#cc3333",
              },
            }}
          >
            <CloseOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default LinerProgressBar;
