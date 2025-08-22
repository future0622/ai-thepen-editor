import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRef } from "react";
import { useRecoilState } from "recoil";
import { colorGeneratingParamsState } from "../../states/color-generating-params-state";
import { EditorMenu, EditorMenuLabel } from "../../types/const";
import BaseImageUploadButton from "../common/base-image-upload-button";

const ColorGeneratingParamPanel = () => {
  const [params, setParams] = useRecoilState(colorGeneratingParamsState);
  const referenceFileInputRef = useRef<HTMLInputElement>(null);

  const updateParam = <K extends keyof typeof params>(key: K, value: typeof params[K]) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleReferenceImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      updateParam("referenceImage", file);
    }
  };

  const handleReferenceImageClick = () => {
    referenceFileInputRef.current?.click();
  };

  const handleRemoveReferenceImage = () => {
    updateParam("referenceImage", null);
    if (referenceFileInputRef.current) {
      referenceFileInputRef.current.value = "";
    }
  };

  return (
    <Box p={2}>
      <Typography width={"100%"} textAlign={"center"}>
        {EditorMenuLabel.get(EditorMenu.colorGenerating)}
      </Typography>
      <Typography mt={1} width={"100%"} textAlign={"left"}>
        参考画像をアップロードすると、その画像の色を抽出して使用します。
      </Typography>

      <Box mt={3}>
        <Typography variant="subtitle2" gutterBottom>
          線画画像
        </Typography>
        <BaseImageUploadButton />
      </Box>

      <Box mt={3}>
        <Typography variant="subtitle2" gutterBottom>
          参考カラー画像 (オプション)
        </Typography>
        <Typography variant="caption" color="textSecondary" display="block" mb={1}>
          参考画像をアップロードすると、その画像の色を抽出して使用します
        </Typography>

        <input
          type="file"
          ref={referenceFileInputRef}
          onChange={handleReferenceImageUpload}
          accept="image/*"
          style={{ display: 'none' }}
        />

        {params.referenceImage ? (
          <Box>
            <Typography variant="body2" color="textSecondary" mb={1}>
              選択された画像: {params.referenceImage.name}
            </Typography>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={handleRemoveReferenceImage}
            >
              削除
            </Button>
          </Box>
        ) : (
          <Button
            variant="outlined"
            onClick={handleReferenceImageClick}
            fullWidth
          >
            参考画像を選択
          </Button>
        )}
      </Box>

      <Box mt={3}>
        <Typography variant="subtitle2" gutterBottom>
          カラーパレット (オプション)
        </Typography>
        <Typography variant="caption" color="textSecondary" display="block" mb={1}>
          参考画像がない場合や、特定の色に制限したい場合に使用します
        </Typography>
        <TextField
          fullWidth
          size="small"
          label="カラーパレット (カンマ区切り)"
          value={params.customPalette}
          onChange={(e) => updateParam("customPalette", e.target.value)}
          helperText="例: #FFFFFF,#787979,#E98A8B"
        />
      </Box>
    </Box>
  );
};

export default ColorGeneratingParamPanel;
