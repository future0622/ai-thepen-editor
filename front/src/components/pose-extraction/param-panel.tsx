import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import Box from "@mui/material/Box";
import type { SelectChangeEvent } from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { poseExtractionParamsState } from "../../states/global-state";
import {
  EditorMenu,
  EditorMenuLabel,
  type ElementaryBodyType,
  elementaryBodyTypeOptionsLabel,
} from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const PoseExtractionParamPanel = () => {
  const [poseExtractionParams, setPoseExtractionParams] = useRecoilState(poseExtractionParamsState);

  const handleInputChange = (event: SelectChangeEvent<ElementaryBodyType>) => {
    const { name, value } = event.target;
    setPoseExtractionParams((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.poseExtraction)}
      </Typography>
      <Box mt={3}>
        <BaseImageUploadButton />
      </Box>
      <Box mt={2}>
        <FormControl fullWidth>
          <InputLabel id="control-net-model-select-label">素体デザイン</InputLabel>
          <Select
            onChange={handleInputChange}
            value={poseExtractionParams.elementaryBodyType}
            name="elementaryBodyType"
            label="素体デザイン"
            labelId="elementary-body-type-select-label"
            variant="outlined"
          >
            {Object.entries(elementaryBodyTypeOptionsLabel).map(([key, label]) => (
              <MenuItem key={key} value={key}>
                {label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
    </Fragment>
  );
};
export default PoseExtractionParamPanel;
