import { WIDTH, HEIGHT, WATERLINE, groundHeight, treeAt } from "./engine.mjs";

function polygon(ctx, color, ...points) {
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

export function drawMonoplane(ctx, spitfire, livery, armored, clock) {
  const paint = livery || (spitfire ? "#526749" : armored ? "#444d54" : "#5c7479");
  const camo = spitfire ? "#957650" : "#40545c";
  const trim = spitfire ? "#d2e4db" : "#f1bf4b";
  ctx.strokeStyle = "#24383b";
  ctx.lineWidth = 1.2;
  if (spitfire) {
    oval(ctx, paint, -31, -6, 5, 10);
    polygon(ctx, paint, -31, -15, -22, -4, -32, -3);
    polygon(ctx, "#b95440", -34, -12, -32, -14, -32, -4, -34, -4);
    oval(ctx, camo, 3, -5, 14, 5);
  } else {
    polygon(ctx, paint, -36, -1, -38, -17, -30, -16, -22, -2);
    polygon(ctx, trim, -38, -17, -30, -16, -29, -13, -37, -14);
    polygon(ctx, camo, -6, -4, -1, -11, 11, -10, 17, 0);
  }
  oval(ctx, "#314848", -30, 1, 10, 2);
  polygon(ctx, paint, -36, 0, -9, -6, 22, -7, 32, -4, 33, 4, 23, 8, 2, 8, -15, 4);
  ctx.stroke();
  polygon(ctx, "#b9c9c2", -28, 2, 4, 4, 31, 3, 24, 7, 1, 7);
  polygon(ctx, camo, 10, -6, 20, -6, 15, 2, 5, 3);
  polygon(ctx, trim, 26, -6, 32, -4, 32, 4, 26, 6);
  polygon(ctx, "#34474b", 32, -5, 40, 0, 32, 5);
  if (spitfire) {
    oval(ctx, "#263f47", -5, -7, 10, 7);
    oval(ctx, "#8db6be", -4, -8, 8, 5);
    oval(ctx, "#3e4038", -7, -7, 3, 4);
    oval(ctx, "#f0e5b8", -19, 0, 5.3, 5.3);
    oval(ctx, "#2a5069", -19, 0, 4.3, 4.3);
    oval(ctx, "#f6eed9", -19, 0, 2.8, 2.8);
    oval(ctx, "#b44134", -19, 0, 1.8, 1.8);
    ctx.save();
    ctx.rotate(-0.28);
    oval(ctx, "#334a3f", 0, 7, 17, 5);
    oval(ctx, paint, 1, 6, 16, 4);
    oval(ctx, "#a3865c", -7, 7, 6, 2.8);
    ctx.restore();
  } else {
    polygon(ctx, "#374a4f", -15, -5, -11, -14, 0, -14, 6, -6);
    polygon(ctx, "#aacbd0", -12, -7, -10, -12, -6, -12, -6, -7);
    polygon(ctx, "#83a9b3", -4, -12, 0, -12, 4, -7, -4, -7);
    for (const [color, w] of [["#f3f2df", 5], ["#233540", 2.5]]) {
      ctx.fillStyle = color;
      ctx.fillRect(-21 - w / 2, -5, w, 10);
      ctx.fillRect(-26, -w / 2, 10, w);
    }
    polygon(ctx, "#35484e", -4, 2, 17, 2, -3, 13, -18, 13);
    polygon(ctx, paint, -3, 3, 13, 3, -4, 11, -15, 11);
    polygon(ctx, trim, -15, 11, -12, 9, 0, 9, -4, 11);
    polygon(ctx, "#34434a", 15, 7, 25, 7, 22, 10, 16, 10);
  }
  ctx.fillStyle = "#243538";
  for (let i = 0; i < 6; i += 1) ctx.fillRect(10 + i * 2.5, -4, 1.6, 2);
  if (livery || armored) {
    ctx.fillStyle = livery ? "#ffe4a0" : "#efeee4";
    ctx.fillRect(-29, -4, 2, 7);
    ctx.fillRect(-32, -4, 2, 6);
  }
  oval(ctx, "#29383f30", 34, 0, 3, 20);
  oval(ctx, "#303f44", 34, 0, 1, 3 + Math.abs(Math.sin(clock * 83)) * 17);
  oval(ctx, trim, 36, 0, 3, 2.5);
}

function mountains(ctx, scroll) {
  for (let layer = 0; layer < 2; layer += 1) {
    const offset = scroll * (0.12 + layer * 0.17);
    const start = Math.floor(offset / 260);
    for (let i = start; i <= start + 5; i += 1) {
      const x = i * 260 - offset;
      const y = 300 + 78 * layer + Math.sin(i * 3.8) * 45;
      polygon(ctx, layer ? "#65878b" : "#879fa9", x - 216, 506, x, y, x + 212, 506);
      polygon(ctx, layer ? "#55787b" : "#728c9c", x, y, x + 212, 506, x + 54, 506);
      if (!layer) {
        const span = 44 * 210 / (506 - y);
        polygon(ctx, "#e7e9dc", x - span, y + 44, x, y, x + span, y + 44,
          x + 12, y + 31, x + 5, y + 43, x - 8, y + 26);
      }
    }
  }
}

function channel(ctx, scroll) {
  const offset = scroll * 0.23;
  const start = Math.floor(offset / 720);
  for (let i = start; i <= start + 2; i += 1) {
    const x = i * 720 - offset;
    polygon(ctx, "#e1d9bc", x - 60, 455, x, 398, x + 160, 390, x + 226, 412, x + 240, 455);
    polygon(ctx, "#839875", x - 8, 406, x, 393, x + 160, 385, x + 226, 406, x + 226, 414, x + 150, 397);
    for (let j = 0; j < 8; j += 1) {
      ctx.fillStyle = "#adac9b80";
      ctx.fillRect(x + j * 26, 406 + j % 3 * 5, 5 + j, 46);
    }
    polygon(ctx, "#f3ebd0", x + 84, 391, x + 88, 357, x + 96, 357, x + 100, 391);
    ctx.fillStyle = "#aa543e";
    ctx.fillRect(x + 86, 370, 12, 6);
    ctx.fillRect(x + 85, 353, 14, 5);
    polygon(ctx, "#354d51", x + 83, 353, x + 92, 346, x + 101, 353);
  }
}

function water(ctx, scroll, coast) {
  const horizon = coast ? 447 : 498;
  const sea = ctx.createLinearGradient(0, horizon, 0, HEIGHT);
  sea.addColorStop(0, "#94b9ba");
  sea.addColorStop(1, "#275867");
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, WIDTH, HEIGHT - horizon);
  ctx.fillStyle = "#17465b99";
  ctx.fillRect(0, WATERLINE, WIDTH, HEIGHT - WATERLINE);
  ctx.strokeStyle = "#d7f0df";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= WIDTH; x += 2) {
    const wave = Math.sin((x + scroll) * 0.11) + Math.sin((x + scroll) * 0.19);
    ctx.lineTo(x, WATERLINE + wave);
  }
  ctx.stroke();
  for (let i = 0; i < 95; i += 1) {
    const y = horizon + (i * 43) % (HEIGHT - horizon);
    const x = ((i * 227 - scroll * (0.3 + (y - horizon) / 250)) % 1200 + 1200) % 1200 - 60;
    ctx.fillStyle = i % 3 ? "#d7ebde77" : "#426c7988";
    ctx.fillRect(x, y, 9 + i % 37, 1.5);
  }
  if (!coast) return;
  for (let i = 0; i < 3; i += 1) {
    const x = ((i * 510 + 450 - scroll * 0.48) % 1530 + 1530) % 1530 - 150;
    const y = 470 + i * 13;
    polygon(ctx, "#dbebe0", x - 82, y + 6, x + 76, y, x + 67, y + 4);
    polygon(ctx, "#455a61", x, y - 10, x + 85, y - 10, x + 74, y, x + 9, y);
    ctx.fillStyle = "#e5ddbe";
    ctx.fillRect(x + 19, y - 18, 26, 8);
    ctx.fillStyle = "#4c666b";
    ctx.fillRect(x + 24, y - 26, 7, 8);
    ctx.fillRect(x + 55, y - 30, 2, 20);
    ctx.fillRect(x + 48, y - 25, 16, 2);
  }
}

function airfield(ctx, scroll) {
  ctx.fillStyle = "#92a275";
  ctx.fillRect(0, 433, WIDTH, HEIGHT - 433);
  const offset = scroll * 0.45;
  const start = Math.floor(offset / 780);
  for (let i = start; i <= start + 2; i += 1) {
    const x = i * 780 - offset;
    for (let j = 0; j < 7; j += 1) {
      const house = x + j * 41;
      ctx.fillStyle = "#dbca9d";
      ctx.fillRect(house, 419, 30, 17);
      polygon(ctx, "#975e47", house - 3, 419, house + 12, 406 - j % 2 * 6, house + 33, 419);
      ctx.fillStyle = "#584938";
      ctx.fillRect(house + 12, 425, 5, 11);
    }
    polygon(ctx, "#c4ae63", x + 90, 446, x + 272, 446, x + 458, 520, x + 128, 520);
    for (const hangar of [x + 400, x + 520]) {
      ctx.fillStyle = "#687a6e";
      ctx.fillRect(hangar, 420, 104, 43);
      polygon(ctx, "#455e5c", hangar - 5, 421, hangar + 52, 398, hangar + 109, 421);
      ctx.fillStyle = "#3c5050";
      ctx.fillRect(hangar + 12, 428, 80, 35);
    }
    ctx.fillStyle = "#c9c5a6";
    ctx.fillRect(x + 660, 391, 31, 72);
    ctx.fillStyle = "#41595b";
    ctx.fillRect(x + 652, 380, 47, 20);
    ctx.fillRect(x + 680, 353, 2, 29);
    polygon(ctx, "#c6593c", x + 681, 353, x + 681, 363, x + 711, 368, x + 711, 364);
    ctx.fillStyle = "#a9c5c1";
    for (let j = 0; j < 4; j += 1) ctx.fillRect(x + 655 + 11 * j, 384, 8, 10);
  }
  ctx.fillStyle = "#626e66";
  ctx.fillRect(0, 470, WIDTH, 28);
  ctx.fillStyle = "#e5dbc1";
  for (let x = -(scroll * 0.67 % 90); x < WIDTH; x += 90) ctx.fillRect(x, 483, 43, 3);
}

export function drawLandscape(ctx, scroll, terrain) {
  const coast = terrain === "coast";
  if (terrain === "airfield") airfield(ctx, scroll);
  else {
    if (coast) channel(ctx, scroll);
    else mountains(ctx, scroll);
    water(ctx, scroll, coast);
  }
  // Only the foreground ridge and trees collide; sample the same profile as the simulation.
  ctx.fillStyle = coast ? "#d7c9a5" : terrain === "alpine" ? "#415e53" : "#637a44";
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  for (let x = 0; x <= WIDTH; x += 2) {
    const y = groundHeight(x + scroll, terrain);
    if (y === WATERLINE) ctx.lineTo(x, HEIGHT);
    else ctx.lineTo(x, y);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = coast ? "#708454" : "#a9b976";
  ctx.beginPath();
  for (let x = 0; x <= WIDTH; x += 2) {
    const y = groundHeight(x + scroll, terrain);
    if (y === WATERLINE) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const start = Math.floor(scroll / 155) - 1;
  for (let i = start; i < start + 10; i += 1) {
    const tree = treeAt(i, terrain);
    if (!tree) continue;
    const x = tree.x - scroll;
    const y = tree.ground;
    ctx.fillStyle = "#384337";
    ctx.fillRect(x - 3, y - 22, 6, 24);
    if (terrain === "alpine") {
      polygon(ctx, "#263f3d", x - 19, y - 4, x, y - tree.height, x + 19, y - 4);
      polygon(ctx, "#4a6852", x - 16, y - 6, x, y - tree.height, x - 3, y - 6);
    } else {
      oval(ctx, "#3d5e37", x, y - tree.height / 2 - 6, 22, tree.height / 2 - 6);
      oval(ctx, "#68874e", x - 6, y - tree.height + 13, 13, 12);
    }
  }
}
