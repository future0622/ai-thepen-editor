import Box from "@mui/material/Box";
import { useEffect, useRef, useState } from "react";
import { Image, Layer, Stage } from "react-konva";
import { Fragment } from "react/jsx-runtime";
import useImage from "use-image";
import { CANVAS_BACKGROUND_COLOR } from "../../types/const";

const OutputImageCanvas: React.FC<{
  url: string;
}> = ({ url }) => {
  const stageRef = useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageScale, setImageScale] = useState({ x: 1, y: 1 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [image] = useImage(url);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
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

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageSize]);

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
