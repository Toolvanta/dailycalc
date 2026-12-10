// PNG share card for a countdown, drawn on a canvas in the browser. Loaded on demand.

export type CardData = { name: string; big: string; unit: string; line: string; estimated: boolean };

export async function downloadCountdownCard(data: CardData, size: "square" | "story"): Promise<void> {
  const w = 1080;
  const h = size === "square" ? 1080 : 1920;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  await document.fonts?.ready;
  const display = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";
  const body = getComputedStyle(document.documentElement).getPropertyValue("--font-body").trim() || "sans-serif";

  ctx.fillStyle = "#FFF8EE";
  ctx.fillRect(0, 0, w, h);
  // Sunrise band and half sun
  ctx.fillStyle = "#FB7185";
  ctx.fillRect(0, 0, w, 36);
  ctx.beginPath();
  ctx.arc(150, 36, 70, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = "#A3411F";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (i / 4);
    ctx.beginPath();
    ctx.moveTo(150 + Math.cos(a) * 95, 36 + Math.sin(a) * 95);
    ctx.lineTo(150 + Math.cos(a) * 130, 36 + Math.sin(a) * 130);
    ctx.stroke();
  }

  const cx = w / 2;
  const mid = h / 2;
  ctx.textAlign = "center";
  ctx.fillStyle = "#3A2328";
  ctx.font = `600 64px ${display}`;
  wrap(ctx, data.name, cx, mid - 260, w - 160, 76);
  ctx.font = `800 300px ${display}`;
  ctx.fillText(data.big, cx, mid + 90);
  ctx.font = `600 64px ${display}`;
  ctx.fillText(data.unit, cx, mid + 180);
  ctx.fillStyle = "#6E5A5E";
  ctx.font = `400 44px ${body}`;
  wrap(ctx, data.line, cx, mid + 290, w - 160, 56);
  if (data.estimated) {
    ctx.fillStyle = "#9A5B00";
    ctx.font = `600 36px ${body}`;
    ctx.fillText("Estimated, depends on moon sighting", cx, mid + 420);
  }
  ctx.fillStyle = "#A3411F";
  ctx.font = `600 38px ${body}`;
  ctx.fillText("toolvanta-dailycalc.netlify.app", cx, h - 80);

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `countdown-${size === "square" ? "1080x1080" : "1080x1920"}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(/\s+/);
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
