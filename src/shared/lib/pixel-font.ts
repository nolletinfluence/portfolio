const GLYPHS: Record<string, readonly string[]> = {
  N: ["XX..XX", "XXX.XX", "XXXXXX", "XXXXXX", "XX.XXX", "XX..XX", "XX..XX", "XX..XX"],
  O: [".XXXX.", "XXXXXX", "XX..XX", "XX..XX", "XX..XX", "XX..XX", "XXXXXX", ".XXXX."],
  L: ["XX....", "XX....", "XX....", "XX....", "XX....", "XX....", "XXXXXX", "XXXXXX"],
  E: ["XXXXXX", "XXXXXX", "XX....", "XXXXX.", "XXXXX.", "XX....", "XXXXXX", "XXXXXX"],
  T: ["XXXXXX", "XXXXXX", "..XX..", "..XX..", "..XX..", "..XX..", "..XX..", "..XX.."],
};

export const GLYPH_ROWS = 8;

export interface PixelCell {
  readonly col: number;
  readonly row: number;
}

export interface PixelWord {
  readonly cells: readonly PixelCell[];
  readonly cols: number;
  readonly rows: number;
}

export function layoutWord(word: string): PixelWord {
  const cells: PixelCell[] = [];
  let offset = 0;
  for (const char of word) {
    const glyph = GLYPHS[char];
    if (!glyph) throw new Error(`pixel-font: no glyph for "${char}"`);
    glyph.forEach((line, row) => {
      [...line].forEach((bit, col) => {
        if (bit === "X") cells.push({ col: offset + col, row });
      });
    });
    offset += (glyph[0]?.length ?? 0) + 1;
  }
  return { cells, cols: offset - 1, rows: GLYPH_ROWS };
}
