import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { Button } from "@mui/material";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import React, { useCallback, useRef, useState } from "react";
import { OFTEN_USE_PROMPT_SET, OFTEN_USE_PROMPT_SET_LABELS } from "../../types/const";

interface RequiredRequestDialogProps {
  open: boolean;
  onClose: () => void;
  generatingParams: any;
  setGeneratingParams: any;
  featureTagOptions: string[];
  handlePromptSetChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const RequiredRequestDialog = ({
  open,
  onClose,
  generatingParams,
  setGeneratingParams,
  featureTagOptions,
  handlePromptSetChange,
}: RequiredRequestDialogProps) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialPosition, setInitialPosition] = useState({ x: 0, y: 0 });
  const dialogContentRef = useRef<HTMLDivElement>(null);

  // スクロール位置を保持するハンドラー
  const handlePromptSetChangeWithScroll = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const scrollTop = dialogContentRef.current?.scrollTop || 0;
      handlePromptSetChange(event);
      // 状態更新後にスクロール位置を復元
      setTimeout(() => {
        if (dialogContentRef.current) {
          dialogContentRef.current.scrollTop = scrollTop;
        }
      }, 0);
    },
    [handlePromptSetChange],
  );

  // 特徴タグのハンドラー（スクロール位置保持）
  const handleFeatureTagChangeWithScroll = useCallback(
    (featureTag: string) => {
      const scrollTop = dialogContentRef.current?.scrollTop || 0;
      const newTags = generatingParams.featureTags.includes(featureTag)
        ? generatingParams.featureTags.filter((tag: string) => tag !== featureTag)
        : [...generatingParams.featureTags, featureTag];
      setGeneratingParams((prev: any) => ({ ...prev, featureTags: newTags }));
      // 状態更新後にスクロール位置を復元
      setTimeout(() => {
        if (dialogContentRef.current) {
          dialogContentRef.current.scrollTop = scrollTop;
        }
      }, 0);
    },
    [generatingParams.featureTags, setGeneratingParams],
  );

  const handleDialogOk = () => {
    onClose();
  };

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
      onClose={onClose}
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
        <Typography variant="h6" textAlign="center">
          必須リクエストを選択して下さい。
        </Typography>
      </DialogTitle>
      <DialogContent ref={dialogContentRef}>
        <Box mb={3}>
          <Typography variant="subtitle1" mb={1}>
            アングル：
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={2}>
            {OFTEN_USE_PROMPT_SET.angle.map((prompt) => (
              <FormControlLabel
                key={prompt}
                control={
                  <Checkbox
                    checked={generatingParams.oftenUsePrompts.includes(prompt)}
                    onChange={handlePromptSetChangeWithScroll}
                    value={prompt}
                  />
                }
                label={OFTEN_USE_PROMPT_SET_LABELS[prompt]}
              />
            ))}
          </Box>
        </Box>

        <Box mb={3}>
          <Typography variant="subtitle1" mb={1}>
            目：
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={2}>
            {OFTEN_USE_PROMPT_SET.perspective.map((prompt) => (
              <FormControlLabel
                key={prompt}
                control={
                  <Checkbox
                    checked={generatingParams.oftenUsePrompts.includes(prompt)}
                    onChange={handlePromptSetChangeWithScroll}
                    value={prompt}
                  />
                }
                label={OFTEN_USE_PROMPT_SET_LABELS[prompt]}
              />
            ))}
          </Box>
        </Box>

        <Box mb={3}>
          <Typography variant="subtitle1" mb={1}>
            体の範囲：
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={2}>
            {OFTEN_USE_PROMPT_SET.composition.map((prompt) => (
              <FormControlLabel
                key={prompt}
                control={
                  <Checkbox
                    checked={generatingParams.oftenUsePrompts.includes(prompt)}
                    onChange={handlePromptSetChangeWithScroll}
                    value={prompt}
                  />
                }
                label={OFTEN_USE_PROMPT_SET_LABELS[prompt]}
              />
            ))}
          </Box>
        </Box>

        <Box mb={3}>
          <Typography variant="subtitle1" mb={1}>
            口（唇）：
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={2}>
            {OFTEN_USE_PROMPT_SET.mouth.map((prompt) => (
              <FormControlLabel
                key={prompt}
                control={
                  <Checkbox
                    checked={generatingParams.oftenUsePrompts.includes(prompt)}
                    onChange={handlePromptSetChangeWithScroll}
                    value={prompt}
                  />
                }
                label={OFTEN_USE_PROMPT_SET_LABELS[prompt]}
              />
            ))}
          </Box>
        </Box>

        <Box mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="subtitle1" mb={1}>
              特徴タグ：
            </Typography>
            <Tooltip 
              title="AI学習時に設定したキャラクターデザインの特徴的な要素です。AI学習したキャラクターデザインに近けるための設定です。デフォルト値10（推奨）" 
              arrow
              enterDelay={300}
            >
              <HelpOutlineIcon fontSize="small" />
            </Tooltip>
          </Box>
          <Box mb={2} display="flex" gap={1}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => setGeneratingParams((prev: any) => ({ ...prev, featureTags: featureTagOptions }))}
              sx={{ fontSize: "0.75rem" }}
            >
              全選択
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => setGeneratingParams((prev: any) => ({ ...prev, featureTags: [] }))}
              sx={{ fontSize: "0.75rem" }}
            >
              全解除
            </Button>
          </Box>
          <Box display="flex" flexWrap="wrap" gap={1}>
            {featureTagOptions.map((featureTag) => (
              <FormControlLabel
                key={featureTag}
                control={
                  <Checkbox
                    checked={generatingParams.featureTags.includes(featureTag)}
                    onChange={() => handleFeatureTagChangeWithScroll(featureTag)}
                    value={featureTag}
                  />
                }
                label={featureTag}
              />
            ))}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined" color="primary">
          キャンセル
        </Button>
        <Button onClick={handleDialogOk} variant="contained" color="primary">
          決定
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RequiredRequestDialog;
