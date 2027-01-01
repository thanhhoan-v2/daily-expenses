/** Characters the display always has room for: 123tr456. */
export const DOT_CELLS = 8;
export const DOT_ROWS = 7;
const COLUMNS = 5;
const CELL = COLUMNS + 1;

const GLYPHS: Record<string, string> = {
  "0": "01110 10001 10001 10001 10001 10001 01110",
  "1": "00100 01100 00100 00100 00100 00100 01110",
  "2": "01110 10001 00001 00010 00100 01000 11111",
  "3": "11111 00010 00100 00010 00001 10001 01110",
  "4": "00010 00110 01010 10010 11111 00010 00010",
  "5": "11111 10000 11110 00001 00001 10001 01110",
  "6": "00110 01000 10000 11110 10001 10001 01110",
  "7": "11111 00001 00010 00100 01000 01000 01000",
  "8": "01110 10001 10001 01110 10001 10001 01110",
  "9": "01110 10001 10001 01111 00001 00010 01100",
  k: "10000 10000 10010 10100 11000 10100 10010",
  t: "01000 01000 11100 01000 01000 01001 00110",
  r: "00000 00000 10110 11001 10000 10000 10000",
};
const ALL_ON = "11111 ".repeat(DOT_ROWS).trim();

export const dotCells = (text: string) => Math.max(DOT_CELLS, text.length);
export const dotWidth = (cells: number) => cells * CELL - 1;

// Safari skips a line of length 0, so each dot is a very short one with round ends.
const dot = (x: number, y: number) => `M${x + 0.5} ${y + 0.5}h.01`;

const glyphDots = (glyph: string, cell: number) =>
  glyph
    .split(" ")
    .flatMap((row, y) => [...row].map((on, x) => (on === "1" ? dot(cell * CELL + x, y) : "")))
    .join("");

/** An SVG path with one dot per lit lamp, right aligned. Draw it with a round stroke. */
export const dotPath = (text: string, cells: number) =>
  [...text].map((char, i) => (GLYPHS[char] ? glyphDots(GLYPHS[char], cells - text.length + i) : "")).join("");

export const dotGrid = (cells: number) => Array.from({ length: cells }, (_, i) => glyphDots(ALL_ON, i)).join("");
