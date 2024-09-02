import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef, useState } from "react";
import { Image, Layer, Rect, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import useImage from "use-image";
import { CropRequest } from "../../requests/crop-request";
import {
  accessTokenState,
  leftSideMenuState,
  mainContentWidthState,
  operationHistoriesState,
  rightSideMenuState,
  submittingState,
} from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR, EditorMenu } from "../../types/const";
import Loading from "../common/loading";

const CropToolContent = () => {
  const accessToken = useRecoilValue(accessTokenState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [isImageLoaded, setIsImageLoaded] = useState<boolean>(false);
  const setOperationHistories = useSetRecoilState(operationHistoriesState);
  const setIsOpenRightSideMenu = useSetRecoilState(rightSideMenuState);
  const [submitting, setSubmitting] = useRecoilState(submittingState);

  const handleOnClickUploadImageBtn = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileLimit = 1024 * 1024 * 5;
    const files = e.currentTarget.files;
    if (!files || files?.length === 0) return;
    const file = files[0];
    if (file.size > fileLimit) {
      alert("5MB以下のファイルを選択してください");
      return;
    }
    setOriginalImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setIsImageLoaded(true);
  };

  const handleOperateCrop = async (cropTargetRect: number[] | null) => {
    if (!originalImage) return;
    setSubmitting(true);
    await CropRequest.create(accessToken, originalImage, cropTargetRect).then((croppedImageUrl) => {
      setOperationHistories((prev) => [
        ...prev,
        {
          id: (prev.length + 1).toString(),
          contentUrl: croppedImageUrl,
          operation: EditorMenu.crop,
          createdAt: new Date().toISOString(),
        },
      ]);
      setIsOpenRightSideMenu(true);
    });
    setSubmitting(false);
  };

  return (
    <Fragment>
      {submitting ? (
        <Box sx={{ width: "100%", height: 300 }}>
          <Loading />
        </Box>
      ) : (
        <Fragment>
          <Button component="label" variant="contained" tabIndex={-1}>
            <input
              type="file"
              multiple={false}
              accept=".jpg, .jpeg, .png"
              onClick={(e: React.MouseEvent<HTMLInputElement>) => {
                (e.target as HTMLInputElement).value = "";
              }}
              onChange={handleOnClickUploadImageBtn}
            />
          </Button>
          {previewUrl && isImageLoaded && <ImageEditor url={previewUrl} operateCrop={handleOperateCrop} />}
        </Fragment>
      )}
    </Fragment>
  );
};

export default CropToolContent;

const ImageEditor: React.FC<{
  url: string;
  operateCrop: (rect: number[] | null) => void;
}> = ({ url, operateCrop }) => {
  const BLUE_RGBA = [0, 0, 255, 1];
  const stageRef = useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isOpenLeftSideMenu = useRecoilValue(leftSideMenuState);
  const isOpenRightSideMenu = useRecoilValue(rightSideMenuState);
  const mainContentWidthValue = useRecoilValue(mainContentWidthState);

  const [scale, setScale] = useState({ x: 1, y: 1 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [cropTargetRect, setCropTargetRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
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

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    setIsDrawing(true);
    setCropTargetRect({ x: pos.x, y: pos.y, width: 0, height: 0 });
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || !cropTargetRect) return;
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    const width = pos.x - cropTargetRect.x;
    const height = pos.y - cropTargetRect.y;

    setCropTargetRect({
      ...cropTargetRect,
      width,
      height,
    });
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const getOpacifiedColor = (rgba: number[], opacity: number) => {
    return `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${opacity})`;
  };

  const handleOperateCrop = () => {
    const rect = cropTargetRect
      ? [cropTargetRect.x, cropTargetRect.y, cropTargetRect.width, cropTargetRect.height]
      : null;
    operateCrop(rect);
  };

  return (
    <Fragment>
      <Button sx={{ mx: 1 }} onClick={handleOperateCrop} variant="contained" color="primary" tabIndex={-1}>
        切り抜き実行
      </Button>
      <Box
        mt={2}
        height={540}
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
