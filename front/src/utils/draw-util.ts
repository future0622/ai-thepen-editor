import Konva from "konva";

export const DrawUtil = {
  getOpacifiedColor(rgba: number[], opacity: number): string {
    return `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${opacity})`;
  },
  getScaledXYPointsFromImageScale(
    points: number[],
    imagePosition: { x: number; y: number },
    imageScale: { x: number; y: number },
  ): number[] {
    return points.map(
      (point, index) =>
        index % 2 === 0
          ? point / imageScale.x - imagePosition.x / imageScale.x // X座標
          : point / imageScale.y - imagePosition.y / imageScale.y, // Y座標
    );
  },
  createTempStage(imageWidth: number, imageHeight: number): Konva.Stage {
    const hiddenContainer = document.createElement("div");
    hiddenContainer.style.display = "none";
    document.body.appendChild(hiddenContainer);

    return new Konva.Stage({
      width: imageWidth,
      height: imageHeight,
      container: hiddenContainer,
    });
  },
  getAlphaCoordinates(canvas: HTMLCanvasElement, imageData: ImageData): number[] {
    const data = imageData.data;
    const pixelCoordinates: number[] = [];
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const index = (y * canvas.width + x) * 4;
        const alpha = data[index + 3]; // アルファ値を取得

        if (alpha > 0) {
          // 非透明ピクセル
          pixelCoordinates.push(x, y);
        }
      }
    }
    return pixelCoordinates;
  },
};
