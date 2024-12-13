import Box from "@mui/material/Box";
import Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef, useState } from "react";
import { Circle, Image, Layer, Line, Rect, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import useImage from "use-image";
import {
  cropParamsState,
  faceInpaintParamsState,
  fixingParamsState,
  leftSideMenuState,
  lineRemoveParamsState,
  mainContentWidthState,
  rightSideMenuState,
} from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR, EditorMenu } from "../../types/const";

const InputImageCanvas: React.FC<{
  url: string;
  editorMenu: EditorMenu;
  cropTargetRect?: {
    x: number; // first x coordinate
    y: number; // first y coordinate
    width: number;
    height: number;
  };
  setCropTargetRect?: React.Dispatch<
    React.SetStateAction<
      | {
          x: number;
          y: number;
          width: number;
          height: number;
        }
      | undefined
    >
  >;
  confirmedFillTargetLines?: { lineWidth: number; points: number[] }[];
  setConfirmedFillTargetLines?: React.Dispatch<React.SetStateAction<{ lineWidth: number; points: number[] }[]>>;
  confirmedFaceInpaintTargetLines?: { lineWidth: number; points: number[] }[];
  setConfirmedFaceInpaintTargetLines?: React.Dispatch<React.SetStateAction<{ lineWidth: number; points: number[] }[]>>;
  confirmedLineRemoveTargetLines?: { lineWidth: number; points: number[] }[];
  setConfirmedLineRemoveTargetLines?: React.Dispatch<React.SetStateAction<{ lineWidth: number; points: number[] }[]>>;
  setStageUrl?: React.Dispatch<React.SetStateAction<string | undefined>>;
}> = ({
  url,
  editorMenu,
  cropTargetRect,
  setCropTargetRect,
  confirmedFillTargetLines,
  setConfirmedFillTargetLines,
  confirmedFaceInpaintTargetLines,
  setConfirmedFaceInpaintTargetLines,
  confirmedLineRemoveTargetLines,
  setConfirmedLineRemoveTargetLines,
  setStageUrl,
}) => {
  const BLUE_RGBA = [0, 0, 255, 1];
  const RED_RGBA = [255, 0, 0, 1];
  const GREEN_RGBA = [0, 255, 0, 1];

  const stageRef = useRef<Konva.Stage>(null);
  const layerRef = useRef<Konva.Layer>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const mainContentWidthValue = useRecoilValue(mainContentWidthState);
  const [fixingParams, setFixingParams] = useRecoilState(fixingParamsState);
  const [currentFillTargetLines, setCurrentFillTargetLines] = useState<number[]>([]); // [x,y]
  const [faceInpaintParams, setFaceInpaintParams] = useRecoilState(faceInpaintParamsState);
  const [currentFaceInpaintTargetLines, setCurrentFaceInpaintTargetLines] = useState<number[]>([]); // [x,y]
  const [lineRemoveParams, setLineRemoveParams] = useRecoilState(lineRemoveParamsState);
  const [currentLineRemoveTargetLines, setCurrentLineRemoveTargetLines] = useState<number[]>([]); // [x,y]

  const setCropParams = useSetRecoilState(cropParamsState);
  const [imageScale, setImageScale] = useState({ x: 1, y: 1 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [image] = useImage(url);
  const [isDrawing, setIsDrawing] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (editorMenu === EditorMenu.fill) {
      setFixingParams((prev) => ({ ...prev, fixPoints: [] }));
    }
    if (editorMenu === EditorMenu.faceInpaint) {
      setFaceInpaintParams((prev) => ({ ...prev, fixPointsWithLineWidth: [] }));
    }
  }, [editorMenu, setFixingParams]);

  const updateStageSize = () => {
    if (containerRef.current) {
      const targetImageCanvasWidth = mainContentWidthValue / 2.2;
      const height = containerRef.current.offsetHeight;
      if (cropTargetRect) {
        if (!setCropTargetRect) return;
        const newX = cropTargetRect.x + (targetImageCanvasWidth - stageSize.width) / 2;
        const newY = cropTargetRect.y + (stageSize.height - height) / 2;
        setCropTargetRect((prev) => {
          if (!prev) return undefined;
          return {
            ...prev,
            x: newX,
            y: newY,
          };
        });
      }
      setStageSize({ width: targetImageCanvasWidth, height });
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

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    if (editorMenu === EditorMenu.crop) {
      if (!setCropTargetRect) return;
      setCropTargetRect({ x: pos.x, y: pos.y, width: 0, height: 0 });
    } else if (editorMenu === EditorMenu.fill) {
      setCurrentFillTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
    } else if (editorMenu === EditorMenu.faceInpaint) {
      setCurrentFaceInpaintTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
    } else if (editorMenu === EditorMenu.lineRemove) {
      setCurrentLineRemoveTargetLines([pos.x, pos.y, pos.x + 0.001, pos.y + 0.001]);
    }
    setIsDrawing(true);
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setCursorPosition(pos);
    if (!isDrawing) return;
    if (editorMenu === EditorMenu.crop) {
      if (!setCropTargetRect) return;
      if (!cropTargetRect) return;
      const width = pos.x - cropTargetRect.x;
      const height = pos.y - cropTargetRect.y;
      setCropTargetRect({
        ...cropTargetRect,
        width,
        height,
      });
    } else if (editorMenu === EditorMenu.fill) {
      setCurrentFillTargetLines([...currentFillTargetLines, pos.x, pos.y]);
    } else if (editorMenu === EditorMenu.faceInpaint) {
      setCurrentFaceInpaintTargetLines([...currentFaceInpaintTargetLines, pos.x, pos.y]);
    } else if (editorMenu === EditorMenu.lineRemove) {
      setCurrentLineRemoveTargetLines([...currentLineRemoveTargetLines, pos.x, pos.y]);
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    if (editorMenu === EditorMenu.crop) {
      if (!setCropTargetRect) return;
      if (!!cropTargetRect && (cropTargetRect?.width === 0 || cropTargetRect?.height === 0)) {
        setCropTargetRect(undefined);
        return;
      }
      const rect = cropTargetRect
        ? [
            (cropTargetRect.x - position.x) / imageScale.x,
            (cropTargetRect.y - position.y) / imageScale.y,
            cropTargetRect.width / imageScale.x,
            cropTargetRect.height / imageScale.y,
          ]
        : null;
      const startX = rect ? rect[0] : 0;
      const startY = rect ? rect[1] : 0;
      const width = rect ? rect[2] : 0;
      const height = rect ? rect[3] : 0;
      const left = Math.min(startX, startX + width);
      const upper = Math.min(startY, startY + height);
      const right = Math.max(startX, startX + width);
      const lower = Math.max(startY, startY + height);
      const formatRect: [number, number, number, number] | null = rect ? [left, upper, right, lower] : null;
      setCropParams((prev) => ({ ...prev, cropTargetRect: formatRect }));
    } else if (editorMenu === EditorMenu.fill) {
      if (!setConfirmedFillTargetLines) return;
      if (confirmedFillTargetLines === undefined) return;
      const currentPoints = currentFillTargetLines.flat();
      const newFillTargetLines = [
        ...confirmedFillTargetLines,
        { points: currentPoints, lineWidth: fixingParams.currentLineWidth },
      ];
      setConfirmedFillTargetLines(newFillTargetLines);
      setCurrentFillTargetLines([]);

      // キャンバスの座標を画像の座標に変換
      const konvaObjectPixelCoordinate = currentPoints;
      // キャンバスの座標を画像の座標に変換
      const scaledFillTargetPoints = konvaObjectPixelCoordinate.map((point, index) => {
        if (index % 2 === 0) {
          return (point - position.x) / imageScale.x;
        }
        return (point - position.y) / imageScale.y;
      });
      const scaledLineWidth = Math.floor(fixingParams.currentLineWidth / ((imageScale.x + imageScale.y) / 2));

      setFixingParams((prev) => ({
        ...prev,
        fixPointsWithLineWidth: [
          ...prev.fixPointsWithLineWidth,
          { points: scaledFillTargetPoints, lineWidth: scaledLineWidth },
        ],
      }));
    } else if (editorMenu === EditorMenu.faceInpaint) {
      if (!setConfirmedFaceInpaintTargetLines) return;
      if (confirmedFaceInpaintTargetLines === undefined) return;
      const currentPoints = currentFaceInpaintTargetLines.flat();
      const newFaceInpaintTargetLines = [
        ...confirmedFaceInpaintTargetLines,
        { points: currentPoints, lineWidth: faceInpaintParams.currentLineWidth },
      ];
      setConfirmedFaceInpaintTargetLines(newFaceInpaintTargetLines);
      setCurrentFaceInpaintTargetLines([]);

      // キャンバスの座標を画像の座標に変換
      const konvaObjectPixelCoordinate = currentPoints;
      // キャンバスの座標を画像の座標に変換
      const scaledFaceInpaintTargetPoints = konvaObjectPixelCoordinate.map((point, index) => {
        if (index % 2 === 0) {
          return (point - position.x) / imageScale.x;
        }
        return (point - position.y) / imageScale.y;
      });
      const scaledLineWidth = Math.floor(faceInpaintParams.currentLineWidth / ((imageScale.x + imageScale.y) / 2));

      setFaceInpaintParams((prev) => ({
        ...prev,
        fixPointsWithLineWidth: [
          ...prev.fixPointsWithLineWidth,
          { points: scaledFaceInpaintTargetPoints, lineWidth: scaledLineWidth },
        ],
      }));
    } else if (editorMenu === EditorMenu.lineRemove) {
      if (!setConfirmedLineRemoveTargetLines) return;
      if (confirmedLineRemoveTargetLines === undefined) return;
      const currentPoints = currentLineRemoveTargetLines.flat();
      const newLineRemoveTargetLines = [
        ...confirmedLineRemoveTargetLines,
        { points: currentPoints, lineWidth: lineRemoveParams.currentLineWidth },
      ];
      setConfirmedLineRemoveTargetLines(newLineRemoveTargetLines);
      setCurrentLineRemoveTargetLines([]);

      setLineRemoveParams((prev) => ({
        ...prev,
        cache: [...prev.cache, currentLineRemoveTargetLines],
      }));

      if (!stageRef.current || !layerRef.current) return;
      const img = new window.Image();
      img.src = url;
      const originalImageWidth = img.width;
      const originalImageHeight = img.height;

      const hiddenContainer = document.createElement("div");
      hiddenContainer.style.display = "none";
      document.body.appendChild(hiddenContainer);
      const tempStage = new Konva.Stage({
        width: originalImageWidth,
        height: originalImageHeight,
        container: hiddenContainer,
      });
      const originalLayer = layerRef.current;
      const clonedLayer = originalLayer.clone();
      const imageNode = clonedLayer.findOne("#image-node");
      if (imageNode) {
        imageNode.scale({ x: 1, y: 1 });
        imageNode.position({ x: 0, y: 0 });
      }
      for (const line of newLineRemoveTargetLines) {
        const scaledPoints = line.points.map(
          (point, index) =>
            index % 2 === 0
              ? point / imageScale.x - position.x / imageScale.x // X座標
              : point / imageScale.y - position.y / imageScale.y, // Y座標
        );
        const lineNode = new Konva.Line({
          points: scaledPoints,
          stroke: "white",
          strokeWidth: line.lineWidth / imageScale.x,
          lineCap: "round",
          lineJoin: "round",
        });
        clonedLayer.add(lineNode);
      }
      tempStage.add(clonedLayer);
      const dataURL = tempStage.toDataURL();
      if (!setStageUrl) return;
      setStageUrl(dataURL);
    }
  };

  const getOpacifiedColor = (rgba: number[], opacity: number) => {
    return `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${opacity})`;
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
          {editorMenu === EditorMenu.crop ? (
            <Layer ref={layerRef}>
              <Image
                id="image-node"
                image={image}
                x={position.x}
                y={position.y}
                scaleX={imageScale.x}
                scaleY={imageScale.y}
              />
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
          ) : editorMenu === EditorMenu.lineRemove ? (
            <Layer ref={layerRef}>
              <Image
                id="image-node"
                image={image}
                x={position.x}
                y={position.y}
                scaleX={imageScale.x}
                scaleY={imageScale.y}
              />
              {currentLineRemoveTargetLines.length > 0 && (
                <Line
                  points={currentLineRemoveTargetLines}
                  stroke={"white"}
                  strokeWidth={lineRemoveParams.currentLineWidth}
                  lineCap="round"
                  lineJoin="round"
                />
              )}

              {!!confirmedLineRemoveTargetLines &&
                confirmedLineRemoveTargetLines.map((confirmedLineRemoveTargetLine, index) => (
                  <Line
                    key={index}
                    points={confirmedLineRemoveTargetLine.points}
                    stroke={"white"}
                    strokeWidth={confirmedLineRemoveTargetLine.lineWidth}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}
            </Layer>
          ) : editorMenu === EditorMenu.fill ? (
            <Layer ref={layerRef}>
              <Image
                id="image-node"
                image={image}
                x={position.x}
                y={position.y}
                scaleX={imageScale.x}
                scaleY={imageScale.y}
              />
              {currentFillTargetLines.length > 0 && (
                <Line
                  points={currentFillTargetLines.flat()}
                  stroke={getOpacifiedColor(RED_RGBA, 0.3)}
                  strokeWidth={fixingParams.currentLineWidth}
                  lineJoin="round"
                  lineCap="round"
                />
              )}
              {!!confirmedFillTargetLines &&
                confirmedFillTargetLines.map((confirmedFillTargetLine, index) => (
                  <Line
                    key={index}
                    points={confirmedFillTargetLine.points}
                    stroke={getOpacifiedColor(RED_RGBA, 0.5)}
                    strokeWidth={confirmedFillTargetLine.lineWidth}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}
            </Layer>
          ) : editorMenu === EditorMenu.faceInpaint ? (
            <Layer ref={layerRef}>
              <Image
                id="image-node"
                image={image}
                x={position.x}
                y={position.y}
                scaleX={imageScale.x}
                scaleY={imageScale.y}
              />
              {currentFaceInpaintTargetLines.length > 0 && (
                <Line
                  points={currentFaceInpaintTargetLines}
                  stroke={getOpacifiedColor(GREEN_RGBA, 0.3)}
                  strokeWidth={faceInpaintParams.currentLineWidth}
                  lineJoin="round"
                  lineCap="round"
                />
              )}

              {!!confirmedFaceInpaintTargetLines &&
                confirmedFaceInpaintTargetLines.map((confirmedFaceInpaintTargetLine, index) => (
                  <Line
                    key={index}
                    points={confirmedFaceInpaintTargetLine.points}
                    stroke={getOpacifiedColor(GREEN_RGBA, 0.5)}
                    strokeWidth={confirmedFaceInpaintTargetLine.lineWidth}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}
            </Layer>
          ) : (
            <Layer ref={layerRef}>
              <Image
                id="image-node"
                image={image}
                x={position.x}
                y={position.y}
                scaleX={imageScale.x}
                scaleY={imageScale.y}
              />
            </Layer>
          )}
          {/* Hover Layer */}
          <Layer>
            {isHovering && editorMenu === EditorMenu.faceInpaint && (
              <Circle
                x={cursorPosition.x}
                y={cursorPosition.y}
                radius={faceInpaintParams.currentLineWidth / 2}
                stroke="black"
                strokeWidth={1}
              />
            )}
            {isHovering && editorMenu === EditorMenu.fill && (
              <Circle
                x={cursorPosition.x}
                y={cursorPosition.y}
                radius={fixingParams.currentLineWidth / 2}
                stroke="black"
                strokeWidth={1}
              />
            )}
            {isHovering && editorMenu === EditorMenu.lineRemove && (
              <Circle
                x={cursorPosition.x}
                y={cursorPosition.y}
                radius={lineRemoveParams.currentLineWidth / 2}
                stroke="black"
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
