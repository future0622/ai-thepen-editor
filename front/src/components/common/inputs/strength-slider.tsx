import type { SxProps } from "@mui/material";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
// create 0 -1 with interval 1
const strength = [...Array(11)].map((_, i) => ({
  value: i === 0 ? 0 : i / 10,
  label: i === 0 ? 0 : i === 10 ? 1 : `.${i}`,
}));

const StrengthSlider: React.FC<{
  onStrengthChange: (event: Event) => void;
  title: string;
  name: string;
  sx?: SxProps;
}> = ({ onStrengthChange, name, title, sx }) => {
  return (
    <Box sx={sx && sx}>
      <Typography>{title}</Typography>
      <Slider name={name} onChange={onStrengthChange} step={0.1} min={0} max={1} defaultValue={0} marks={strength} />
    </Box>
  );
};

export default StrengthSlider;
