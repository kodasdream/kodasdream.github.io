/**
 * The site's drawing code, bundled into js/game-render.js by build.mjs and used by js/site.js as window.CR.
 * Tiles, boards, icons and cards are drawn by the game's own code, imported by absolute path from the private
 * game repository; nothing is copied from it. The sea creatures are the game's sea motifs, filled flat here.
 */
import { loadFonts } from '/home/desktop/ColoRogue-Claude/src/render/fonts';
import { drawInfoCard } from '/home/desktop/ColoRogue-Claude/src/render/widgets';
import { drawEmptyPlot, drawSquareMini } from '/home/desktop/ColoRogue-Claude/src/render/square';
import { drawBoardIcon } from '/home/desktop/ColoRogue-Claude/src/render/badge';
import { buildMotif } from '/home/desktop/ColoRogue-Claude/src/render/decor/motifs';
import { tileSections } from '/home/desktop/ColoRogue-Claude/src/render/tilecard';
import { tileText } from '/home/desktop/ColoRogue-Claude/src/core/format';
import { createRun, tileTitle } from '/home/desktop/ColoRogue-Claude/src/core/run';
import { VH } from '/home/desktop/ColoRogue-Claude/src/core/balance';
import { LEADERBOARD } from '/home/desktop/ColoRogue-Claude/src/core/leaderboard';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => calmQuery.matches;
const dpr = () => Math.min(devicePixelRatio || 1, 2);
const now = () => performance.now() / 1000;

function fit(c: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  const bw = Math.max(1, Math.round(w * dpr()));
  const bh = Math.max(1, Math.round(h * dpr()));
  if (c.width !== bw || c.height !== bh) {
    c.width = bw;
    c.height = bh;
  }
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, bw, bh);
  return ctx;
}

/* ---------------------------------------------------------------- */
/* A board, in the hall of fame's units: five 168 tiles, pitch 188   */
/* ---------------------------------------------------------------- */

const TILE = 168;
const PITCH = 188;
const PAD = 40;
const SPAN = 4 * PITCH + TILE + 2 * PAD;
const CARD = 620;
const CARD_PAD = 24;

class Board {
  tiles: Any[] = [];
  hovered = -1;
  private dealt = -10;
  private pops = new Array(25).fill(-10);

  constructor(readonly canvas: HTMLCanvasElement, private readonly tip: HTMLCanvasElement | null) {
    canvas.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && this.hover(this.at(e)));
    canvas.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && this.hover(-1));
    canvas.addEventListener('click', (e) => {
      const i = this.at(e);
      if (i >= 0 && this.tiles[i]) this.pop(i);
      // A tap shows a tile's card until the next tap; a mouse already has it from the hover.
      if ((e as PointerEvent).pointerType !== 'mouse') this.hover(i === this.hovered ? -1 : i);
    });
    boards.push(this);
  }

  show(tiles: Any[]): void {
    this.tiles = tiles;
    this.dealt = now();
    this.hover(-1);
    this.paint();
  }

  pop(i: number): void {
    this.pops[i] = now();
    this.paint();
  }

  at(e: { clientX: number; clientY: number }): number {
    const r = this.canvas.getBoundingClientRect();
    const u = ((e.clientX - r.left) / r.width) * SPAN - PAD;
    const v = ((e.clientY - r.top) / r.height) * SPAN - PAD;
    const c = Math.floor(u / PITCH);
    const k = Math.floor(v / PITCH);
    if (c < 0 || c > 4 || k < 0 || k > 4 || u - c * PITCH > TILE || v - k * PITCH > TILE) return -1;
    return k * 5 + c;
  }

  /** Tile i in the canvas's own CSS pixels. */
  box(i: number): { x: number; y: number; size: number } {
    const k = this.canvas.clientWidth / SPAN;
    return { x: (PAD + (i % 5) * PITCH) * k, y: (PAD + Math.floor(i / 5) * PITCH) * k, size: TILE * k };
  }

  hover(i: number): void {
    const at = i >= 0 && this.tiles[i] ? i : -1;
    if (at === this.hovered) return;
    this.hovered = at;
    this.canvas.style.cursor = at >= 0 ? 'pointer' : '';
    this.paint();
    this.card();
  }

  paint(): void {
    const L = this.canvas.clientWidth;
    if (!L || !this.tiles.length) return;
    const r = this.canvas.getBoundingClientRect();
    if (r.bottom < -80 || r.top > innerHeight + 80) return;
    const ctx = fit(this.canvas, L, L);
    const k = this.canvas.width / SPAN;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const t = now();
    for (let i = 0; i < 25; i++) {
      const x = PAD + (i % 5) * PITCH;
      const y = PAD + Math.floor(i / 5) * PITCH;
      const tile = this.tiles[i];
      if (!tile) {
        // The wells are pale, made for the game's pale plate. Faint, they read as empty on any page colour.
        ctx.globalAlpha = 0.26;
        drawEmptyPlot(ctx, x, y, TILE);
        ctx.globalAlpha = 1;
        continue;
      }
      let z = 1;
      if (!calm()) {
        const d = Math.min(1, Math.max(0, (t - this.dealt - ((i % 5) + Math.floor(i / 5)) * 0.03) / 0.26));
        z = 0.72 + 0.28 * (1 - (1 - d) ** 3);
        const p = (t - this.pops[i]) / 0.34;
        if (p >= 0 && p < 1) z += 0.1 * Math.sin(p * Math.PI);
      }
      const c = TILE / 2;
      ctx.save();
      ctx.translate(x + c, y + c);
      ctx.scale(z, z);
      drawSquareMini(ctx, -c, -c, TILE, tile, { t: calm() ? 0 : t, snapshot: true, noHalo: true, hotMod: i === this.hovered ? 0 : -1 } as Any);
      ctx.restore();
    }
  }

  private card(): void {
    const tip = this.tip;
    if (!tip) return;
    const sq = this.hovered >= 0 ? this.tiles[this.hovered] : null;
    if (!sq) {
      tip.hidden = true;
      return;
    }
    const sub = `Number ${tileText(sq.num)}  ·  ${sq.colour} tile  ·  ${sq.mods.length} of 4 modifier slots used`;
    const colour = sq.colour === 'white' ? 'azure' : sq.colour;
    const sections = tileSections(sq, null);
    const h = drawInfoCard(measure, 0, 0, CARD, tileTitle(sq), sub, colour, sections, VH - 20);
    const W = CARD + 2 * CARD_PAD;
    const HH = h + 2 * CARD_PAD;
    const s = Math.max(0.3, Math.min(0.58, (innerWidth - 24) / W, (innerHeight - 24) / HH));
    const w = Math.round(W * s);
    const hh = Math.round(HH * s);
    tip.style.width = `${w}px`;
    tip.style.height = `${hh}px`;
    const ctx = fit(tip, w, hh);
    const q = tip.width / W;
    ctx.setTransform(q, 0, 0, q, 0, 0);
    ctx.fillStyle = '#f7f9fd';
    ctx.beginPath();
    ctx.roundRect(CARD_PAD + 1, CARD_PAD + 1, CARD - 2, h - 2, 26);
    ctx.fill();
    drawInfoCard(ctx, CARD_PAD, CARD_PAD, CARD, tileTitle(sq), sub, colour, sections, VH - 20);
    tip.hidden = false;
    const r = this.canvas.getBoundingClientRect();
    const b = this.box(this.hovered);
    const edge = 12;
    let left = r.left + b.x - edge - w;
    let top = r.top + b.y;
    if (left < edge) left = r.left + b.x + b.size + edge;
    if (left + w > innerWidth - edge) {
      left = r.left + b.x + b.size / 2 - w / 2;
      const under = r.top + b.y + b.size + edge;
      top = under + hh < innerHeight ? under : r.top + b.y - edge - hh;
    }
    tip.style.left = `${Math.round(Math.min(Math.max(left, edge), Math.max(edge, innerWidth - w - edge)))}px`;
    tip.style.top = `${Math.round(Math.min(Math.max(top, edge), Math.max(edge, innerHeight - hh - edge)))}px`;
  }
}

const measure = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
const boards: Board[] = [];

/** Boards breathe (enchantments, pops), so they repaint at 30 a second while they are on screen. */
let lastPaint = 0;
function loop(t: number): void {
  if (!calm() && t - lastPaint > 32) {
    lastPaint = t;
    for (const b of boards) b.paint();
  }
  requestAnimationFrame(loop);
}

/* ---------------------------------------------------------------- */
/* Single drawings                                                   */
/* ---------------------------------------------------------------- */

function boardIcon(c: HTMLCanvasElement, id: string): void {
  const L = c.clientWidth;
  if (!L) return;
  const ctx = fit(c, L, L);
  ctx.setTransform(c.width / 100, 0, 0, c.width / 100, 0, 0);
  drawBoardIcon(ctx, id as Any, 50, 50, 84);
}

/**
 * Records a motif's body as separate parts. Its parts overlap and some run the other way round, so filling the
 * whole path in one go punches holes where a flipper meets a shell. Filled one by one they join up.
 */
class Parts extends Path2D {
  list: Array<{ path: Path2D; pts: Array<[number, number]> }> = [];
  private open = false;

  private cur() {
    if (!this.open) this.list.push({ path: new Path2D(), pts: [] });
    this.open = true;
    return this.list[this.list.length - 1];
  }

  override moveTo(x: number, y: number): void {
    this.open = false;
    const c = this.cur();
    c.path.moveTo(x, y);
    c.pts.push([x, y]);
  }

  override lineTo(x: number, y: number): void {
    const c = this.cur();
    c.path.lineTo(x, y);
    c.pts.push([x, y]);
  }

  override quadraticCurveTo(a: number, b: number, x: number, y: number): void {
    const c = this.cur();
    c.path.quadraticCurveTo(a, b, x, y);
    c.pts.push([x, y]);
  }

  override bezierCurveTo(a: number, b: number, d: number, e: number, x: number, y: number): void {
    const c = this.cur();
    c.path.bezierCurveTo(a, b, d, e, x, y);
    c.pts.push([x, y]);
  }

  override ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false): void {
    const c = this.cur();
    c.path.ellipse(x, y, rx, ry, rot, a0, a1, ccw);
    for (let i = 0; i < 8; i++) {
      const t = a0 + ((a1 - a0) * i) / 8;
      const [ex, ey] = [Math.cos(t) * rx, Math.sin(t) * ry];
      c.pts.push([x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot)]);
    }
  }

  override arc(x: number, y: number, r: number, a0: number, a1: number, ccw = false): void {
    this.ellipse(x, y, r, r, 0, a0, a1, ccw);
  }

  override closePath(): void {
    this.cur().path.closePath();
  }

  override addPath(p: Path2D, m?: DOMMatrix2DInit): void {
    const M = m ? DOMMatrix.fromMatrix(m) : new DOMMatrix();
    const parts = p instanceof Parts ? p.list : [{ path: p, pts: [] as Array<[number, number]> }];
    for (const s of parts) {
      const path = new Path2D();
      path.addPath(s.path, M);
      this.list.push({ path, pts: s.pts.map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]) });
    }
    this.open = false;
  }
}

/** One of the game's sea motifs as a flat shape: the body in one ink, its lines in another. */
function sea(c: HTMLCanvasElement, id: string, body: string, line: string): void {
  const L = Math.min(c.clientWidth, c.clientHeight);
  if (!L) return;
  const ctx = fit(c, c.clientWidth, c.clientHeight);
  const m = buildMotif(id, () => new Parts());
  const s = L * dpr() * 0.92;
  ctx.translate(c.width / 2, c.height / 2);
  ctx.scale(s, s);
  // A part that lies wholly inside another is a hole (an anchor's ring), and is cut out after the rest are filled.
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const hole = m.body.list.map((a) => a.pts.length > 2 && m.body.list.some((b) => b !== a && a.pts.every(([x, y]) => ctx.isPointInPath(b.path, x, y))));
  ctx.restore();
  ctx.fillStyle = body;
  m.body.list.forEach((p, i) => hole[i] || ctx.fill(p.path));
  ctx.globalCompositeOperation = 'destination-out';
  m.body.list.forEach((p, i) => hole[i] && ctx.fill(p.path));
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(m.lw, 1.5 / s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // A shell keeps its lines inside its outline, as in the game; a creature's may stick out (a puffer's spines).
  if (m.group === 'shell') ctx.globalCompositeOperation = 'source-atop';
  for (const p of m.lines.list) ctx.stroke(p.path);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = line;
  for (const p of m.dots.list) ctx.fill(p.path);
}

/* ---------------------------------------------------------------- */

const tipCanvas = document.getElementById('tip') as HTMLCanvasElement | null;
const hide = () => boards.forEach((b) => b.hover(-1));
addEventListener('scroll', () => {
  hide();
  // With reduced motion there is no loop, so a board is painted as it scrolls into view.
  if (calm()) boards.forEach((b) => b.paint());
}, { passive: true });
addEventListener('keydown', (e) => e.key === 'Escape' && hide());
addEventListener('click', (e) => !boards.some((b) => b.canvas === e.target) && hide());
addEventListener('resize', () => boards.forEach((b) => b.paint()));

(window as Any).CR = {
  ready: Promise.race([loadFonts(), new Promise((r) => setTimeout(r, 1500))]).then(() => requestAnimationFrame(loop)),
  board: (c: HTMLCanvasElement) => new Board(c, tipCanvas),
  boardIcon,
  sea,
  calm,
  opening: (id: string, seed: number) => createRun(seed, { boardId: id as Any }).board,
  final: (i: number) => LEADERBOARD[i].tiles,
};
