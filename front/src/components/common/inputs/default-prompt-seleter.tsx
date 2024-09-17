import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Menu from "@mui/material/Menu";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { useState } from "react";
import { OFTEN_USE_PROMPT_SET } from "../../../types/const";

type Props = {
  confirmPromptSet: (selectedOftenUsePrompts: string[]) => void;
};
const DefaultPromptSelector: React.FC<Props> = ({ confirmPromptSet }) => {
  const [promptSetAnchorEl, setPromptSetAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedOftenUsePrompts, setSelectedOftenUsePrompts] = useState<string[]>([]);
  const [tab, setTab] = useState(0);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };
  const handleClickShowPromptSet = (event: React.MouseEvent<HTMLButtonElement>) => {
    setPromptSetAnchorEl(event.currentTarget);
  };
  const handleClosePromptSet = () => {
    setPromptSetAnchorEl(null);
  };
  const handlePromptSetChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target;
    const value = target.value;
    if (selectedOftenUsePrompts.includes(value)) {
      setSelectedOftenUsePrompts((prev) => prev.filter((prompt) => prompt !== value));
    } else {
      setSelectedOftenUsePrompts((prev) => [...prev, value]);
    }
  };

  const handleConfirmPromptSet = () => {
    confirmPromptSet(selectedOftenUsePrompts);
    handleClosePromptSet();
  };

  return (
    <Box textAlign={"end"}>
      <Button color="primary" variant="text" aria-haspopup="true" onClick={handleClickShowPromptSet}>
        デフォルトセット
      </Button>
      <Menu
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        anchorEl={promptSetAnchorEl}
        open={Boolean(promptSetAnchorEl)}
        onClose={handleClosePromptSet}
        sx={{ width: 500 }}
      >
        <Box width={"30vw"} p={2}>
          <Tabs value={tab} onChange={handleTabChange}>
            {Object.keys(OFTEN_USE_PROMPT_SET).map((key) => (
              <Tab key={key} label={key} />
            ))}
          </Tabs>
          {Object.values(OFTEN_USE_PROMPT_SET)[tab].map((prompt) => (
            <Box key={`${prompt}`} mb={1}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={selectedOftenUsePrompts.includes(prompt)}
                    onChange={handlePromptSetChange}
                    value={prompt}
                  />
                }
                label={prompt}
              />
            </Box>
          ))}
          {/* {OFTEN_USE_PROMPT_SET.map((prompt, index) => (
            <Box key={`${prompt}-${index}`} mb={1}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={selectedOftenUsePrompts.includes(prompt)}
                    onChange={handlePromptSetChange}
                    value={prompt}
                  />
                }
                label={prompt}
              />
            </Box>
          ))} */}
          <Box textAlign={"right"} mt={2}>
            <Button color="primary" onClick={handleConfirmPromptSet}>
              確定
            </Button>
          </Box>
        </Box>
      </Menu>
    </Box>
  );
};

export default DefaultPromptSelector;
