import { atom } from "recoil";

export interface ColorGeneratingParams {
  customPalette: string;
  referenceImage: File | null;
}

export const colorGeneratingParamsState = atom<ColorGeneratingParams>({
  key: "colorGeneratingParamsState",
  default: {
    customPalette: "#FFFFFF,#787979,#E98A8B,#87CEEB,#98FB98",
    referenceImage: null,
  },
});
