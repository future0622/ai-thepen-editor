import Box from "@mui/material/Box";
import type Konva from "konva";
import type { Layer as LayerType } from "konva/lib/Layer";
import type { KonvaEventObject } from "konva/lib/Node";
import type { Stage as StageType } from "konva/lib/Stage";
import { useEffect, useRef, useState } from "react";
import { Circle, Image, Layer, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import useImage from "use-image";
import { leftSideMenuState, mainContentWidthState, rightSideMenuState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR } from "../../types/const";

const InputImageCanvas: React.FC<{
  imageUrl: string;
  mouseDownAction: (e: KonvaEventObject<MouseEvent>) => void;
  mouseMoveAction: (e: KonvaEventObject<MouseEvent>) => void;
  mouseUpAction: (
    imagePosition: { x: number; y: number },
    imageScale: { x: number; y: number },
    stageRef?: React.RefObject<StageType>,
    layerRef?: React.RefObject<LayerType>,
    imageUrl?: string,
  ) => void;
  children?: React.ReactNode;
  useHoverCircle?: boolean;
  lineWidth?: number;
  isPenMode?: boolean;
}> = ({
  imageUrl,
  mouseDownAction,
  mouseMoveAction,
  mouseUpAction,
  children,
  useHoverCircle,
  lineWidth,
  isPenMode,
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const layerRef = useRef<Konva.Layer>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const mainContentWidthValue = useRecoilValue(mainContentWidthState);

  const [imageScale, setImageScale] = useState({ x: 1, y: 1 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [image] = useImage(imageUrl);
  const [isDrawing, setIsDrawing] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const updateStageSize = () => {
    if (containerRef.current) {
      const targetImageCanvasWidth = mainContentWidthValue / 2.2;
      const height = containerRef.current.offsetHeight;
      setStageSize({ width: targetImageCanvasWidth, height });
    }
  };
  useEffect(() => {
    updateStageSize();
  }, [isOpenLeftSideMenu, isOpenRightSideMenu]);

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
          setImageScale({ x: imageScale, y: imageScale });

          const x = (stageWidth - imgWidth * imageScale) / 2;
          const y = (stageHeight - imgHeight * imageScale) / 2;
          setPosition({ x, y });
        }
      };
    };

    if (stageSize.width && stageSize.height) {
      loadImage();
    }
  }, [stageRef.current, stageSize, imageUrl]);

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    setIsDrawing(true);
    mouseDownAction(e);
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setCursorPosition(pos);
    if (!isDrawing) return;
    mouseMoveAction(e);
  };

  const handleMouseUp = () => {
    mouseUpAction(
      position,
      imageScale,
      stageRef, //line remove利用
      layerRef, //line remove利用
      imageUrl, //line remove利用
    );

    setIsDrawing(false);
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };

  return (
    <Fragment>
      <Box
        mt={2}
        height={"70vh"}
        style={{
          border: "1px solid lightgray",
          backgroundColor: CANVAS_BACKGROUND_COLOR,
        }}
        ref={containerRef}
      >
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <Layer ref={layerRef}>
            <Image
              id="image-node"
              image={image}
              x={position.x}
              y={position.y}
              scaleX={imageScale.x}
              scaleY={imageScale.y}
            />
            {children}
          </Layer>

          {/* Hover Layer */}
          <Layer>
            {isHovering && useHoverCircle && lineWidth && (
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
    </Fragment>
  );
};

export default InputImageCanvas;
