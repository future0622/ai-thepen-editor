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
};
