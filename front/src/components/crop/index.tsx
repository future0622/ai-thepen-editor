import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import { ImageRequest } from "../../requests/image-request";
import { accessTokenState } from "../../states/global-state";

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<File | null>(null);

  const handleOnClickUploadImageBtn = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileLimit = 1024 * 1024 * 2;
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;
    const file = files[0];
    if (file.size > fileLimit) {
      alert("2MB以下のファイルを選択してください");
      return;
    }
    setOriginalImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpdateOriginalImage = async () => {
    if (!originalImage) return;
    console.log("handleUpdateOriginalImage");
    await ImageRequest.create(accessToken, originalImage);
  };

  return (
    <Fragment>
      {/* 元画像 */}
      <Box width={"40%"}>
        <Button
          component="label"
          role={undefined}
          variant="contained"
          tabIndex={-1}
        >
          <input
            type="file"
            multiple={false}
            accept=".jpg, .jpeg, .png"
            onClick={(e: any) => (e.target.value = null)}
            onChange={handleOnClickUploadImageBtn}
          />
        </Button>
        {previewUrl && originalImage && (
          <Fragment>
            <Box
              component="img"
              maxWidth={"100%"}
              alt={originalImage.name}
              src={previewUrl}
            />
            <Button color="primary" onClick={handleUpdateOriginalImage}>
              画像アップロード
            </Button>
          </Fragment>
        )}
      </Box>
    </Fragment>
  );
};

export default CropToolContent;
