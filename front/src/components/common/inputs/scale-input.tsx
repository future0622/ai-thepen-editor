import type { SxProps } from "@mui/material";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
const marks = [
  {
    value: 1,
    label: "1x",
  },
  {
    value: 2,
    label: "2x",
  },
  {
    value: 3,
    label: "3x",
  },
  {
    value: 4,
    label: "4x",
  },
];
export const ScaleInput: React.FC<{
  title: string;
  sx?: SxProps;
}> = ({ title, sx }) => {
  return (
    <Box sx={sx && sx}>
      <Typography gutterBottom>{title}</Typography>
      <Slider step={1} min={1} max={4} track={false} defaultValue={1} marks={marks} />
    </Box>
  );
};

export default ScaleInput;
