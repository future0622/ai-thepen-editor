import { PanToolOutlined, ZoomInOutlined, ZoomOutOutlined } from "@mui/icons-material";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Circle, Image, Layer, Rect, Stage } from "react-konva";
import { useRecoilState } from "recoil";
import useImage from "use-image";
import { computeCanvasUiState } from "../../states/canvas-functions";
import { canvasUiState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR, type CropTargetRect, ZOOM_RATE } from "../../types/const";
import { DrawUtil } from "../../utils/draw-util";

const BLUE_RGBA = [0, 0, 255, 1];

export interface InputImageCanvasRef {
  stageRef: React.RefObject<Konva.Stage>;
  layerRef: React.RefObject<Konva.Layer>;
}

const InputImageCanvas = forwardRef<
  InputImageCanvasRef,
  {
    imageUrl: string;
    cropRect?: CropTargetRect;
    mouseDownAction?: (x: number, y: number) => void;
    mouseMoveAction?: (x: number, y: number) => void;
    mouseUpAction?: (x: number, y: number) => void;
    children?: React.ReactNode;
    useHoverCircle?: boolean;
    lineWidth?: number;
    isPenMode?: boolean;
  }
>(
  (
    {
      imageUrl,
      cropRect,
      mouseDownAction,
      mouseMoveAction,
      mouseUpAction,
      children,
      useHoverCircle,
      lineWidth,
      isPenMode,
    },
    ref,
  ) => {
    const stageRef = useRef<Konva.Stage>(null);
    const layerRef = useRef<Konva.Layer>(null);

    useImperativeHandle(ref, () => ({
      stageRef,
      layerRef,
    }));

    const containerRef = useRef<HTMLDivElement>(null);
    const [canvasState, setCanvasState] = useRecoilState(canvasUiState);

    const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
    const [image] = useImage(imageUrl);
    const [isDrawing, setIsDrawing] = useState(false);
    const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);
    const [isPanning, setIsPanning] = useState(false);

    // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
    useEffect(() => {
      const loadImage = () => {
        const img = new window.Image();
        img.src = imageUrl;
        img.onload = () => {
          if (stageRef.current !== null) {
            const stageWidth = stageSize.width;
            const stageHeight = stageSize.height;
            const imgWidth = img.width;
            const imgHeight = img.height;
            const imageScaleX = (stageWidth / imgWidth) * 0.9;
            const imageScaleY = (stageHeight / imgHeight) * 0.9;
            const imageScale = Math.min(imageScaleX, imageScaleY);
            const x = (stageWidth - imgWidth * imageScale) / 2;
            const y = (stageHeight - imgHeight * imageScale) / 2;
            setCanvasState((prev) => ({
              ...prev,
              stageScale: 1,
              isPanning: false,
              dragStartPosition: { x: 0, y: 0 },
              stagePosition: { x: 0, y: 0 },
              imagePosition: { x, y },
              imageScale,
              imageSize: { width: imgWidth, height: imgHeight },
            }));
          }
        };
      };

      if (stageSize.width && stageSize.height) {
        loadImage();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stageSize, imageUrl]);

    useEffect(() => {
      const updateStageSize = () => {
        if (containerRef.current) {
          const { clientWidth, clientHeight } = containerRef.current;
          setStageSize({
            width: clientWidth,
            height: clientHeight,
          });
        }
      };
      const resizeObserver = new ResizeObserver(updateStageSize);
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }
      return () => {
        resizeObserver.disconnect();
      };
    }, []);

    const handleMouseDown = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
      setIsDrawing(true);
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;
      if (isPanning) {
        setCanvasState((prev) => ({
          ...prev,
          isPanning: true,
          dragStartPosition: { x: pos.x - stage.x(), y: pos.y - stage.y() },
        }));
      } else {
        const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
        const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
        mouseDownAction?.(
          (adjustedX - canvasState.imagePosition.x) / canvasState.imageScale,
          (adjustedY - canvasState.imagePosition.y) / canvasState.imageScale,
        );
      }
    };

    const handleMouseMove = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;
      const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
      const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
      setCursorPosition({ x: adjustedX, y: adjustedY });
      if (canvasState.isPanning) {
        setCanvasState((prev) => ({
          ...prev,
          stagePosition: { x: pos.x - prev.dragStartPosition.x, y: pos.y - prev.dragStartPosition.y },
        }));
      } else if (isDrawing) {
        mouseMoveAction?.(
          (adjustedX - canvasState.imagePosition.x) / canvasState.imageScale,
          (adjustedY - canvasState.imagePosition.y) / canvasState.imageScale,
        );
      }
    };

    const handleMouseUp = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;
      if (canvasState.isPanning) {
        setCanvasState((prev) => ({
          ...prev,
          isPanning: false,
        }));
      } else {
        const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
        const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
        mouseUpAction?.(
          (adjustedX - canvasState.imagePosition.x) / canvasState.imageScale,
          (adjustedY - canvasState.imagePosition.y) / canvasState.imageScale,
        );
      }
      setIsDrawing(false);
    };

    const handleMouseEnter = () => {
      setIsHovering(true);
    };

    const handleMouseLeave = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
      setIsHovering(false);
      if (isDrawing) {
        const stage = e.target.getStage();
        if (!stage) {
          setIsDrawing(false);
          return;
        }
        const pos = stage.getPointerPosition();
        if (!pos) {
          setIsDrawing(false);
          return;
        }
        if (!canvasState.isPanning) {
          const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
          const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
          mouseUpAction?.(
            (adjustedX - canvasState.imagePosition.x) / canvasState.imageScale,
            (adjustedY - canvasState.imagePosition.y) / canvasState.imageScale,
          );
        }
        setIsDrawing(false);
      }
    };

    const handleZoomOut = () => {
      setCanvasState((prev) => computeCanvasUiState(prev, prev.stageScale / ZOOM_RATE));
    };
    const handleZoomIn = () => {
      setCanvasState((prev) => computeCanvasUiState(prev, prev.stageScale * ZOOM_RATE));
    };

    const handlePanning = () => {
      setIsPanning(!isPanning);
    };

    return (
      <Box display="flex" flexDirection="column" gap={2}>
        <Box display="flex" alignItems="center">
          <Tooltip title="画像を縮小します">
            <IconButton size="small" onClick={handleZoomOut}>
              <ZoomOutOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
          <Typography variant="subtitle2" component="div" align="center">
            {Math.floor(canvasState.stageScale * 100)}%
          </Typography>
          <Tooltip title="画像を拡大します">
            <IconButton size="small" onClick={handleZoomIn}>
              <ZoomInOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="位置を調整します">
            <IconButton
              size="small"
              onClick={handlePanning}
              sx={{
                backgroundColor: isPanning ? "#1976d2" : "transparent",
                color: isPanning ? "white" : "#666666",
                "&:hover": {
                  backgroundColor: isPanning ? "#1565c0" : "rgba(255, 255, 255, 0.08)",
                },
              }}
            >
              <PanToolOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
        <Box
          height={"60vh"}
          width={"100%"}
          style={{
            border: "1px solid lightgray",
            backgroundColor: CANVAS_BACKGROUND_COLOR,
          }}
          ref={containerRef}
        >
          <Stage
            ref={stageRef}
            scaleX={canvasState.stageScale}
            scaleY={canvasState.stageScale}
            width={stageSize.width}
            x={canvasState.stagePosition.x}
            y={canvasState.stagePosition.y}
            height={stageSize.height}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
          >
            <Layer
              id="image-layer"
              ref={layerRef}
              x={canvasState.imagePosition.x}
              y={canvasState.imagePosition.y}
              scaleX={canvasState.imageScale}
              scaleY={canvasState.imageScale}
            >
              <Image id="image-node" image={image} />
              {children}
            </Layer>

            {/* Hover Layer */}
            <Layer id="hover-layer">
              {cropRect && (
                <Rect
                  x={cropRect.x * canvasState.imageScale + canvasState.imagePosition.x}
                  y={cropRect.y * canvasState.imageScale + canvasState.imagePosition.y}
                  width={cropRect.width * canvasState.imageScale}
                  height={cropRect.height * canvasState.imageScale}
                  stroke={`rgba(${BLUE_RGBA.join(",")})`}
                  fill={DrawUtil.getOpacifiedColor(BLUE_RGBA, 0.3)}
                  strokeWidth={2}
                />
              )}
              {isHovering && useHoverCircle && lineWidth && !isPanning && (
                <Circle
                  x={cursorPosition.x}
                  y={cursorPosition.y}
                  radius={(lineWidth * canvasState.imageScale) / 2}
                  stroke="black"
                  fill={isPenMode ? "black" : undefined}
                  strokeWidth={1}
                />
              )}
            </Layer>
          </Stage>
        </Box>
      </Box>
    );
  },
);

export default InputImageCanvas;
