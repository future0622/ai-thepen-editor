import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { Button, Chip } from "@mui/material";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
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
  featureTagOptions: { en: string; ja: string }[];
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

  const handleFeatureTagsSelectAll = useCallback(() => {
    setGeneratingParams((prev: any) => ({ ...prev, featureTags: featureTagOptions.map((tag) => tag.en) }));
  }, [setGeneratingParams, featureTagOptions]);

  const handleFeatureTagsDeselectAll = useCallback(() => {
    setGeneratingParams((prev: any) => ({ ...prev, featureTags: [] }));
  }, [setGeneratingParams]);

  // 基本タグの全選択/全解除
  const handleBasicTagsSelectAll = useCallback(() => {
    const scrollTop = dialogContentRef.current?.scrollTop || 0;
    const allBasicTags = [
      ...OFTEN_USE_PROMPT_SET.angle,
      ...OFTEN_USE_PROMPT_SET.perspective,
      ...OFTEN_USE_PROMPT_SET.composition,
      ...OFTEN_USE_PROMPT_SET.mouth,
    ];
    setGeneratingParams((prev: any) => ({ ...prev, oftenUsePrompts: allBasicTags }));
    setTimeout(() => {
      if (dialogContentRef.current) {
        dialogContentRef.current.scrollTop = scrollTop;
      }
    }, 0);
  }, [setGeneratingParams]);

  const handleBasicTagsDeselectAll = useCallback(() => {
    const scrollTop = dialogContentRef.current?.scrollTop || 0;
    const basicTags = [
      ...OFTEN_USE_PROMPT_SET.angle,
      ...OFTEN_USE_PROMPT_SET.perspective,
      ...OFTEN_USE_PROMPT_SET.composition,
      ...OFTEN_USE_PROMPT_SET.mouth,
    ];
    const filteredPrompts = generatingParams.oftenUsePrompts.filter((prompt: string) => !basicTags.includes(prompt));
    setGeneratingParams((prev: any) => ({ ...prev, oftenUsePrompts: filteredPrompts }));
    setTimeout(() => {
      if (dialogContentRef.current) {
        dialogContentRef.current.scrollTop = scrollTop;
      }
    }, 0);
  }, [generatingParams.oftenUsePrompts, setGeneratingParams]);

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
        {/* 基本タグセクション */}
        <Box mb={4}>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="h6" component="h2">
              基本タグ：
            </Typography>
            <Box display="flex" gap={1}>
              <Button size="small" variant="outlined" onClick={handleBasicTagsSelectAll} sx={{ fontSize: "0.75rem" }}>
                全選択
              </Button>
              <Button size="small" variant="outlined" onClick={handleBasicTagsDeselectAll} sx={{ fontSize: "0.75rem" }}>
                全解除
              </Button>
            </Box>
          </Box>

          {/* アングル */}
          <Box mb={3}>
            <Typography variant="subtitle1" mb={1}>
              アングル：
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {OFTEN_USE_PROMPT_SET.angle.map((prompt) => (
                <Chip
                  key={prompt}
                  label={`${OFTEN_USE_PROMPT_SET_LABELS[prompt]} ${generatingParams.oftenUsePrompts.includes(prompt) ? "×" : "+"}`}
                  onClick={() => {
                    const event = {
                      target: { value: prompt, checked: !generatingParams.oftenUsePrompts.includes(prompt) },
                    } as React.ChangeEvent<HTMLInputElement>;
                    handlePromptSetChangeWithScroll(event);
                  }}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: "transparent",
                    color: "white",
                    border: generatingParams.oftenUsePrompts.includes(prompt) ? "1px solid #1976d2" : "1px solid white",
                    borderRadius: "4px",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                    },
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* 目線 */}
          <Box mb={3}>
            <Typography variant="subtitle1" mb={1}>
              目線：
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {OFTEN_USE_PROMPT_SET.perspective.map((prompt) => (
                <Chip
                  key={prompt}
                  label={`${OFTEN_USE_PROMPT_SET_LABELS[prompt]} ${generatingParams.oftenUsePrompts.includes(prompt) ? "×" : "+"}`}
                  onClick={() => {
                    const event = {
                      target: { value: prompt, checked: !generatingParams.oftenUsePrompts.includes(prompt) },
                    } as React.ChangeEvent<HTMLInputElement>;
                    handlePromptSetChangeWithScroll(event);
                  }}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: "transparent",
                    color: "white",
                    border: generatingParams.oftenUsePrompts.includes(prompt) ? "1px solid #1976d2" : "1px solid white",
                    borderRadius: "4px",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                    },
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* 体の範囲 */}
          <Box mb={3}>
            <Typography variant="subtitle1" mb={1}>
              体の範囲：
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {OFTEN_USE_PROMPT_SET.composition.map((prompt) => (
                <Chip
                  key={prompt}
                  label={`${OFTEN_USE_PROMPT_SET_LABELS[prompt]} ${generatingParams.oftenUsePrompts.includes(prompt) ? "×" : "+"}`}
                  onClick={() => {
                    const event = {
                      target: { value: prompt, checked: !generatingParams.oftenUsePrompts.includes(prompt) },
                    } as React.ChangeEvent<HTMLInputElement>;
                    handlePromptSetChangeWithScroll(event);
                  }}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: "transparent",
                    color: "white",
                    border: generatingParams.oftenUsePrompts.includes(prompt) ? "1px solid #1976d2" : "1px solid white",
                    borderRadius: "4px",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                    },
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* 口（唇） */}
          <Box mb={3}>
            <Typography variant="subtitle1" mb={1}>
              口（唇）：
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {OFTEN_USE_PROMPT_SET.mouth.map((prompt) => (
                <Chip
                  key={prompt}
                  label={`${OFTEN_USE_PROMPT_SET_LABELS[prompt]} ${generatingParams.oftenUsePrompts.includes(prompt) ? "×" : "+"}`}
                  onClick={() => {
                    const event = {
                      target: { value: prompt, checked: !generatingParams.oftenUsePrompts.includes(prompt) },
                    } as React.ChangeEvent<HTMLInputElement>;
                    handlePromptSetChangeWithScroll(event);
                  }}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: "transparent",
                    color: "white",
                    border: generatingParams.oftenUsePrompts.includes(prompt) ? "1px solid #1976d2" : "1px solid white",
                    borderRadius: "4px",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>

        {/* 特徴タグセクション */}
        <Box mb={3}>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="h6" component="h2">
                特徴タグ：
              </Typography>
              <Tooltip
                title="AI学習時に設定したキャラクターデザインの特徴的な要素です。AI学習したキャラクターデザインに近づけるための設定です。"
                arrow
                enterDelay={300}
              >
                <HelpOutlineIcon fontSize="small" />
              </Tooltip>
            </Box>
            <Box display="flex" gap={1}>
              <Button size="small" variant="outlined" onClick={handleFeatureTagsSelectAll} sx={{ fontSize: "0.75rem" }}>
                全選択
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={handleFeatureTagsDeselectAll}
                sx={{ fontSize: "0.75rem" }}
              >
                全解除
              </Button>
            </Box>
          </Box>
          <Box display="flex" flexWrap="wrap" gap={1}>
            {featureTagOptions.map((featureTag) => (
              <Chip
                key={featureTag.en}
                label={`${featureTag.ja} ${generatingParams.featureTags.includes(featureTag.en) ? "×" : "+"}`}
                onClick={() => handleFeatureTagChangeWithScroll(featureTag.en)}
                sx={{
                  cursor: "pointer",
                  backgroundColor: "transparent",
                  color: "white",
                  border: generatingParams.featureTags.includes(featureTag.en)
                    ? "1px solid #1976d2"
                    : "1px solid white",
                  borderRadius: "4px",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                  },
                }}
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
