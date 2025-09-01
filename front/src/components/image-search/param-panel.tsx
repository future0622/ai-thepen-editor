import { ArrowOutward } from '@mui/icons-material';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from '@mui/material/Typography';
import { EditorMenu, EditorMenuLabel, LAYOUT_BUTTON_BG_COLOR, LAYOUT_HOVER_COLOR } from "../../types/const";

const ImageSearchParamPanel = () => {
  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.imageSearch)}
      </Typography>
      <Box mt={3} display={"flex"} justifyContent={"center"}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: LAYOUT_BUTTON_BG_COLOR,
            "&:hover": {
              backgroundColor: LAYOUT_HOVER_COLOR,
            },
          }}
          onClick={() => {
            window.open("https://qleanmarket.amanaimages.com", "_blank");
          }}
        >
          Qlean Market
          <ArrowOutward sx={{ marginLeft: 1 }} />
        </Button>
      </Box>
    </Box>
  );
};
export default ImageSearchParamPanel;
