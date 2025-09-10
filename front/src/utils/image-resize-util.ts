// Canvas の最大サイズ制限（多くのブラウザで32767px）
const CANVAS_MAX_SIZE = 32767;

/**
 * ImageBitmapを使用して画像をリサイズする
 * @param file - リサイズ対象のファイル
 * @param maxWidth - 最大幅（デフォルト: CANVAS_MAX_SIZE）
 * @param maxHeight - 最大高さ（デフォルト: CANVAS_MAX_SIZE）
 * @returns リサイズされたImageBitmap、またはリサイズが不要な場合は元のファイル
 */
export async function resizeWithImageBitmap(
  file: File,
  maxWidth: number = CANVAS_MAX_SIZE,
  maxHeight: number = CANVAS_MAX_SIZE,
): Promise<{ resizedFile: File; needsResize: boolean }> {
  const img = await createImageBitmap(file);

  // アスペクト比を保持して新しいサイズを計算
  let width = img.width;
  let height = img.height;
  const needsResize = width > maxWidth || height > maxHeight;

  if (needsResize) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);

    // リサイズされたImageBitmapを作成
    const resized = await createImageBitmap(img, {
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: "high",
    });

    // ImageBitmapをCanvasに描画してBlobに変換
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context not available");
    }

    ctx.drawImage(resized, 0, 0);

    // Blobに変換してFileオブジェクトを作成
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error("Failed to create blob from canvas");
        }
        const resizedFile = new File([blob], file.name, {
          type: file.type,
          lastModified: Date.now(),
        });
        resolve({ resizedFile, needsResize: true });
      }, file.type);
    });
  }

  // リサイズが不要な場合は元のファイルを返す
  return { resizedFile: file, needsResize: false };
}
