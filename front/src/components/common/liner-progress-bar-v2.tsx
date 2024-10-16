import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type React from "react";
import { useEffect } from "react";

const LinerProgressBar: React.FC<{
  progress: { completeMilSec: number; maxProgress: number; currentProgress: number };
  setProgress: (nextProgress: number) => void;
  cancelProcess: () => void;
}> = ({ progress, setProgress, cancelProcess }) => {
  useEffect(() => {
    const timer = setInterval(() => {
      if (progress.currentProgress < progress.maxProgress) {
        setProgress(progress.currentProgress + 1);
      }
    }, progress.completeMilSec);
    return () => {
      clearInterval(timer);
    };
  }, [progress, setProgress]);

  const handleClickCancel = () => {
    cancelProcess();
  };

  return (
    <Box display="flex" alignItems="center" mt={1}>
      <Box width="300px" mr={1}>
        <LinearProgress variant="determinate" color="primary" value={progress.currentProgress} />
      </Box>
      <Box minWidth={32}>
        <Typography variant="body2" color="textSecondary">{`${progress.currentProgress}%`}</Typography>
      </Box>
      <Box minWidth={32}>
        <Tooltip title="実行中の処理をキャンセルします">
          <IconButton aria-label="delete" size="small" onClick={handleClickCancel}>
            <CloseOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default LinerProgressBar;
