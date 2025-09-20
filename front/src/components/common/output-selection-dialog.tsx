import { Button, Grid } from "@mui/material";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import React, { useEffect, useMemo, useState } from "react";

interface OutputSelectionDialogProps {
  open: boolean;
  onClose: () => void;
  handleConfirmOutputImage: (image: Blob) => void;
  outputImages: Blob[];
}

const OutputSelectionDialog = ({
  open,
  onClose,
  handleConfirmOutputImage,
  outputImages,
}: OutputSelectionDialogProps) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialPosition, setInitialPosition] = useState({ x: 0, y: 0 });

  const imageUrls = useMemo(
    () =>
      outputImages.map((image, index) => ({
        url: URL.createObjectURL(image),
        index,
        image,
      })),
    [outputImages],
  );

  useEffect(() => {
    return () => {
      for (const { url } of imageUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [imageUrls]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialPosition({ x: position.x, y: position.y });
  };

  const handleMouseMove = React.useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;

      setPosition({
        x: initialPosition.x + deltaX,
        y: initialPosition.y + deltaY,
      });
    },
    [isDragging, dragStart.x, dragStart.y, initialPosition.x, initialPosition.y],
  );

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const PaperComponent = (props: any) => {
    return (
      <Paper
        {...props}
        sx={{
          cursor: isDragging ? "grabbing" : "grab",
          transform: `translate(${position.x}px, ${position.y}px)`,
          ...props.sx,
        }}
      />
    );
  };

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (reason !== "backdropClick") {
          onClose();
        }
      }}
      maxWidth="md"
      fullWidth
      PaperComponent={PaperComponent}
      aria-labelledby="draggable-dialog-title"
    >
      <DialogTitle
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
        id="draggable-dialog-title"
        onMouseDown={handleMouseDown}
      >
        画像選択
      </DialogTitle>
      <DialogContent>
        <Typography fontSize={14} variant="caption">
          画像をダブルクリックして選択してください。
        </Typography>
        <Grid container spacing={2}>
          {imageUrls.map((item) => (
            <Grid item key={item.index} xs={6}>
              <img
                onDoubleClick={() => handleConfirmOutputImage(item.image)}
                src={item.url}
                alt="Preview"
                style={{ maxWidth: "100%", border: "1px solid lightgray" }}
              />
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button autoFocus color="inherit" onClick={onClose}>
          キャンセル
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OutputSelectionDialog;
