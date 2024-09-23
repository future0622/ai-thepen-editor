import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef, useState } from "react";
import { Image, Layer, Line, Rect, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import useImage from "use-image";
import { leftSideMenuState, mainContentWidthState, rightSideMenuState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR, DEFAULT_PEN_THICKNESS, EditorMenu } from "../../types/const";

const ImageCanvas: React.FC<{
  url: string;
  editorMenu: EditorMenu;
  operateCrop?: (rect: number[] | null) => void;
  operateUpscale?: () => void;
  operateTransparent?: () => void;
  operateFixing?: (fillCoordinate: number[][]) => void;
  operateGenerating?: () => void;
}> = ({ url, editorMenu, operateCrop, operateUpscale, operateTransparent, operateFixing, operateGenerating }) => {
  const BLUE_RGBA = [0, 0, 255, 1];
  const RED_RGBA = [255, 0, 0, 1];
  const stageRef = useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const mainContentWidthValue = useRecoilValue(mainContentWidthState);
  const [imageScale, setImageScale] = useState({ x: 1, y: 1 });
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
          const imageScaleX = (stageWidth / imgWidth) * 0.9;
          const imageScaleY = (stageHeight / imgHeight) * 0.9;
          const imageScale = Math.min(imageScaleX, imageScaleY);

          setImageScale({ x: imageScale, y: imageScale });

          // 画像をCanvasの真ん中に配置
          const x = (stageWidth - imgWidth * imageScale) / 2;
          const y = (stageHeight - imgHeight * imageScale) / 2;
          setPosition({ x, y });
        }
      };
    };

    if (stageSize.width && stageSize.height) {
      loadImage();
    }
  }, [stageRef.current, stageSize, url]);

  const [cropTargetRect, setCropTargetRect] = useState<{
    x: number; // first x coordinate
    y: number; // first y coordinate
    width: number;
    height: number;
  } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentFillTargetLines, setCurrentFillTargetLines] = useState<number[][]>([]); // [x,y][]
  const [confirmedFillTargetLines, setConfirmedFillTargetLines] = useState<number[][]>([]); // [x1,y1,x2,y2...][]

  const renderDescription = () => {
    switch (editorMenu) {
      case EditorMenu.crop:
        return "切り抜き処理を行います";
      case EditorMenu.upscale:
        return "拡大処理を行います";
      case EditorMenu.tag:
        return "タグ付け処理を行います";
      case EditorMenu.transparent:
        return "背景透明化処理を行います";
      case EditorMenu.fill:
        return "塗りつぶし処理を行います";
      case EditorMenu.generate:
        return "ペン入れを行います";
      default:
        return "";
    }
  };

  const getLinePoints = (x1: number, y1: number, x2: number, y2: number): number[][] => {
    const points: number[][] = [];

    const startX1 = x1;
    const startY1 = y1;
    const goalX2 = x2;
    const goalY2 = y2;
    if (startX1 === goalX2 && startY1 === goalY2) {
      return [[startX1, startY1]];
    }
    // 初期座標
    let currentX = startX1;
    let currentY = startY1;
    points.push([currentX, currentY]); // 最初の点を追加

    // x, yの増分方向を決定
    const deltaX = Math.abs(goalX2 - startX1);
    const deltaY = Math.abs(goalY2 - startY1);
    const stepX = x1 < x2 ? 1 : -1;
    const stepY = y1 < y2 ? 1 : -1;

    let error = deltaX - deltaY;
    // currentXがgoalX2の+-0.1以内になるまでループ(無限ループ防止のため曖昧にしている)
    while (!(Math.abs(currentX - goalX2) < 0.01 && Math.abs(currentY - goalY2) < 0.01)) {
      const error2 = error * 2;

      if (error2 > -deltaY) {
        error -= deltaY;
        currentX += stepX;
      }

      if (error2 < deltaX) {
        error += deltaX;
        currentY += stepY;
      }
      points.push([currentX, currentY]);
    }

    return points;
  };

  const addThicknessToPoint = (originalPoints: number[][], thickness: number): number[][] => {
    const points: number[][] = [];
    const halfThickness = Math.floor(thickness / 2);
    for (let i = 0; i < originalPoints.length - 1; i++) {
      const [x1, y1] = originalPoints[i];
      const [x2, y2] = originalPoints[i + 1];
      const linePoints = getLinePoints(x1, y1, x2, y2);
      for (const [x, y] of linePoints) {
        for (let dx = -halfThickness; dx <= halfThickness; dx++) {
          for (let dy = -halfThickness; dy <= halfThickness; dy++) {
            if (Math.sqrt(dx * dx + dy * dy) <= halfThickness) {
              points.push([x + dx, y + dy]);
            }
          }
        }
      }
    }

    return points;
  };

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    if (editorMenu === EditorMenu.crop) {
      const pos = stage.getPointerPosition();
      if (!pos) return;
      setIsDrawing(true);
      setCropTargetRect({ x: pos.x, y: pos.y, width: 0, height: 0 });
    } else if (editorMenu === EditorMenu.fill) {
      const pos = stage.getPointerPosition();
      if (!pos) return;
      setIsDrawing(true);
      setCurrentFillTargetLines([...currentFillTargetLines, [pos.x, pos.y]]);
    }
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    if (!isDrawing) return;
    const stage = e.target.getStage();
    if (!stage) return;
    if (editorMenu === EditorMenu.crop) {
      if (!cropTargetRect) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;
      const width = pos.x - cropTargetRect.x;
      const height = pos.y - cropTargetRect.y;
      setCropTargetRect({
        ...cropTargetRect,
        width,
        height,
      });
    } else if (editorMenu === EditorMenu.fill) {
      const pos = stage.getPointerPosition();
      if (!pos) return;
      setCurrentFillTargetLines([...currentFillTargetLines, [pos.x, pos.y]]);
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    if (editorMenu === EditorMenu.fill) {
      const filledPoints = addThicknessToPoint(currentFillTargetLines, DEFAULT_PEN_THICKNESS);
      const points = filledPoints.flat();
      setConfirmedFillTargetLines([...confirmedFillTargetLines, points]);
      setCurrentFillTargetLines([]);
    }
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
  const handleOperateFixing = () => {
    if (!operateFixing) return;
    // キャンバスの座標を画像の座標に変換
    const imageScaleFillTargetPoints = [];
    for (const line of confirmedFillTargetLines) {
      const points = line.map((point, index) => {
        if (index % 2 === 0) {
          return (point - position.x) / imageScale.x;
        }
        return (point - position.y) / imageScale.y;
      });
      imageScaleFillTargetPoints.push(points);
    }
    operateFixing(imageScaleFillTargetPoints);
  };

  const handleOperateGenerating = () => {
    if (!operateGenerating) return;
    operateGenerating();
  };

  return (
    <Fragment>
      <Grid container>
        <Grid item>
          <Typography width={"100%"}>{renderDescription()}</Typography>
        </Grid>
        <Grid item flex={1} />
        <Grid item>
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
          ) : editorMenu === EditorMenu.fill ? (
            <Button sx={{ mx: 1 }} onClick={handleOperateFixing} variant="contained" color="primary" tabIndex={-1}>
              塗りつぶし処理を実行
            </Button>
          ) : editorMenu === EditorMenu.generate ? (
            <Button sx={{ mx: 1 }} onClick={handleOperateGenerating} variant="contained" color="primary" tabIndex={-1}>
              ペン入れ処理を実行
            </Button>
          ) : null}
        </Grid>
      </Grid>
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
            <Image image={image} x={position.x} y={position.y} scaleX={imageScale.x} scaleY={imageScale.y} />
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

            {currentFillTargetLines.length > 0 && (
              <Line
                points={currentFillTargetLines.flat()}
                stroke={getOpacifiedColor(RED_RGBA, 0.3)}
                strokeWidth={DEFAULT_PEN_THICKNESS}
              />
            )}

            {confirmedFillTargetLines.map((points, index) => (
              <Line key={index} points={points} stroke={getOpacifiedColor(RED_RGBA, 0.5)} strokeWidth={1} />
            ))}
          </Layer>
        </Stage>
      </Box>
    </Fragment>
  );
};

export default ImageCanvas;
