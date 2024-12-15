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
};
