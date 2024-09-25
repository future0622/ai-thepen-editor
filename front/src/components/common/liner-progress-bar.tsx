import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import type React from "react";
import { useEffect } from "react";
import { useRecoilState } from "recoil";
import { progressState } from "../../states/global-state";

const LinearWithValueLabel: React.FC = () => {
  const [progress, setProgress] = useRecoilState(progressState);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prevProgress) =>
        prevProgress.currentProgress >= progress.maxProgress
          ? { ...prevProgress, currentProgress: progress.maxProgress }
          : { ...prevProgress, currentProgress: prevProgress.currentProgress + 1 },
      );
    }, progress.completeMilSec);
    return () => {
      clearInterval(timer);
    };
  }, [progress, setProgress]);

  return (
    <Box display="flex" alignItems="center" mt={1}>
      <Box width="300px" mr={1}>
        <LinearProgress variant="determinate" color="primary" value={progress.currentProgress} />
      </Box>
      <Box minWidth={35}>
        <Typography variant="body2" color="textSecondary">{`${progress.currentProgress}%`}</Typography>
      </Box>
    </Box>
  );
};

export default LinearWithValueLabel;
