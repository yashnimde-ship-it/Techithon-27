"use client";

import imageCompression from "browser-image-compression";

export type PreparedImage = { full: File; thumb: File; width: number; height: number };

const toWebp = (file: File, maxEdge: number, maxMB: number) =>
  imageCompression(file, {
    maxWidthOrHeight: maxEdge,
    maxSizeMB: maxMB,
    fileType: "image/webp",
    initialQuality: 0.82,
    useWebWorker: true,
  });

/** Compress on the phone before upload: ~1600px full (≤400 KB) + ~480px thumb (≤60 KB). */
export async function prepareImage(file: File): Promise<PreparedImage> {
  const full = await toWebp(file, 1600, 0.4);
  const thumb = await toWebp(full, 480, 0.06);
  const bitmap = await createImageBitmap(full);
  const { width, height } = bitmap;
  bitmap.close();
  return {
    full: new File([full], "full.webp", { type: "image/webp" }),
    thumb: new File([thumb], "thumb.webp", { type: "image/webp" }),
    width,
    height,
  };
}
