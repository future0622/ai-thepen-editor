export const DrawUtil = {
  getOpacifiedColor(rgba: number[], opacity: number): string {
    return `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${opacity})`;
  },
};
