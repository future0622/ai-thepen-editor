import Box from "@mui/material/Box";
import { useEffect, useRef, useState } from "react";
import { Image, Layer, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import useImage from "use-image";
import { leftSideMenuState, mainContentWidthState, rightSideMenuState } from "../../states/global-state";
import { CANVAS_BACKGROUND_COLOR } from "../../types/const";

const OutputImageCanvas: React.FC<{
  url: string;
}> = ({ url }) => {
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
        <Stage ref={stageRef} width={stageSize.width} height={stageSize.height}>
          <Layer>
            <Image image={image} x={position.x} y={position.y} scaleX={imageScale.x} scaleY={imageScale.y} />
          </Layer>
        </Stage>
      </Box>
    </Fragment>
  );
};

export default OutputImageCanvas;
