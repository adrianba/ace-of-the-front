import { WIDTH, HEIGHT, WATERLINE, GATE_RADIUS, groundHeight } from "./engine.mjs";

function shape(ctx, color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function oval(ctx, color, x, y, rx, ry) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawJet(ctx, hornet, livery, armored, clock) {
  const dark = "#192e3e";
  const paint = livery || (hornet ? "#879daa" : armored ? "#73533e" : "#c58447");
  const plume = 14 + 3 * Math.sin(clock * 46);
  for (const y of hornet ? [-3, 3] : [0]) {
    shape(ctx, "#ff672dc9", -29, y - 4, -35 - plume, y, -29, y + 4);
    shape(ctx, "#ffe89c", -30, y - 2, -30 - plume, y, -30, y + 2);
    ctx.fillStyle = dark;
    ctx.fillRect(-33, y - 3, 8, 6);
  }
  if (hornet) {
    shape(ctx, dark, -30, -1, -36, -21, -29, -21, -12, -4, -25, -4, -12, -14, -4, -14, 5, -4);
    shape(ctx, paint, -26, -3, -24, -22, -17, -22, -5, -3);
    shape(ctx, "#304d68", -24, -21, -17, -21, -14, -16, -24, -16);
    shape(ctx, "#f4cc60", -22, -15, -17, -15, -21, -11, -17, -11, -23, -6, -21, -10, -24, -10);
    shape(ctx, dark, -29, -5, 12, -8, 31, -4, 45, 1, 24, 5, 3, 9, -30, 6);
    shape(ctx, paint, -28, -4, 15, -7, 42, 1, 17, 3, -28, 3);
    shape(ctx, "#dce5dc", -24, 4, 40, 1, 4, 7);
    shape(ctx, "#394e5d", -10, 0, 13, -2, 6, 8, -19, 15, -24, 14);
    shape(ctx, "#b1c0c4", -9, 1, 10, -1, -8, 8, -22, 13);
    shape(ctx, dark, -26, 0, -40, 7, -30, 8, -14, 2);
    ctx.fillStyle = "#d9e5ec";
    ctx.fillRect(-26, 13, 13, 2);
    ctx.fillRect(-21, -2, 11, 2);
    oval(ctx, dark, -16, -1, 3, 3);
    shape(ctx, "#f9f2de", -16, -4, -15, -2, -13, -2, -15, 0, -14, 1, -16, 0, -18, 1, -17, -1, -19, -2, -17, -2);
  } else {
    shape(ctx, dark, -31, -3, -35, -23, -29, -23, -8, -5, 14, -6, 33, -4, 33, 4, 7, 8, -30, 6);
    shape(ctx, paint, -29, -3, -33, -21, -29, -21, -8, -4, 31, -3, 31, 3, -29, 4);
    shape(ctx, "#58603f", -11, -4, -1, -5, 3, 4, -8, 4, -19, -2);
    shape(ctx, "#eee0b6", -26, 5, 31, 3, 5, 7);
    shape(ctx, dark, 31, -3, 41, 0, 31, 3);
    shape(ctx, dark, -25, 3, 12, 0, -21, 16);
    shape(ctx, paint, -23, 4, 6, 2, -20, 14);
    shape(ctx, "#454b35", -23, 4, -13, 4, -20, 11);
    shape(ctx, dark, -30, 0, -39, 8, -31, 8, -19, 3);
    for (const [i, color] of ["#c5352b", "#fdf4da", "#172532"].entries()) {
      ctx.fillStyle = color;
      ctx.fillRect(-31, -17 + i * 2, 7, 2);
    }
    shape(ctx, "#fff3d0", -22, 0, -14, -4, -14, 4);
    shape(ctx, "#42835e", -20, 0, -15, -2, -15, 2);
    if (livery || armored) {
      ctx.fillStyle = livery ? "#ffda71" : "#eceddf";
      ctx.fillRect(-27, -5, 2, 9);
      ctx.fillRect(-24, -5, 2, 9);
    }
  }
  shape(ctx, dark, 1, -5, 9, -12, 17, -12, 26, -5);
  shape(ctx, "#65aabc", 6, -6, 10, -10, 16, -10, 22, -6);
  shape(ctx, "#fff1bf", 13, -10, 17, -10, 22, -6, 19, -6);
}

export function drawGate(ctx, gate) {
  ctx.save();
  ctx.translate(gate.x, gate.y);
  for (const [width, color] of [[7, "#124a5d"], [3, "#7afff2"]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, GATE_RADIUS, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = "#134454";
  ctx.fillRect(-18, -53, 36, 14);
  ctx.fillStyle = "#96fff7";
  ctx.font = "bold 11px monospace";
  ctx.textAlign = "center";
  ctx.fillText("+150", 0, -42);
  ctx.restore();
}

const skies = [
  ["#407995", "#ffd08d", "#ffb170"], ["#387c98", "#c8ece5", "#fad898"],
  ["#796486", "#ffc094", "#f8935e"], ["#534769", "#ffa779", "#e98c51"],
  ["#617e8e", "#ffdbad", "#ef9566"], ["#755c82", "#ffc592", "#ff8757"],
  ["#545e87", "#efb396", "#de8379"], ["#453853", "#f5976c", "#ce5845"],
];

function derrick(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#613f39";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(0, -77);
  ctx.lineTo(18, 0);
  for (let i = 1; i <= 4; i += 1) {
    ctx.moveTo(-i * 4, -77 + i * 17);
    ctx.lineTo(i * 4, -77 + i * 17);
    ctx.lineTo(-(i - 1) * 4, -94 + i * 17);
  }
  ctx.stroke();
  ctx.fillStyle = "#613f39";
  ctx.fillRect(-7, -76, 14, 5);
  ctx.fillRect(43, -50, 5, 50);
  shape(ctx, "#da4b27", 39, -51, 48, -84, 49, -64, 55, -72, 51, -50);
  shape(ctx, "#ffea80", 42, -51, 47, -69, 49, -51);
  ctx.beginPath();
  ctx.moveTo(45, -76);
  ctx.bezierCurveTo(39, -113, 103, -163, 250, -177);
  ctx.bezierCurveTo(219, -140, 127, -115, 105, -117);
  ctx.quadraticCurveTo(51, -97, 45, -76);
  const smoke = ctx.createLinearGradient(44, 0, 250, 0);
  smoke.addColorStop(0, "#392b3bd9");
  smoke.addColorStop(1, "#40364900");
  ctx.fillStyle = smoke;
  ctx.fill();
  ctx.restore();
}

export function drawDesert(ctx, scroll, terrain, level) {
  const [sky, haze, horizon] = skies[(level - 1) % skies.length];
  const gradient = ctx.createLinearGradient(0, 0, 0, 490);
  gradient.addColorStop(0, sky);
  gradient.addColorStop(0.68, haze);
  gradient.addColorStop(1, horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const sunY = 133 + (level % 4) * 36;
  const glow = ctx.createRadialGradient(816, sunY, 49, 816, sunY, 198);
  glow.addColorStop(0, "#fff29fa6");
  glow.addColorStop(1, "#ffbc5a00");
  ctx.fillStyle = glow;
  ctx.fillRect(614, sunY - 200, 400, 400);
  oval(ctx, "#fff1bb", 816, sunY, 56, 56);
  for (let i = 0; i < 13; i += 1) {
    const x = ((i * 367 - scroll * 0.1) % 1620 + 1620) % 1620 - 390;
    const y = 76 + (i * 107) % 235;
    shape(ctx, "#fff2d14d", x, y, x + 218, y - 8, x + 398, y - 4, x + 130, y + 2);
  }
  const gulf = terrain === "gulf";
  const canyon = terrain === "wadi";
  const distance = scroll * 0.19;
  for (let i = -1; i <= 6; i += 1) {
    const x = i * 240 - distance % 240;
    const index = i + Math.floor(distance / 240);
    const y = 413 - (canyon ? 92 : 34) + 26 * Math.sin(index * 4);
    const ledge = 24 + 35 * Math.cos(index * 3.7);
    shape(ctx, canyon ? "#a25449" : "#ae69467a", x - 140, 466, x - 44, y + 36, x - 31, y,
      x + ledge, y - 5, x + ledge + 14, y + 32, x + 180, 466);
    shape(ctx, "#62394a42", x + ledge, y - 5, x + ledge + 14, y + 32, x + 180, 466, x + 9, 466);
  }
  ctx.fillStyle = gulf ? "#387986" : "#c7814d";
  ctx.fillRect(0, 442, WIDTH, HEIGHT - 442);
  if (gulf) {
    for (let i = 0; i < 75; i += 1) {
      const x = ((i * 179 - scroll * 0.6) % 1200 + 1200) % 1200 - 80;
      ctx.fillStyle = "#ffe4a470";
      ctx.fillRect(x, 448 + i * 23 % 163, 15 + i % 45, 2);
    }
    for (let x = 0; x < WIDTH + 520; x += 520) {
      const sx = x - scroll * 0.34 % 520;
      shape(ctx, "#364652", sx, 465, sx + 150, 465, sx + 128, 481, sx + 17, 481);
      ctx.fillStyle = "#e1c9a6";
      ctx.fillRect(sx + 22, 447, 37, 18);
      ctx.fillRect(sx + 35, 437, 8, 12);
      ctx.fillRect(sx + 94, 449, 3, 17);
    }
    ctx.fillStyle = "#ffedb3";
    ctx.fillRect(0, WATERLINE, WIDTH, 3);
  } else {
    const offset = scroll * 0.44;
    for (let i = Math.floor(offset / 375); i * 375 - offset < WIDTH + 220; i += 1) {
      const ridge = i * 375 - offset;
      if (terrain === "oilfield" && i % 3 !== 1) derrick(ctx, ridge, 451);
      const peak = ridge + 87 + 44 * Math.sin(i * 7);
      const high = 423 - 22 * Math.cos(i * 2.1);
      ctx.fillStyle = "#e9a95d";
      ctx.beginPath();
      ctx.moveTo(ridge - 205, 510);
      ctx.quadraticCurveTo(peak - 50, high + 5, peak, high);
      ctx.quadraticCurveTo(peak + 50, high, ridge + 279, 510);
      ctx.fill();
      ctx.fillStyle = "#ac5c39";
      ctx.beginPath();
      ctx.moveTo(peak, high);
      ctx.quadraticCurveTo(peak + 50, high, ridge + 279, 510);
      ctx.lineTo(peak - 97, 510);
      ctx.quadraticCurveTo(peak - 18, high + 52, peak, high);
      ctx.fill();
    }
  }
  const sand = ctx.createLinearGradient(0, 460, 0, HEIGHT);
  sand.addColorStop(0, canyon ? "#b65a39" : "#f7bb64");
  sand.addColorStop(1, canyon ? "#552c32" : "#934130");
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  for (let x = 0; x <= WIDTH; x += 4) {
    const y = groundHeight(scroll + x, terrain);
    ctx.lineTo(x, y === WATERLINE ? HEIGHT + 8 : y);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 28; i += 1) {
    const x = i * 52 - scroll % 52;
    const y = groundHeight(scroll + x, terrain);
    shape(ctx, "#5f29261f", x, y + 9, x - 117, HEIGHT, x - 82, HEIGHT);
  }
  ctx.strokeStyle = "#ffdd8d";
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 0; x <= WIDTH; x += 4) ctx.lineTo(x, groundHeight(scroll + x, terrain));
  ctx.stroke();
  ctx.restore();
}
