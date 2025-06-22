import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import Collapse from "@mui/material/Collapse";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import { useState } from "react";
import { AvailableModelVO } from "../../../types/vos/available-models-vo";

export const LoRaSelectRadioList: React.FC<{
  title: string;
  models: AvailableModelVO[];
  selectedLoRaValue: AvailableModelVO | null;
  handleInputChange: (event: React.ChangeEvent | Event) => void;
}> = ({ title, models, selectedLoRaValue, handleInputChange }) => {
  const [open, setOpen] = useState(false);

  const handleClickOpenCharacters = () => {
    setOpen(!open);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleInputChange(event);
  };

  return (
    <List>
      <ListItemButton onClick={handleClickOpenCharacters}>
        <ListItemText primary={title} />
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <FormControl sx={{ ml: 4 }}>
          <RadioGroup name="loraModel" value={selectedLoRaValue?.model_id || ""} onChange={handleChange}>
            {models.map((model) => (
              <FormControlLabel
                key={model.model_id}
                value={model.model_id}
                control={<Radio size="small" checked={model.model_id === selectedLoRaValue?.model_id} />}
                label={model.display_name}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </Collapse>
    </List>
  );
};
