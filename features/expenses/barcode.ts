export type Bar = { width: number; filled: boolean };

const BARS = 46;

export function barcode(used: number): Bar[] {
  const widths = Array.from({ length: BARS }, (_, i) => 1 + ((i * i * 7 + i * 3) % 11) % 3);
  const total = widths.reduce((t, w) => t + w, 0);
  let start = 0;
  return widths.map((width) => {
    const middle = (start + width / 2) / total;
    start += width;
    return { width, filled: middle < used };
  });
}
