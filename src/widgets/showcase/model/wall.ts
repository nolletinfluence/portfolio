export interface WallGroup {
  readonly title: string;
  readonly items: readonly string[];
}

export async function drawWall(groups: readonly WallGroup[], phone: boolean): Promise<HTMLCanvasElement> {
  const width = phone ? 1000 : 1900;
  const size = phone ? 92 : 148;
  const label = phone ? 34 : 44;
  const face = getComputedStyle(document.body).fontFamily;
  const itemFont = `600 ${size}px ${face}`;
  const labelFont = `500 ${label}px ${face}`;
  await Promise.allSettled([
    document.fonts.load(itemFont, "Go"),
    document.fonts.load(labelFont, groups.map((group) => group.title).join("")),
  ]);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("wall: no 2d context");
  const useItem = () => {
    ctx.font = itemFont;
    ctx.letterSpacing = `${-size * 0.045}px`;
  };

  canvas.width = width;
  useItem();
  const gap = size * 0.42;
  const words: { text: string; x: number; y: number; title: boolean }[] = [];
  let y = 0;
  for (const group of groups) {
    words.push({ text: group.title, x: 0, y: y + label, title: true });
    y += label + size * 0.98;
    let x = 0;
    for (const text of group.items) {
      const advance = ctx.measureText(text).width;
      if (x && x + advance > width) {
        x = 0;
        y += size * 1.02;
      }
      words.push({ text, x, y, title: false });
      x += advance + gap;
    }
    y += size * 0.62;
  }

  canvas.height = Math.ceil(y - size * 0.3);
  for (const word of words) {
    if (word.title) {
      ctx.font = labelFont;
      ctx.letterSpacing = "0px";
      ctx.fillStyle = "#a39f95";
    } else {
      useItem();
      ctx.fillStyle = "#f4f1ea";
    }
    ctx.fillText(word.text, word.x, word.y);
  }
  return canvas;
}
