import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { ChangeEvent, useRef } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState } from "recoil";
import { charaModelPredictionParamsState } from "../../states/global-state";
import { EditorMenu, EditorMenuLabel } from "../../types/const";

const CharaModelPredictionParamPanel = () => {
  const [charaModelPredictionParams, setCharaModelPredictionParams] = useRecoilState(charaModelPredictionParamsState);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImageUrls: string[] = [];
    const currentCount = charaModelPredictionParams.imageUrls.length;
    const remainingSlots = 5 - currentCount;
    const filesToProcess = Math.min(files.length, remainingSlots);

    for (let i = 0; i < filesToProcess; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      newImageUrls.push(url);
    }

    setCharaModelPredictionParams({
      imageUrls: [...charaModelPredictionParams.imageUrls, ...newImageUrls],
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Fragment>
      <Typography mt={4} width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.charaModelPrediction)}ツール
      </Typography>
      <Box mt={3}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        <Button
          variant="contained"
          color="primary"
          onClick={handleUploadClick}
          disabled={charaModelPredictionParams.imageUrls.length >= 5}
          fullWidth
        >
          画像を追加 ({charaModelPredictionParams.imageUrls.length}/5)
        </Button>
      </Box>
    </Fragment>
  );
};
export default CharaModelPredictionParamPanel;
