import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef, useState } from "react";
import { Image, Layer, Rect, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import useImage from "use-image";
import { leftSideMenuState, mainContentWidthState, rightSideMenuState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR, EditorMenu } from "../../types/const";

const ImageCanvas: React.FC<{
  url: string;
  editorMenu: EditorMenu;
  operateCrop?: (rect: number[] | null) => void;
  operateUpscale?: () => void;
  operateTransparent?: () => void;
}> = ({ url, editorMenu, operateCrop, operateUpscale, operateTransparent }) => {
  const BLUE_RGBA = [0, 0, 255, 1];
  const stageRef = useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const mainContentWidthValue = useRecoilValue(mainContentWidthState);
  const [scale, setScale] = useState({ x: 1, y: 1 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [image] = useImage(url);
  const updateStageSize = () => {
    if (containerRef.current) {
      const height = containerRef.current.offsetHeight;
      if (cropTargetRect) {
        const newX = cropTargetRect.x + (mainContentWidthValue - stageSize.width) / 2;
        const newY = cropTargetRect.y + (stageSize.height - height) / 2;
        setCropTargetRect((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            x: newX,
            y: newY,
          };
        });
      }
      setStageSize({ width: mainContentWidthValue, height });
    }
  };
  useEffect(() => {
    updateStageSize();
  }, [isOpenLeftSideMenu, isOpenRightSideMenu]);

  useEffect(() => {
    const loadImage = () => {
      const img = new window.Image();
      img.src = url;
      img.onload = () => {
        if (stageRef.current !== null) {
          const stageWidth = stageSize.width;
          const stageHeight = stageSize.height;
          const imgWidth = img.width;
          const imgHeight = img.height;

          // 画像がStage内に収まるようにスケールを計算
          const scaleX = (stageWidth / imgWidth) * 0.9;
          const scaleY = (stageHeight / imgHeight) * 0.9;
          const scale = Math.min(scaleX, scaleY);

          setScale({ x: scale, y: scale });

          // 画像をCanvasの真ん中に配置
          const x = (stageWidth - imgWidth * scale) / 2;
          const y = (stageHeight - imgHeight * scale) / 2;
          setPosition({ x, y });
        }
      };
    };

    if (stageSize.width && stageSize.height) {
      loadImage();
    }
  }, [stageRef.current, stageSize, url]);

  const [cropTargetRect, setCropTargetRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    if (editorMenu === EditorMenu.crop) {
      const pos = stage.getPointerPosition();
      if (!pos) return;
      setIsDrawing(true);
      setCropTargetRect({ x: pos.x, y: pos.y, width: 0, height: 0 });
    }
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || !cropTargetRect) return;
    const stage = e.target.getStage();
    if (!stage) return;

    if (editorMenu === EditorMenu.crop) {
      const pos = stage.getPointerPosition();
      if (!pos) return;
      const width = pos.x - cropTargetRect.x;
      const height = pos.y - cropTargetRect.y;

      setCropTargetRect({
        ...cropTargetRect,
        width,
        height,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const getOpacifiedColor = (rgba: number[], opacity: number) => {
    return `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${opacity})`;
  };

  const handleOperateCrop = () => {
    if (!operateCrop) return;
    const rect = cropTargetRect
      ? [cropTargetRect.x, cropTargetRect.y, cropTargetRect.width, cropTargetRect.height]
      : null;
    operateCrop(rect);
  };
  const handleOperateUpscale = () => {
    if (!operateUpscale) return;
    operateUpscale();
  };
  const handleOperateTransparent = () => {
    if (!operateTransparent) return;
    operateTransparent();
  };

  return (
    <Fragment>
      {editorMenu === EditorMenu.crop ? (
        <Button sx={{ mx: 1 }} onClick={handleOperateCrop} variant="contained" color="primary" tabIndex={-1}>
          切り抜き実行
        </Button>
      ) : editorMenu === EditorMenu.upscale ? (
        <Button sx={{ mx: 1 }} onClick={handleOperateUpscale} variant="contained" color="primary" tabIndex={-1}>
          拡大処理を実行
        </Button>
      ) : editorMenu === EditorMenu.transparent ? (
        <Button sx={{ mx: 1 }} onClick={handleOperateTransparent} variant="contained" color="primary" tabIndex={-1}>
          背景透明化処理を実行
        </Button>
      ) : null}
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
        >
          <Layer>
            <Image image={image} x={position.x} y={position.y} scaleX={scale.x} scaleY={scale.y} />
            {cropTargetRect && (
              <Rect
                x={cropTargetRect.x}
                y={cropTargetRect.y}
                width={cropTargetRect.width}
                height={cropTargetRect.height}
                stroke={`rgba(${BLUE_RGBA.join(",")})`}
                fill={getOpacifiedColor(BLUE_RGBA, 0.3)}
                strokeWidth={2}
              />
            )}
          </Layer>
        </Stage>
      </Box>
    </Fragment>
  );
};

export default ImageCanvas;
