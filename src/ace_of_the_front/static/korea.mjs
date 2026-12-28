import { WIDTH, HEIGHT, WATERLINE, groundHeight, treeAt } from "./engine.mjs";

function shape(ctx, color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function star(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const size = i % 2 ? radius * 0.4 : radius;
    const px = x + Math.cos(angle) * size;
    const py = y + Math.sin(angle) * size;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawKoreanJet(ctx, sabre, livery, armored, clock) {
  const dark = "#263c4b";
  const paint = livery || (sabre ? "#c8d3d0" : armored ? "#7e8d8b" : "#a7b6b3");
  shape(ctx, "#dce9e580", -35, -2, -46 - 3 * Math.sin(clock * 10), 0, -35, 3);
  if (sabre) {
    shape(ctx, dark, -30, -2, -34, -22, -27, -22, -12, -4);
    shape(ctx, paint, -29, -4, -31, -20, -27, -20, -14, -4);
    shape(ctx, "#d4ae38", -31, -19, -27, -19, -24, -15, -30, -15);
    shape(ctx, dark, -34, -2, -21, -6, 16, -7, 33, -4, 39, 0, 34, 5, 6, 8, -31, 5);
    shape(ctx, paint, -32, -2, -20, -5, 16, -6, 32, -3, 37, 0, 23, 2, -31, 3);
    shape(ctx, "#edf2e8", -26, 3, 36, 1, 25, 5, 1, 7);
    shape(ctx, "#c8a83c", -23, -5, -18, -5, -18, 5, -23, 4);
    shape(ctx, "#3c5867", -7, -5, -1, -12, 9, -12, 18, -5);
    shape(ctx, "#9ac4ce", -3, -6, 1, -10, 8, -10, 14, -6);
    shape(ctx, dark, -8, 2, 15, 0, -6, 14, -24, 15);
    shape(ctx, paint, -7, 3, 10, 2, -8, 12, -20, 13);
    shape(ctx, "#d8b63e", -17, 10, -11, 8, -7, 8, -12, 12);
    ctx.fillStyle = "#304e68";
    ctx.fillRect(-18, -2, 14, 4);
    star(ctx, -11, 0, 4, "#f5f2e4");
    ctx.fillStyle = dark;
    ctx.fillRect(35, -2, 4, 4);
  } else {
    shape(ctx, dark, -32, -2, -35, -21, -29, -21, -11, -4);
    shape(ctx, paint, -31, -4, -33, -19, -29, -19, -14, -4);
    star(ctx, -28, -14, 4, "#b33e38");
    shape(ctx, dark, -34, -3, -18, -6, 16, -7, 32, -4, 38, 0, 32, 5, 5, 8, -32, 5);
    shape(ctx, paint, -32, -3, -17, -5, 17, -5, 33, -2, 36, 0, 24, 3, -30, 3);
    shape(ctx, "#dbe4dc", -26, 3, 33, 2, 22, 6, 0, 7);
    shape(ctx, "#3a5360", -4, -5, 2, -13, 11, -12, 19, -5);
    shape(ctx, "#a9ccd0", 0, -6, 3, -11, 10, -10, 15, -6);
    shape(ctx, dark, -6, 3, 14, 1, -8, 15, -25, 16);
    shape(ctx, paint, -6, 4, 9, 3, -9, 13, -21, 14);
    star(ctx, -17, 0, 5, "#a53231");
    ctx.fillStyle = "#263c4b";
    ctx.fillRect(34, -3, 4, 6);
    if (livery || armored) {
      ctx.fillStyle = "#f4e3b2";
      ctx.fillRect(-25, -5, 2, 9);
    }
  }
}

export function drawKorea(ctx, scroll, terrain, level) {
  const skies = [
    ["#496e89", "#c5dbe0", "#f2dfc3"],
    ["#536784", "#bacfda", "#e7d4be"],
    ["#547c91", "#d0e0df", "#f4dcc1"],
    ["#655f7c", "#c3c9d4", "#eacbb7"],
  ];
  const [top, middle, horizon] = skies[(level - 1) % skies.length];
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, top);
  sky.addColorStop(0.65, middle);
  sky.addColorStop(1, horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#fff2d6aa";
  ctx.beginPath();
  ctx.arc(840, 135, 47, 0, Math.PI * 2);
  ctx.fill();
  for (let layer = 0; layer < 2; layer += 1) {
    const offset = scroll * (0.12 + layer * 0.16);
    const start = Math.floor(offset / 260) - 1;
    for (let i = start; i < start + 7; i += 1) {
      const x = i * 260 - offset;
      const peak = 300 + layer * 55 + 35 * Math.sin(i * 3.8);
      shape(ctx, layer ? "#718b96" : "#9eafb8", x - 210, 495, x, peak, x + 215, 495);
      shape(ctx, layer ? "#637f8d" : "#849aa8", x, peak, x + 215, 495, x + 45, 495);
      shape(ctx, "#e5ebdf", x - 50, peak + 47, x, peak, x + 53, peak + 47,
        x + 18, peak + 31, x + 5, peak + 41, x - 10, peak + 29);
    }
  }
  const coast = terrain === "korea-coast";
  ctx.fillStyle = coast ? "#577f94" : "#a9bec1";
  ctx.fillRect(0, 454, WIDTH, HEIGHT - 454);
  ctx.strokeStyle = coast ? "#d4e4df99" : "#eef3e5aa";
  ctx.lineWidth = 2;
  for (let i = 0; i < 20; i += 1) {
    const x = ((i * 193 - scroll * 0.4) % 1200 + 1200) % 1200 - 50;
    const y = 465 + (i * 29) % 130;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 25 + i % 35, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#dce3d6";
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  for (let x = 0; x <= WIDTH; x += 3) {
    const y = groundHeight(scroll + x, terrain);
    ctx.lineTo(x, y === WATERLINE ? HEIGHT : y);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.fill();
  ctx.strokeStyle = "#f5f5e9";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= WIDTH; x += 3) {
    const y = groundHeight(scroll + x, terrain);
    if (x === 0 || y === WATERLINE) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const start = Math.floor(scroll / 155) - 1;
  for (let i = start; i < start + 10; i += 1) {
    const tree = treeAt(i, terrain);
    if (!tree) continue;
    const x = tree.x - scroll;
    ctx.fillStyle = "#465951";
    ctx.fillRect(x - 3, tree.ground - 18, 6, 20);
    shape(ctx, "#365b58", x - 17, tree.ground - 6, x, tree.ground - tree.height, x + 17, tree.ground - 6);
    shape(ctx, "#e9efdf", x - 10, tree.ground - tree.height * 0.58, x, tree.ground - tree.height,
      x + 11, tree.ground - tree.height * 0.58, x + 2, tree.ground - tree.height * 0.67);
  }
}
