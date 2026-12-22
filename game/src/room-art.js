// The room itself, drawn on canvas: one lamplit study, everything in a single frame.
// The four counted clues live here in plain sight — the stopped clock's hour,
// the moons in the painting, the red books, and the lit window panes.
export const W = 1280;
export const H = 720;

export const HOTSPOTS = [
  { id: "window", label: "🪟 Window — two panes glow warm", x: 58, y: 84, w: 208, h: 286 },
  { id: "painting", label: "🖼️ Painting — “Three Moons over the Moor”", x: 322, y: 84, w: 246, h: 196 },
  { id: "clock", label: "🕖 Wall clock — stopped dead", x: 618, y: 92, w: 168, h: 196 },
  { id: "books", label: "📚 Bookshelf — count the red spines", x: 838, y: 84, w: 238, h: 352 },
  { id: "door", label: "🚪 The door — three dials and a socket", x: 1104, y: 96, w: 150, h: 472 },
  { id: "desk", label: "🗄️ Desk drawer — keypad lock", x: 292, y: 428, w: 356, h: 178 },
  { id: "note", label: "📜 A note pinned by the lamp", x: 330, y: 392, w: 120, h: 52 },
  { id: "cabinet", label: "🔐 Glass cabinet — padlocked", x: 682, y: 368, w: 208, h: 238 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wood(ctx, x, y, w, h, base, dark) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, base); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}

function drawWalls(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 580);
  wall.addColorStop(0, "#3d4a63"); wall.addColorStop(0.7, "#2e3a50"); wall.addColorStop(1, "#263146");
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 580);
  // damask stripes
  ctx.fillStyle = "rgba(255,255,255,.045)";
  for (let x = 24; x < W; x += 72) ctx.fillRect(x, 0, 30, 580);
  // wainscoting
  wood(ctx, 0, 500, W, 80, "#4a3520", "#382612");
  ctx.fillStyle = "rgba(255,217,138,.25)"; ctx.fillRect(0, 500, W, 4);
  for (let x = 40; x < W; x += 160) {
    ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 3;
    ctx.strokeRect(x, 516, 118, 50);
  }
  // floor
  const floor = ctx.createLinearGradient(0, 580, 0, H);
  floor.addColorStop(0, "#5a4026"); floor.addColorStop(1, "#3a2814");
  ctx.fillStyle = floor; ctx.fillRect(0, 580, W, H - 580);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2;
  for (let x = -200; x < W + 200; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 580); ctx.lineTo(x - 70, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 628); ctx.lineTo(W, 628); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 678); ctx.lineTo(W, 678); ctx.stroke();
  // rug
  ctx.save();
  ctx.translate(640, 656); ctx.scale(1, 0.30);
  const rug = ctx.createRadialGradient(0, 0, 60, 0, 0, 430);
  rug.addColorStop(0, "#7d3040"); rug.addColorStop(0.75, "#652634"); rug.addColorStop(1, "#4c1c28");
  ctx.fillStyle = rug;
  ctx.beginPath(); ctx.arc(0, 0, 430, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, 396, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,217,138,.5)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 66, y = 92, w = 192, h = 270;
  wood(ctx, x - 8, y - 8, w + 16, h + 16, "#5a4026", "#3e2b16");
  // night sky behind glass
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#101c38"); sky.addColorStop(1, "#23365e");
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#e8eefc";
  const stars = [[30, 34], [74, 18], [128, 44], [164, 24], [48, 96], [150, 110], [96, 140], [26, 180], [170, 196], [80, 226]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t / 700 + sx);
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // distant rooftops
  ctx.fillStyle = "#0b1224";
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 214); ctx.lineTo(x + 52, y + 186); ctx.lineTo(x + 104, y + 214);
  ctx.lineTo(x + 140, y + 192); ctx.lineTo(x + w, y + 220); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  // six panes; exactly two glow warm (someone across the street is awake)
  const lit = new Set(["0,0", "1,1"]);
  const pw = w / 2, ph = h / 3;
  for (let col = 0; col < 2; col++) for (let row = 0; row < 3; row++) {
    const px = x + col * pw, py = y + row * ph;
    if (lit.has(col + "," + row)) {
      const g = ctx.createRadialGradient(px + pw / 2, py + ph / 2, 6, px + pw / 2, py + ph / 2, pw * 0.75);
      g.addColorStop(0, "rgba(255,196,92,.95)"); g.addColorStop(1, "rgba(255,150,50,.55)");
      ctx.fillStyle = g; ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6);
      ctx.fillStyle = "rgba(90,50,10,.85)";
      ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
      ctx.fillText("✦", px + pw / 2, py + ph / 2 + 9);
    } else {
      ctx.fillStyle = "rgba(150,180,230,.10)"; ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6);
    }
  }
  ctx.strokeStyle = "#2e1f0e"; ctx.lineWidth = 7;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + pw, y); ctx.lineTo(x + pw, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + ph); ctx.lineTo(x + w, y + ph); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 2 * ph); ctx.lineTo(x + w, y + 2 * ph); ctx.stroke();
  // moonlight spill
  const spill = ctx.createLinearGradient(x, y + h, x + 240, 640);
  spill.addColorStop(0, "rgba(160,190,255,.16)"); spill.addColorStop(1, "rgba(160,190,255,0)");
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h); ctx.lineTo(x + w - 10, y + h); ctx.lineTo(x + 320, 660); ctx.lineTo(x + 60, 660);
  ctx.closePath(); ctx.fill();
  // curtains
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6;
    const g = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
    g.addColorStop(0, "#5c2233"); g.addColorStop(0.5, "#83334a"); g.addColorStop(1, "#4c1c2b");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - 24, y - 14); ctx.lineTo(cx + 24, y - 14);
    ctx.quadraticCurveTo(cx + (side ? 6 : -6), y + h * 0.55, cx + (side ? 20 : -20), y + h + 26);
    ctx.lineTo(cx + (side ? -2 : 2), y + h + 26);
    ctx.quadraticCurveTo(cx, y + h * 0.5, cx - 24, y - 14);
    ctx.fill();
  }
}

function crescent(ctx, cx, cy, r, color) {
  // A true crescent path: outer arc one way, inner arc back — no erasing,
  // so the sky behind stays intact.
  const bx = cx + r * 0.52, by = cy - r * 0.18, br = r * 0.86;
  const dx = bx - cx, dy = by - cy;
  const d = Math.hypot(dx, dy);
  const a = (r * r - br * br + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r * r - a * a));
  const xm = cx + (a * dx) / d, ym = cy + (a * dy) / d;
  const p1 = [xm - (h * dy) / d, ym + (h * dx) / d];
  const p2 = [xm + (h * dy) / d, ym - (h * dx) / d];
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.atan2(p1[1] - cy, p1[0] - cx), Math.atan2(p2[1] - cy, p2[0] - cx), false);
  ctx.arc(bx, by, br, Math.atan2(p2[1] - by, p2[0] - bx), Math.atan2(p1[1] - by, p1[0] - bx), true);
  ctx.closePath();
  ctx.fill();
}

function drawPainting(ctx) {
  const x = 330, y = 92, w = 230, h = 180;
  wood(ctx, x - 10, y - 10, w + 20, h + 20, "#8a6a2f", "#5f4718");
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2; ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
  // the painting lives on its own layer so crescents can bite cleanly
  const layer = document.createElement("canvas");
  layer.width = w; layer.height = h;
  const p = layer.getContext("2d");
  const sky = p.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#1b2a52"); sky.addColorStop(0.65, "#3c4a78"); sky.addColorStop(1, "#6a5a7a");
  p.fillStyle = sky; p.fillRect(0, 0, w, h);
  p.fillStyle = "#f4ead0";
  for (let i = 0; i < 26; i++) {
    const sx = (i * 67) % w, sy = (i * 41) % 96;
    p.globalAlpha = 0.4 + (i % 5) * 0.12;
    p.beginPath(); p.arc(sx, sy, 1.6, 0, Math.PI * 2); p.fill();
  }
  p.globalAlpha = 1;
  // exactly three moons — the clue
  crescent(p, 52, 46, 24, "#ffe9a8");
  crescent(p, 122, 34, 17, "#ffe9a8");
  crescent(p, 184, 58, 20, "#ffe9a8");
  // moor hills + a tiny cottage with one lit window
  p.fillStyle = "#22331f";
  p.beginPath(); p.moveTo(0, h); p.quadraticCurveTo(70, 108, 140, 140); p.quadraticCurveTo(195, 162, w, 138); p.lineTo(w, h); p.fill();
  p.fillStyle = "#2e4429";
  p.beginPath(); p.moveTo(0, h); p.quadraticCurveTo(90, 136, w, 158); p.lineTo(w, h); p.fill();
  p.fillStyle = "#171310"; p.fillRect(96, 128, 34, 24);
  p.beginPath(); p.moveTo(92, 128); p.lineTo(113, 112); p.lineTo(134, 128); p.fill();
  p.fillStyle = "#ffc45c"; p.fillRect(108, 136, 9, 10);
  ctx.drawImage(layer, x, y);
  // brass title plate
  ctx.fillStyle = "#c9a24d"; rr(ctx, x + 14, y + h + 16, w - 28, 24, 5); ctx.fill();
  ctx.fillStyle = "#3a2a08"; ctx.font = "italic bold 15px Georgia"; ctx.textAlign = "center";
  ctx.fillText("Three Moons over the Moor", x + w / 2, y + h + 33);
}

function drawClock(ctx) {
  const cx = 702, cy = 178, r = 76;
  // pendulum case below
  wood(ctx, cx - 30, cy + 62, 60, 96, "#5a4026", "#3e2b16");
  ctx.fillStyle = "rgba(180,210,255,.14)"; ctx.fillRect(cx - 20, cy + 74, 40, 72);
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + 74); ctx.lineTo(cx - 8, cy + 128); ctx.stroke();
  ctx.fillStyle = "#e8b64d";
  ctx.beginPath(); ctx.arc(cx - 9, cy + 134, 11, 0, Math.PI * 2); ctx.fill();
  // case + face
  ctx.fillStyle = "#4a3520";
  ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.stroke();
  const face = ctx.createRadialGradient(cx - 20, cy - 24, 10, cx, cy, r);
  face.addColorStop(0, "#fdf6e0"); face.addColorStop(1, "#e6d3a3");
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33270f"; ctx.font = "bold 21px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18));
  });
  ctx.textBaseline = "alphabetic";
  // stopped at seven o'clock sharp: minute hand up, hour hand on VII
  const hourA = (7 / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#241a08"; ctx.lineCap = "round";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 40, cy + Math.sin(hourA) * 40); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 58); ctx.stroke();
  ctx.fillStyle = "#a97f3f";
  ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
}

const BOOK_COLORS = [
  ["#2e6f6a", "#c9a24d", "#31517d", "#c0392b", "#5d7a35", "#7a4a21", "#444c8c"],
  ["#c0392b", "#31517d", "#8a6a2f", "#2e6f6a", "#c0392b", "#5d7a35", "#6b3a5e"],
  ["#31517d", "#5d7a35", "#c0392b", "#8a6a2f", "#2e6f6a", "#c0392b", "#444c8c"],
]; // five red spines in total — the clue

function drawBooks(ctx) {
  const x = 846, y = 92, w = 222, h = 336;
  wood(ctx, x, y, w, h, "#4a3520", "#33230f");
  ctx.fillStyle = "#241708"; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  BOOK_COLORS.forEach((row, r) => {
    const shelfY = y + 26 + r * 106;
    let bx = x + 24;
    row.forEach((color, i) => {
      const bw = 22 + ((i * 7 + r * 3) % 9);
      const bh = 78 - ((i * 5 + r) % 12);
      ctx.fillStyle = color;
      ctx.fillRect(bx, shelfY + 84 - bh, bw, bh);
      ctx.fillStyle = "rgba(255,217,138,.85)";
      ctx.fillRect(bx + 3, shelfY + 84 - bh + 9, bw - 6, 3);
      ctx.fillRect(bx + 3, shelfY + 84 - bh + 17, bw - 6, 2);
      if (color === "#c0392b") { // red spines get a bright gold star so they read at a glance
        ctx.font = "13px Georgia"; ctx.textAlign = "center";
        ctx.fillText("★", bx + bw / 2, shelfY + 84 - bh + 38);
      }
      bx += bw + 4;
    });
    wood(ctx, x + 12, shelfY + 84, w - 24, 10, "#5a4026", "#3e2b16");
  });
  // a small globe on top
  ctx.fillStyle = "#31517d";
  ctx.beginPath(); ctx.arc(x + w - 44, y - 2, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5d9a5a";
  ctx.beginPath(); ctx.ellipse(x + w - 52, y - 10, 11, 7, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 34, y + 6, 8, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + w - 44, y - 2, 27, Math.PI * 0.15, Math.PI * 1.1); ctx.stroke();
}

function drawDoor(ctx, state, t) {
  const x = 1112, y = 104, w = 134, h = 464;
  wood(ctx, x - 10, y - 10, w + 20, h + 10, "#5a4026", "#3e2b16");
  if (state.doorOpen) {
    const glow = ctx.createLinearGradient(x, y, x, y + h);
    glow.addColorStop(0, "#ffe9b0"); glow.addColorStop(1, "#ffb84d");
    ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(255,240,200,.5)";
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w + 40, 700); ctx.lineTo(x - 120, 700);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7a4a12"; ctx.font = "bold 22px Georgia"; ctx.textAlign = "center";
    ctx.fillText("✦ dawn ✦", x + w / 2, y + 70);
    return;
  }
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#6b4a26"); g.addColorStop(0.5, "#7d5830"); g.addColorStop(1, "#5a3d1e");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 3;
  ctx.strokeRect(x + 16, y + 24, w - 32, 150);
  ctx.strokeRect(x + 16, y + 300, w - 32, 130);
  // three symbol dials across the middle rail
  const symbols = ["☀", "☾", "★", "❀"];
  state.dials.forEach((d, i) => {
    const cx = x + 30 + i * 37, cy = y + 222;
    const dialG = ctx.createRadialGradient(cx - 6, cy - 8, 4, cx, cy, 19);
    dialG.addColorStop(0, "#8a6f42"); dialG.addColorStop(1, "#4a3a1c");
    ctx.fillStyle = dialG;
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.dialsSolved ? "#7dd87d" : "#c9a24d"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#ffe9bd"; ctx.font = "19px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(symbols[d], cx, cy + 1);
    ctx.textBaseline = "alphabetic";
  });
  // crank socket + knob
  const sx = x + w / 2, sy = y + 272;
  ctx.fillStyle = "#1c1408";
  ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#c9a24d"; ctx.fillRect(sx - 5, sy - 5, 10, 10);
  if (state.crankFitted) {
    ctx.strokeStyle = "#d8d8e0"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 34, sy + 20); ctx.stroke();
    ctx.fillStyle = "#8a4a21";
    ctx.beginPath(); ctx.arc(sx + 38, sy + 24, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#e8b64d";
  ctx.beginPath(); ctx.arc(x + 22, y + 248, 9, 0, Math.PI * 2); ctx.fill();
  // lock plate label
  ctx.fillStyle = "rgba(16,12,6,.85)"; rr(ctx, x + 12, y + 446, w - 24, 26, 6); ctx.fill();
  ctx.fillStyle = state.dialsSolved ? "#9fe89f" : "#ffd98a";
  ctx.font = "bold 15px Georgia"; ctx.textAlign = "center";
  ctx.fillText(state.dialsSolved ? "✓ dials aligned" : "🔒 dial lock", x + w / 2, y + 464);
  // soft pulse on the dials until solved
  if (!state.dialsSolved) {
    ctx.strokeStyle = `rgba(255,217,138,${0.25 + 0.2 * Math.sin(t / 500)})`;
    ctx.lineWidth = 2;
    rr(ctx, x + 8, y + 196, w - 16, 52, 10); ctx.stroke();
  }
}

function drawDesk(ctx, state, t) {
  const x = 300, y = 452, w = 340, h = 154;
  // lamp glow first, behind everything on the desk
  const glow = ctx.createRadialGradient(612, 408, 10, 612, 408, 300);
  glow.addColorStop(0, "rgba(255,190,90,.42)"); glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow; ctx.fillRect(300, 120, 640, 560);
  wood(ctx, x, y, w, 18, "#6b4a26", "#4a3014");            // desktop
  wood(ctx, x + 8, y + 18, 150, h - 18, "#5a4026", "#3e2b16"); // drawer block
  wood(ctx, x + w - 26, y + 18, 18, h - 18, "#4a3520", "#33230f"); // leg
  // the keypad drawer
  const dx = x + 20, dy = y + 32, dw = 126, dh = 96;
  if (state.drawerOpen) {
    ctx.fillStyle = "#241708"; ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = "#2e5a3a"; ctx.fillRect(dx + 8, dy + 10, dw - 16, dh - 34); // green felt lining
    ctx.strokeStyle = "rgba(255,217,138,.4)"; ctx.lineWidth = 2;
    ctx.strokeRect(dx + 8, dy + 10, dw - 16, dh - 34);
    ctx.fillStyle = "#8a6a3a"; ctx.fillRect(dx - 6, dy + dh - 16, dw + 12, 18); // pulled-out tray
    if (!state.keyTaken) {
      ctx.font = "40px Georgia"; ctx.textAlign = "center";
      ctx.fillText("🗝️", dx + dw / 2, dy + 58);
    }
    ctx.fillStyle = "#9fe89f"; ctx.font = "bold 15px Georgia";
    ctx.fillText("✓ drawer open", dx + dw / 2, dy + dh + 22);
  } else {
    wood(ctx, dx, dy, dw, dh, "#6b4a26", "#4a3014");
    // keypad plate
    ctx.fillStyle = "#20242e"; rr(ctx, dx + 30, dy + 10, 66, 76, 8); ctx.fill();
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#101408"; ctx.fillRect(dx + 38, dy + 16, 50, 16);
    ctx.fillStyle = "#b6ff8a"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
    ctx.fillText("····", dx + 63, dy + 29);
    ctx.fillStyle = "#ffd98a";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      ctx.beginPath(); ctx.arc(dx + 46 + c * 17, dy + 46 + r * 14, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 14px Georgia";
    ctx.fillText("🔒 keypad", dx + dw / 2, dy + dh + 20);
  }
  // papers, inkwell, spectacles on the desktop
  ctx.fillStyle = "#f0e4c4";
  ctx.save(); ctx.translate(492, 440); ctx.rotate(-0.06); ctx.fillRect(-52, -12, 104, 20); ctx.restore();
  ctx.save(); ctx.translate(500, 446); ctx.rotate(0.05); ctx.fillRect(-48, -10, 96, 18); ctx.restore();
  ctx.strokeStyle = "rgba(60,50,30,.6)"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(458, 436 + i * 6); ctx.lineTo(530 - i * 14, 436 + i * 6); ctx.stroke();
  }
  ctx.fillStyle = "#1c2440"; rr(ctx, 556, 428, 22, 24, 4); ctx.fill();
  ctx.fillStyle = "#0c1020"; ctx.beginPath(); ctx.arc(567, 430, 7, 0, Math.PI * 2); ctx.fill();
  // the pinned note (its own hotspot)
  ctx.save();
  ctx.translate(392, 414); ctx.rotate(-0.04);
  ctx.fillStyle = "#f7ecc8"; ctx.fillRect(-72, -28, 144, 56);
  ctx.strokeStyle = "#b89a55"; ctx.lineWidth = 2; ctx.strokeRect(-72, -28, 144, 56);
  ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a3a14"; ctx.font = "bold 19px Georgia"; ctx.textAlign = "center";
  ctx.fillText("🕖 → ☾ → 📕 → 🪟", 0, 4);
  ctx.font = "italic 14px Georgia"; ctx.fillText("count, in order…", 0, 22);
  ctx.restore();
  // lamp
  ctx.strokeStyle = "#2c2c34"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(612, 452); ctx.lineTo(612, 404); ctx.stroke();
  ctx.fillStyle = "#2c2c34"; ctx.beginPath(); ctx.ellipse(612, 454, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  const shade = ctx.createLinearGradient(578, 356, 646, 404);
  shade.addColorStop(0, "#3f7a52"); shade.addColorStop(1, "#26503a");
  ctx.fillStyle = shade;
  ctx.beginPath(); ctx.moveTo(586, 404); ctx.lineTo(596, 362); ctx.lineTo(628, 362); ctx.lineTo(638, 404); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,214,130,${0.85 + 0.15 * Math.sin(t / 300)})`;
  ctx.beginPath(); ctx.ellipse(612, 404, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // chair back
  wood(ctx, 196, 486, 16, 120, "#4a3520", "#33230f");
  wood(ctx, 196, 486, 74, 16, "#5a4026", "#3e2b16");
  wood(ctx, 254, 486, 16, 120, "#4a3520", "#33230f");
  ctx.fillStyle = "#6e2f3d"; rr(ctx, 188, 556, 96, 22, 8); ctx.fill();
}

function drawCabinet(ctx, state) {
  const x = 690, y = 376, w = 192, h = 230;
  wood(ctx, x, y, w, h, "#4a3520", "#33230f");
  ctx.fillStyle = "#1a1206"; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  // shelves of clock parts
  for (let s = 0; s < 3; s++) {
    const sy = y + 76 + s * 62;
    wood(ctx, x + 14, sy, w - 28, 8, "#5a4026", "#3e2b16");
  }
  ctx.font = "30px Georgia"; ctx.textAlign = "center";
  ctx.fillText("⏰", x + 48, y + 68);
  ctx.fillText("🧭", x + 100, y + 68);
  ctx.fillText("🔔", x + 148, y + 68);
  if (!state.crankTaken) {
    ctx.font = "44px Georgia";
    ctx.fillText("⚙️", x + w / 2, y + 132);
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 14px Georgia";
    ctx.fillText("crank handle", x + w / 2, y + 156);
  }
  ctx.font = "26px Georgia";
  ctx.fillText("📖", x + 52, y + 196);
  ctx.fillText("🕯️", x + 140, y + 196);
  if (!state.cabinetOpen) {
    // glass sheen + padlock
    ctx.fillStyle = "rgba(180,210,255,.13)"; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.beginPath();
    ctx.moveTo(x + 40, y + h - 14); ctx.lineTo(x + 104, y + 14); ctx.lineTo(x + 140, y + 14); ctx.lineTo(x + 76, y + h - 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2e1f0e"; ctx.lineWidth = 6; ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 14); ctx.lineTo(x + w / 2, y + h - 14); ctx.stroke();
    ctx.fillStyle = "rgba(16,12,6,.88)";
    ctx.beginPath(); ctx.arc(x + w / 2, y + h - 34, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = "34px Georgia"; ctx.fillText("🔐", x + w / 2, y + h - 22);
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 14px Georgia";
    ctx.fillText("padlocked", x + w / 2, y + h + 20);
  } else {
    ctx.strokeStyle = "#2e1f0e"; ctx.lineWidth = 6; ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
    // doors swung open
    ctx.fillStyle = "rgba(180,210,255,.10)";
    ctx.fillRect(x - 26, y + 14, 26, h - 28);
    ctx.fillRect(x + w, y + 14, 26, h - 28);
    ctx.strokeStyle = "rgba(46,31,14,.8)"; ctx.lineWidth = 4;
    ctx.strokeRect(x - 26, y + 14, 26, h - 28);
    ctx.strokeRect(x + w, y + 14, 26, h - 28);
    ctx.fillStyle = "#9fe89f"; ctx.font = "bold 15px Georgia";
    ctx.fillText("✓ cabinet open", x + w / 2, y + h + 20);
  }
}

function drawExtras(ctx, t) {
  // plant by the window
  ctx.fillStyle = "#8a4a2a";
  ctx.beginPath(); ctx.moveTo(96, 606); ctx.lineTo(150, 606); ctx.lineTo(140, 556); ctx.lineTo(106, 556); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3f7a45"; ctx.lineWidth = 5; ctx.lineCap = "round";
  const sway = Math.sin(t / 1400) * 3;
  for (const [dx, dy] of [[-26, -64], [-8, -84], [12, -78], [28, -52], [0, -58]]) {
    ctx.beginPath(); ctx.moveTo(123, 558);
    ctx.quadraticCurveTo(123 + dx * 0.5, 558 + dy * 0.6, 123 + dx + sway, 558 + dy); ctx.stroke();
    ctx.fillStyle = "#4c9455";
    ctx.beginPath(); ctx.ellipse(123 + dx + sway, 558 + dy, 13, 7, dx * 0.02, 0, Math.PI * 2); ctx.fill();
  }
  // sleeping cat on the rug — the room's only other prisoner
  const breathe = Math.sin(t / 900) * 1.6;
  ctx.fillStyle = "#5a6274";
  ctx.beginPath(); ctx.ellipse(846, 666 + breathe * 0.3, 54, 23 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(800, 656 + breathe * 0.3, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(788, 644); ctx.lineTo(792, 627); ctx.lineTo(802, 642);
  ctx.moveTo(804, 642); ctx.lineTo(812, 627); ctx.lineTo(814, 646);
  ctx.fill();
  ctx.strokeStyle = "#454d5e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(794, 658, 5, 0.2, Math.PI - 0.2); ctx.stroke(); // closed eye
  ctx.strokeStyle = "#5a6274"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(896, 670); ctx.quadraticCurveTo(930, 658, 924, 636); ctx.stroke();
  ctx.fillStyle = "rgba(230,238,255,.85)"; ctx.font = "italic 17px Georgia"; ctx.textAlign = "left";
  ctx.fillText("z", 748, 630 + Math.sin(t / 600) * 3);
  ctx.font = "italic 23px Georgia";
  ctx.fillText("z", 730, 608 + Math.sin(t / 600 + 1) * 3);
  // title plaque, top-left corner of the frame
  ctx.fillStyle = "rgba(16,12,6,.78)"; rr(ctx, 18, 16, 392, 46, 10); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 24px Georgia"; ctx.textAlign = "left";
  ctx.fillText("🗝️ Escape the Clockmaker's Study", 34, 47);
}

export function drawRoom(ctx, state, hoverId, t) {
  ctx.clearRect(0, 0, W, H);
  drawWalls(ctx);
  drawWindow(ctx, t);
  drawPainting(ctx);
  drawClock(ctx);
  drawBooks(ctx);
  drawDoor(ctx, state, t);
  drawCabinet(ctx, state);
  drawDesk(ctx, state, t);
  drawExtras(ctx, t);
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 860);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // hover highlight
  const spot = HOTSPOTS.find((s) => s.id === hoverId);
  if (spot) {
    ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 6]); ctx.lineDashOffset = -t / 40;
    rr(ctx, spot.x, spot.y, spot.w, spot.h, 12); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,217,138,.10)";
    rr(ctx, spot.x, spot.y, spot.w, spot.h, 12); ctx.fill();
  }
}
