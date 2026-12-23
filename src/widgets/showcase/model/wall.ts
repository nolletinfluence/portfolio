import type { Tone } from "@entities/project";

export interface WallGroup {
  readonly title: string;
  readonly items: readonly string[];
}

export interface Plate {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly loose: boolean;
}

export interface Wall {
  readonly canvas: HTMLCanvasElement;
  readonly plates: readonly Plate[];
}

interface Draft {
  readonly text: string;
  readonly column: number;
  readonly row: number;
  readonly columns: number;
  readonly tone: Tone | null;
}

const TONES: readonly Tone[] = [
  { bg: "#ffd23f", ink: "#0a0a0a" },
  { bg: "#3f66ea", ink: "#ffffff" },
  { bg: "#ff4d1f", ink: "#0a0a0a" },
  { bg: "#dfe4ec", ink: "#0d1b33" },
];
const LABEL_ROWS = 4;
const TALLEST = 16;
const SHORTEST = 6;

export async function drawWall(
  groups: readonly WallGroup[],
  [columns, rows]: readonly [number, number],
  cell: readonly [width: number, height: number],
): Promise<Wall> {
  const [cellWidth, cellHeight] = cell;
  const face = getComputedStyle(document.body).fontFamily;
  const itemFont = (size: number) => `600 ${size}px ${face}`;
  const labelFont = `500 ${cellHeight * 2.1}px ${face}`;
  await Promise.allSettled([
    document.fonts.load(itemFont(80), "Go"),
    document.fonts.load(labelFont, groups.map((group) => group.title).join("")),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(columns * cellWidth);
  canvas.height = Math.round(rows * cellHeight);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("wall: no 2d context");

  const useItem = (tall: number) => {
    const size = tall * cellHeight * 0.62;
    ctx.font = itemFont(size);
    ctx.letterSpacing = `${-size * 0.035}px`;
    return size;
  };
  const arrange = (tall: number) => {
    const size = useItem(tall);
    const drafts: Draft[] = [];
    let row = 0;
    groups.forEach((group, g) => {
      drafts.push({ text: group.title, column: 0, row, columns, tone: null });
      row += LABEL_ROWS;
      let column = 0;
      for (const text of group.items) {
        const wide = Math.ceil((ctx.measureText(text).width + size * 0.8) / cellWidth);
        if (column && column + wide > columns) {
          column = 0;
          row += tall + 1;
        }
        drafts.push({ text, column, row, columns: wide, tone: TONES[g % TONES.length] ?? null });
        column += wide + 1;
      }
      row += tall + 1;
    });
    return { drafts, used: row };
  };

  let tall = TALLEST;
  while (tall > SHORTEST && arrange(tall).used > rows) tall--;
  const { drafts } = arrange(tall);

  const plates = drafts.map(({ text, column, row, columns: wide, tone }): Plate => {
    const x = column * cellWidth;
    const y = row * cellHeight;
    const width = wide * cellWidth;
    const height = (tone ? tall : LABEL_ROWS) * cellHeight;
    ctx.textBaseline = "middle";
    if (tone) {
      ctx.fillStyle = tone.bg;
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, height * 0.2);
      ctx.fill();
      ctx.fillStyle = tone.ink;
      useItem(tall);
      ctx.textAlign = "center";
      ctx.fillText(text, x + width / 2, y + height * 0.53);
    } else {
      ctx.font = labelFont;
      ctx.letterSpacing = "0px";
      ctx.fillStyle = "#a39f95";
      ctx.textAlign = "left";
      ctx.fillText(text, x, y + height * 0.5);
    }
    return {
      text,
      x: column / columns,
      y: row / rows,
      width: wide / columns,
      height: (tone ? tall : LABEL_ROWS - 1) / rows,
      loose: tone !== null,
    };
  });
  return { canvas, plates };
}
