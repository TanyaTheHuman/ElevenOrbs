/**
 * Procedural delivery-grid backgrounds (same performance model as tone linework: simple math,
 * no SVG sampling). Change `DELIVERY_PATTERN_MODE` to try each look.
 */

export const DELIVERY_VIEWBOX = 7864;

export const DELIVERY_STROKE_VIEWBOX = 20;
export const DELIVERY_STROKE_STYLE = "rgba(0, 0, 0, 0.13)";

export type DeliveryPatternMode =
  | "nestedSquares"
  | "squareSpiral"
  | "hilbert"
  | "polarLattice"
  | "quadMaze";

/** Try: `nestedSquares` → `squareSpiral` → `hilbert` → `polarLattice` → `quadMaze` */
export const DELIVERY_PATTERN_MODE: DeliveryPatternMode = "quadMaze";

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  if (rr <= 0) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function applyDeliveryClipAndStyle(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.rect(0, 0, DELIVERY_VIEWBOX, DELIVERY_VIEWBOX);
  ctx.clip();
  ctx.strokeStyle = DELIVERY_STROKE_STYLE;
  ctx.lineWidth = DELIVERY_STROKE_VIEWBOX;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
}

/** Top of pad (y→0) = Animated */
function animatedBlend(padY: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  const Y = Math.min(1, Math.max(0, padY));
  return Math.pow(1 - Y, 1.12);
}

// ——— 1. Nested rounded squares ———

function drawNestedSquares(
  ctx: CanvasRenderingContext2D,
  t: number,
  blend: number
): void {
  const margin = DELIVERY_VIEWBOX * 0.07;
  const step = DELIVERY_VIEWBOX * 0.034;
  const cx = DELIVERY_VIEWBOX / 2;
  const cy = DELIVERY_VIEWBOX / 2;
  let half = Math.min(cx, cy) - margin;
  let ri = 0;
  while (half > step * 1.2) {
    const wobble = blend * 14 * Math.sin(t * 2.2 + ri * 0.52);
    const hh = half + wobble;
    const corner = Math.min(hh * 0.22, step * 2.8);
    ctx.beginPath();
    roundRectPath(ctx, cx - hh, cy - hh, hh * 2, hh * 2, corner);
    ctx.stroke();
    half -= step;
    ri += 1;
  }
  const arm = DELIVERY_VIEWBOX * 0.045;
  ctx.beginPath();
  ctx.moveTo(cx - arm, cy);
  ctx.lineTo(cx + arm, cy);
  ctx.moveTo(cx, cy - arm);
  ctx.lineTo(cx, cy + arm);
  ctx.stroke();
}

// ——— 2. Square spiral (continuous polyline) ———

function buildSquareSpiralPoints(): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const margin = 520;
  let x0 = margin;
  let y0 = margin;
  let x1 = DELIVERY_VIEWBOX - margin;
  let y1 = DELIVERY_VIEWBOX - margin;
  const step = 32;
  while (x1 - x0 > step * 2 && y1 - y0 > step * 2) {
    for (let x = x0; x <= x1; x += step) pts.push({ x, y: y1 });
    for (let y = y1 - step; y >= y0; y -= step) pts.push({ x: x1, y });
    for (let x = x1 - step; x >= x0; x -= step) pts.push({ x, y: y0 });
    for (let y = y0 + step; y <= y1 - step; y += step) pts.push({ x: x0, y });
    x0 += step;
    y0 += step;
    x1 -= step;
    y1 -= step;
  }
  return pts;
}

let spiralPtsCache: { x: number; y: number }[] | null = null;

function drawSquareSpiral(
  ctx: CanvasRenderingContext2D,
  t: number,
  blend: number
): void {
  if (!spiralPtsCache) spiralPtsCache = buildSquareSpiralPoints();
  const pts = spiralPtsCache;
  if (pts.length < 2) return;

  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    let { x, y } = pts[i];
    if (blend > 0.02) {
      const p0 = pts[Math.max(0, i - 1)];
      const p2 = pts[Math.min(pts.length - 1, i + 1)];
      let tx = p2.x - p0.x;
      let ty = p2.y - p0.y;
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const nx = -ty;
      const ny = tx;
      const wob =
        blend *
        11 *
        Math.sin(i * 0.045 + t * 2.8);
      x += nx * wob;
      y += ny * wob;
    }
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

// ——— 3. Hilbert curve (recursive point collection) ———

function collectHilbert(
  depth: number,
  x: number,
  y: number,
  xi: number,
  xj: number,
  yi: number,
  yj: number,
  out: [number, number][]
): void {
  if (depth <= 0) {
    out.push([x + (xi + yi) / 2, y + (xj + yj) / 2]);
  } else {
    collectHilbert(depth - 1, x, y, yi / 2, yj / 2, xi / 2, xj / 2, out);
    collectHilbert(
      depth - 1,
      x + xi / 2,
      y + xj / 2,
      xi / 2,
      xj / 2,
      yi / 2,
      yj / 2,
      out
    );
    collectHilbert(
      depth - 1,
      x + xi / 2 + yi / 2,
      y + xj / 2 + yj / 2,
      xi / 2,
      xj / 2,
      yi / 2,
      yj / 2,
      out
    );
    collectHilbert(
      depth - 1,
      x + xi / 2 + yi,
      y + xj / 2 + yj,
      -yi / 2,
      -yj / 2,
      -xi / 2,
      -xj / 2,
      out
    );
  }
}

let hilbertCache: [number, number][] | null = null;

function drawHilbert(ctx: CanvasRenderingContext2D, t: number, blend: number): void {
  if (!hilbertCache) {
    const margin = 420;
    const size = DELIVERY_VIEWBOX - margin * 2;
    const out: [number, number][] = [];
    collectHilbert(5, margin, margin, size, 0, 0, size, out);
    hilbertCache = out;
  }
  const pts = hilbertCache;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    let [x, y] = pts[i];
    if (blend > 0.02) {
      const p0 = pts[Math.max(0, i - 1)];
      const p2 = pts[Math.min(pts.length - 1, i + 1)];
      let tx = p2[0] - p0[0];
      let ty = p2[1] - p0[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const nx = -ty;
      const ny = tx;
      const wob = blend * 10 * Math.sin(i * 0.08 + t * 2.2);
      x += nx * wob;
      y += ny * wob;
    }
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

// ——— 4. Polar lattice (conditional ring segments) ———

function drawPolarLattice(
  ctx: CanvasRenderingContext2D,
  t: number,
  blend: number
): void {
  const cx = DELIVERY_VIEWBOX / 2;
  const cy = DELIVERY_VIEWBOX / 2;
  const rMin = 380;
  const rMax = 3600;
  const rStep = 220;
  const segDeg = 7;
  const phase = t * 1.6 + blend * 0.5;

  for (let r = rMin; r < rMax; r += rStep) {
    for (let deg = 0; deg < 360 - 0.1; deg += segDeg) {
      const a0 = (deg * Math.PI) / 180;
      const a1 = ((deg + segDeg) * Math.PI) / 180;
      const gate = Math.sin(r * 0.008 + a0 * 2.1 + phase);
      if (gate < 0.15) continue;
      ctx.beginPath();
      ctx.moveTo(cx + r * Math.cos(a0), cy + r * Math.sin(a0));
      ctx.lineTo(cx + r * Math.cos(a1), cy + r * Math.sin(a1));
      ctx.stroke();
    }
  }
  for (let a = 0; a < 360; a += 18) {
    const rad = (a * Math.PI) / 180;
    const cs = Math.cos(rad);
    const sn = Math.sin(rad);
    ctx.beginPath();
    ctx.moveTo(cx + rMin * cs, cy + rMin * sn);
    ctx.lineTo(cx + rMax * cs, cy + rMax * sn);
    ctx.stroke();
  }
}

// ——— 5. Small grid maze (DFS, fixed topology) ———

const MAZE_W = 11;
const MAZE_H = 11;
const MAZE_CELL = 620;
const MAZE_OFF = 520;

type Cell = { n: boolean; e: boolean; s: boolean; w: boolean; visited: boolean };

function generateMaze(): Cell[][] {
  const cells: Cell[][] = [];
  for (let y = 0; y < MAZE_H; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < MAZE_W; x++) {
      row.push({ n: true, e: true, s: true, w: true, visited: false });
    }
    cells.push(row);
  }
  const stack: [number, number][] = [];
  let cx = 0;
  let cy = 0;
  cells[cy][cx].visited = true;
  stack.push([cx, cy]);

  const dirs: [number, number, keyof Cell, keyof Cell][] = [
    [0, -1, "n", "s"],
    [1, 0, "e", "w"],
    [0, 1, "s", "n"],
    [-1, 0, "w", "e"],
  ];

  function shuffle<T>(arr: T[], seed: number): T[] {
    const a = [...arr];
    let s = seed;
    for (let i = a.length - 1; i > 0; i--) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const j = s % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  while (stack.length) {
    const opts: [number, number, keyof Cell, keyof Cell][] = [];
    for (const [dx, dy, wall, opp] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= MAZE_W || ny < 0 || ny >= MAZE_H) continue;
      if (cells[ny][nx].visited) continue;
      opts.push([dx, dy, wall, opp]);
    }
    if (opts.length === 0) {
      const p = stack.pop();
      if (!p) break;
      [cx, cy] = p;
      continue;
    }
    const pick = shuffle(opts, cx * 31 + cy * 17 + stack.length)[0];
    const [dx, dy, wall, opp] = pick;
    const nx = cx + dx;
    const ny = cy + dy;
    cells[cy][cx][wall] = false;
    cells[ny][nx][opp] = false;
    cells[ny][nx].visited = true;
    stack.push([cx, cy]);
    cx = nx;
    cy = ny;
  }
  return cells;
}

let mazeCache: Cell[][] | null = null;

function drawQuadMaze(ctx: CanvasRenderingContext2D, t: number, blend: number): void {
  if (!mazeCache) mazeCache = generateMaze();
  const cells = mazeCache;
  const pulse = blend * 6 * Math.sin(t * 1.8);

  for (let y = 0; y < MAZE_H; y++) {
    for (let x = 0; x < MAZE_W; x++) {
      const px = MAZE_OFF + x * MAZE_CELL;
      const py = MAZE_OFF + y * MAZE_CELL;
      const c = cells[y][x];
      const o = pulse * Math.sin((x + y) * 0.4 + t);
      /* Interior horizontals = N; verticals = W. Bottom / right maze edges only on last row/col. */
      if (c.n) {
        ctx.beginPath();
        ctx.moveTo(px + o, py + o);
        ctx.lineTo(px + MAZE_CELL + o, py + o);
        ctx.stroke();
      }
      if (c.w) {
        ctx.beginPath();
        ctx.moveTo(px + o, py + o);
        ctx.lineTo(px + o, py + MAZE_CELL + o);
        ctx.stroke();
      }
      if (y === MAZE_H - 1 && c.s) {
        ctx.beginPath();
        ctx.moveTo(px + o, py + MAZE_CELL + o);
        ctx.lineTo(px + MAZE_CELL + o, py + MAZE_CELL + o);
        ctx.stroke();
      }
      if (x === MAZE_W - 1 && c.e) {
        ctx.beginPath();
        ctx.moveTo(px + MAZE_CELL + o, py + o);
        ctx.lineTo(px + MAZE_CELL + o, py + MAZE_CELL + o);
        ctx.stroke();
      }
    }
  }
}

// ——— Public draw ———

export function drawDeliveryPattern(
  ctx: CanvasRenderingContext2D,
  plotW: number,
  plotH: number,
  dpr: number,
  t: number,
  padY: number,
  reducedMotion: boolean
): void {
  const s = Math.min(plotW, plotH) / DELIVERY_VIEWBOX;
  const tx = (plotW - DELIVERY_VIEWBOX * s) / 2;
  const ty = (plotH - DELIVERY_VIEWBOX * s) / 2;

  ctx.save();
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty);
  applyDeliveryClipAndStyle(ctx);

  const blend = animatedBlend(padY, reducedMotion);

  switch (DELIVERY_PATTERN_MODE) {
    case "nestedSquares":
      drawNestedSquares(ctx, t, blend);
      break;
    case "squareSpiral":
      drawSquareSpiral(ctx, t, blend);
      break;
    case "hilbert":
      drawHilbert(ctx, t, blend);
      break;
    case "polarLattice":
      drawPolarLattice(ctx, t, blend);
      break;
    case "quadMaze":
      drawQuadMaze(ctx, t, blend);
      break;
    default:
      drawNestedSquares(ctx, t, blend);
  }

  ctx.restore();
}
