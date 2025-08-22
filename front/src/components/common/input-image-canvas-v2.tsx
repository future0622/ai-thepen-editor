import Box from "@mui/material/Box";
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Circle, Image, Layer, Stage } from "react-konva";
import { useRecoilState } from "recoil";
import useImage from "use-image";
import { canvasUiState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR } from "../../types/const";

export interface InputImageCanvasRef {
  stageRef: React.RefObject<Konva.Stage>;
  layerRef: React.RefObject<Konva.Layer>;
}

const InputImageCanvas = forwardRef<
  InputImageCanvasRef,
  {
    imageUrl: string;
    mouseDownAction: (e: KonvaEventObject<MouseEvent | TouchEvent>) => void;
    mouseMoveAction: (e: KonvaEventObject<MouseEvent | TouchEvent>) => void;
    mouseUpAction: (e: KonvaEventObject<MouseEvent | TouchEvent>) => void;
    children?: React.ReactNode;
    useHoverCircle?: boolean;
    lineWidth?: number;
    isPenMode?: boolean;
  }
>(
  (
    { imageUrl, mouseDownAction, mouseMoveAction, mouseUpAction, children, useHoverCircle, lineWidth, isPenMode },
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
            const stageScale = stageRef.current.scaleX();
            setCanvasState((prev) => ({
              ...prev,
              imageScale,
              imagePosition: { x, y },
              imageSize: { width: imgWidth, height: imgHeight },
              stageScale,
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
      mouseDownAction(e);
    };

    const handleMouseMove = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;
      const adjustedX = (pos.x - canvasState.stagePosition.x) / canvasState.stageScale;
      const adjustedY = (pos.y - canvasState.stagePosition.y) / canvasState.stageScale;
      setCursorPosition({ x: adjustedX, y: adjustedY });
      if (!isDrawing) return;
      mouseMoveAction(e);
    };

    const handleMouseUp = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
      mouseUpAction(e);
      setIsDrawing(false);
    };

    const handleMouseEnter = () => {
      setIsHovering(true);
    };

    const handleMouseLeave = () => {
      setIsHovering(false);
    };

    return (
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
          <Layer ref={layerRef}>
            <Image
              id="image-node"
              image={image}
              x={canvasState.imagePosition.x}
              y={canvasState.imagePosition.y}
              scaleX={canvasState.imageScale}
              scaleY={canvasState.imageScale}
            />
            {children}
          </Layer>

          {/* Hover Layer */}
          <Layer>
            {isHovering && useHoverCircle && lineWidth && !canvasState.isPanning && (
              <Circle
                x={cursorPosition.x}
                y={cursorPosition.y}
                radius={lineWidth / 2}
                stroke="black"
                fill={isPenMode ? "black" : undefined}
                strokeWidth={1}
              />
            )}
          </Layer>
        </Stage>
      </Box>
    );
  },
);

export default InputImageCanvas;
