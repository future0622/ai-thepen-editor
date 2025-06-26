export const FileUtil = {
  dataURLToBlob(dataURL: string): Blob {
    const [header, base64] = dataURL.split(",");
    const mimeType = header.match(/:(.*?);/)?.[1] || "application/octet-stream";
    const binary = atob(base64);
    const array = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      array[i] = binary.charCodeAt(i);
    }

    return new Blob([array], { type: mimeType });
  },
  dataURLToFile(dataURL: string, fileName: string): File {
    const blob = this.dataURLToBlob(dataURL);
    return new File([blob], fileName, { type: blob.type });
  },

  async isPngFile(file: File): Promise<boolean> {
    const arrayBuffer = await file.slice(0, 8).arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return pngSignature.every((byte, index) => uint8Array[index] === byte);
  },
};
