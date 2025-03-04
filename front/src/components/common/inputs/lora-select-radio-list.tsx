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

export const LoRaSelectRadioList: React.FC<{
  title: string;
  characters: { label: string; value: string }[];
  selectedLoRaValue: string;
  handleInputChange: (event: React.ChangeEvent | Event) => void;
}> = ({ title, characters, selectedLoRaValue, handleInputChange }) => {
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
          <RadioGroup name="loraModel" value={selectedLoRaValue} onChange={handleChange}>
            {characters.map((character) => (
              <FormControlLabel
                key={character.value}
                value={character.value}
                control={<Radio size="small" checked={character.value === selectedLoRaValue} />}
                label={character.label}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </Collapse>
    </List>
  );
};
