import { Button } from "@mui/material";
import React, { useCallback, useRef } from "react";

interface DebugControlsProps {
  onFileSelect: (url: string) => void; // Callback function to pass the selected file URL
  onSaveImage: () => void; // 画像保存を実行する関数
  showGrid: boolean; // グリッド表示状態
  onToggleGrid: () => void; // グリッド表示を切り替える関数
}

const DebugControls: React.FC<DebugControlsProps> = ({ onFileSelect, onSaveImage, showGrid, onToggleGrid }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        const objectURL = URL.createObjectURL(file);
        onFileSelect(objectURL);

        event.target.value = "";
      }
    },
    [onFileSelect],
  );

  // const handleButtonClick = () => {
  //   fileInputRef.current?.click();
  // };

  return (
    <div
      style={{
        display: "flex",
        gap: "10px",
        backgroundColor: "yellow",
        padding: "10px",
        borderRadius: "5px",
        alignItems: "center",
        marginBottom: "10px",
      }}
    >
      <input type="file" accept=".glb" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} />
      {/* <button onClick={handleButtonClick}>Load GLB</button> */}

      <Button onClick={onSaveImage}>調整完了</Button>

      <Button onClick={onToggleGrid}>{showGrid ? "Grid非表示" : "Grid表示"}</Button>
    </div>
  );
};

export default DebugControls;
