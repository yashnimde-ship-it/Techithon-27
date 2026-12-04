/**
 * The reference page is laid out on a 1354 px-wide canvas and scales with the viewport.
 * v(px) converts a measured reference pixel value to vw so every position/size matches at any width.
 * t(px, min) is the same for small text, with a readable floor on phones.
 */
export const v = (px: number) => `${(px / 13.54).toFixed(3)}vw`;
export const t = (px: number, min: number) => `max(${min}px, ${(px / 13.54).toFixed(3)}vw)`;
