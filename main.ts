// The Evidence Desk — Thursday 26 November 2026 in one picture.
// I draw the whole front page with code: a hand-built single-stroke vector
// font (every letter is a few polylines on a small grid, so text stays crisp
// at any size), layered flat illustrations with real numbers painted inside
// them, and a bottom band that maps, indexes and date-checks all 35 stories.
// No network, no files besides this one, same bytes on every run.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

// ---------------------------------------------------------------- font ----
// One glyph = strokes joined by '|'; a stroke = points 'x,y' joined by
// spaces; a lone point 'x,y:r' is a dot of radius r units. Grid: x 0..6,
// cap height 10, x-height 7, descender -3. Advance 6.6 units.
const FONT: Record<string, string> = {
  A: '0,0 3,10 6,0|1.7,4.3 4.3,4.3',
  B: '0,0 0,10|0,10 3.5,10 5.3,8.5 4,6.5 0,6.5|0,6.5 4,6.5 5.5,4.5 4.5,1.5 3,0 0,0',
  C: '5.3,8.3 4,10 1.8,10 0.3,8 0.3,2 1.8,0 4,0 5.3,1.8',
  D: '0,0 0,10 3.3,10 5.8,7.5 5.8,2.5 3.3,0 0,0',
  E: '5,10 0,10 0,0 5,0|0,5 3.5,5',
  F: '0,0 0,10 5,10|0,5 3.5,5',
  G: '5.5,8.3 4,10 1.8,10 0.3,8 0.3,2 1.8,0 4,0 5.5,1.8 5.5,5 3.3,5',
  H: '0,0 0,10|6,0 6,10|0,5 6,5',
  I: '3,0 3,10|1.5,10 4.5,10|1.5,0 4.5,0',
  J: '4.5,10 4.5,2 3.3,0 1.3,0 0.3,1.8',
  K: '0,0 0,10|5.8,10 1,4.8 5.8,0',
  L: '0,10 0,0 5.5,0',
  M: '0,0 0,10 3,4.2 6,10 6,0',
  N: '0,0 0,10 6,0 6,10',
  O: '3,10 1.3,10 0.2,8 0.2,2 1.3,0 4.7,0 5.8,2 5.8,8 4.7,10 3,10',
  P: '0,0 0,10 3.8,10 5.5,8.3 4,6.2 0,6.2',
  Q: '3,10 1.3,10 0.2,8 0.2,2 1.3,0 4.7,0 5.8,2 5.8,8 4.7,10 3,10|4.2,2.5 5.8,0',
  R: '0,0 0,10 3.8,10 5.5,8.3 4,6.2 0,6.2|2.5,6.2 6,0',
  S: '5.3,8.3 4,10 2,10 0.5,8.3 1,6.3 3.8,5.3 5,4 5,2.8 4,0 2,0 0.5,1.8',
  T: '0,10 6,10|3,10 3,0',
  U: '0,10 0,2 1.3,0 4.7,0 6,2 6,10',
  V: '0,10 3,0 6,10',
  W: '0,10 1.5,0 3,6 4.5,0 6,10',
  X: '0,10 6,0|6,10 0,0',
  Y: '0,10 3,5 6,10|3,5 3,0',
  Z: '0,10 6,10 0,0 6,0',
  a: '5,2.8 5,5.4 4,7 2,7 0.6,5.4 0.6,2.8 2,1 4,1 5,2.8|5,7 5,0',
  b: '0,10 0,0|0,6 1,7 3,7 4.8,5.5 4.8,3.5 3,1 1,1 0,2',
  c: '5,5.4 4,7 2,7 0.6,5.4 0.6,2.8 2,1 4,1 5,2.6',
  d: '5,10 5,0|5,2.6 5,5.4 4,7 2,7 0.6,5.4 0.6,2.8 2,1 4,1 5,2.6',
  e: '5,3.2 4.2,1.2 2,0.8 0.6,2.8 0.6,5 2,7 4,7 5,5.6|0.6,3.9 3.4,3.9',
  f: '3.5,10 1.8,10 1,8.5 1,0|0,6 2.8,6',
  g: '5,2.8 5,5.4 4,7 2,7 0.6,5.4 0.6,2.8 2,1 4,1 5,2.8|5,2.8 5,-2 4,-3 2,-3 1,-2',
  h: '0,10 0,0|0,5 0.8,7 2.5,7 4.3,5.8 4.8,4 4.8,0',
  i: '3,9.3|3,7 3,0',
  j: '3.5,9.3|4,7 4,0.5 3,-1.8 1.3,-1.8 0.4,-0.6',
  k: '0,10 0,0|5.5,7 1.2,3.3 5.5,0',
  l: '2.5,10 2.5,0',
  m: '0,7 0,0|0,5.5 0.8,7 2,7 2.8,5.5 2.8,0|2.8,5.5 3.6,7 4.8,7 5.4,5.5 5.4,0',
  n: '0,7 0,0|0,5 0.8,7 2.5,7 4.3,5.8 4.8,4 4.8,0',
  o: '3,7 1.5,7 0.5,5.4 0.5,2.4 1.5,0.8 4,0.8 5,2.4 5,5.4 4,7 3,7',
  p: '0,7 0,-3|0,6 1,7 3,7 4.8,5.5 4.8,3.5 3,1 1,1 0,2',
  q: '5,7 5,-3|5,6 4,7 2,7 0.8,5.5 0.8,3.5 2,1 4,1 5,2',
  r: '0,7 0,0|0,5 1,7 2.8,7 4,6',
  s: '4.8,6 3.5,7 1.8,7 0.6,6 1.2,4.6 3.8,3.8 4.8,3 4.8,1.8 3.5,0.8 1.8,0.8 0.6,1.8',
  t: '2.5,9.5 2.5,0.5 3.3,0|0.5,6 4.2,6',
  u: '0,7 0,2 1,0.8 3,0.8 4.2,2 4.2,7',
  v: '0,7 2.5,0 5,7',
  w: '0,7 1,0.8 2.5,4.8 4,0.8 5,7',
  x: '0,7 5,0|5,7 0,0',
  y: '0,7 2.5,1 5,7|2.5,1 2,-2 1,-3 0,-2.6',
  z: '0,7 5,7 0,0 5,0',
  '0': '3,10 1.3,10 0.2,8 0.2,2 1.3,0 4.7,0 5.8,2 5.8,8 4.7,10 3,10',
  '1': '1.8,8 3,10 3,0|1.5,0 4.5,0',
  '2': '0.8,8 1.5,10 3.5,10 5,8.3 5,6 1,1.8 0.3,0 5.5,0',
  '3': '0.8,9 2,10 4,10 5.2,8.3 4.3,6.3 3,5.3 4,5.3 5.2,4.3 5.2,2 4,0 2,0 0.8,1.5',
  '4': '4.5,10 0.5,4 5,4|4.5,10 4.5,0',
  '5': '5.3,10 0.8,10 0.8,6 3,6 5,5 5,2.3 4,0 2,0 0.8,1.5',
  '6': '5,8.3 4,10 2,10 0.5,8.3 0.3,5.5 0.5,2 1.8,0 4,0 5.5,2 5.5,4.3 4.3,6.2 2,6.2 0.8,5',
  '7': '0,10 5.8,10 2.8,0',
  '8': '0.8,8 1.5,10 4,10 5.2,8 4.5,6 2,6 0.8,8|0.8,4.5 1.5,6 4,6 5.2,4.5 5,2 4,0 2,0 0.8,2 0.8,4.5',
  '9': '1,1.8 2,0 4,0 5.5,1.8 5.8,4.5 5.5,8 4.3,10 2,10 0.5,8 0.5,5.8 1.8,3.8 4,3.8 5.2,5',
  '.': '3,0.8',
  ',': '3,0.8|3,0 2.3,-2',
  ':': '3,6.5|3,1',
  ';': '3,6.5|3,1.2 2.6,-1.8',
  '!': '3,10 3,3.5|3,0.8',
  '?': '1.2,8.8 2,10 4,10 5.2,8.5 5,6.5 3.3,5 3,3.5|3,0.8',
  "'": '3.3,10 2.6,8',
  '"': '2,10 1.5,8|4.2,10 3.7,8',
  '-': '0.8,5 5.2,5',
  '–': '0.2,5 5.8,5',
  '—': '0,5 6,5',
  '(': '4,10 2.2,8 2.2,2 4,0',
  ')': '2,10 3.8,8 3.8,2 2,0',
  '[': '4,10 2,10 2,0 4,0',
  ']': '2,10 4,10 4,0 2,0',
  '/': '1,0 5,10',
  '%': '1,0 5,10|1.8,8:1.1|4.2,2:1.1',
  '&': '5,7.5 4.3,10 2.3,10 0.8,8.3 1.3,5.8 3.5,4.3 5.2,2.8 5.2,1 4.2,0 2.2,0 1,1.3|5,7 0.8,2.3',
  '+': '3,1.8 3,8.2|0.8,5 5.2,5',
  '=': '0.8,6.3 5.2,6.3|0.8,3.3 5.2,3.3',
  '•': '3,4.8:1.5',
  '·': '3,4.8:1.2',
  $: '3,-0.5 3,10.5|5,8.3 4,10 2,10 0.5,8.3 1,6.3 3.8,5.3 5,4 5,2.8 4,0 2,0 0.5,1.8',
  '°': '3,8:1.2',
  '×': '1.2,3 4.8,7|4.8,3 1.2,7',
};
const ADV = 6.6;
type Pt = [number, number, number?];
const GLYPHS = new Map<string, Pt[][]>();
for (const [ch, s] of Object.entries(FONT)) {
  GLYPHS.set(ch, s.split('|').map((st) => st.trim().split(/\s+/).map((p) => {
    const [xy, r] = p.split(':');
    const [x, y] = xy.split(',').map(Number);
    return r === undefined ? [x, y] as Pt : [x, y, Number(r)] as Pt;
  })));
}

// ------------------------------------------------------------- raster -----
type RGB = [number, number, number];
const CREAM: RGB = [245, 240, 230];
const INK: RGB = [26, 26, 26];
const RED: RGB = [176, 30, 36];
const NAVY: RGB = [31, 42, 68];
const GREY: RGB = [110, 105, 95];
const PAPER2: RGB = [238, 231, 216];

class Img {
  w = 1024; h = 1024;
  d = new Uint8Array(1024 * 1024 * 3);
  constructor() { this.fill(CREAM); }
  fill(c: RGB) {
    for (let i = 0; i < this.d.length; i += 3) { this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; }
  }
  px(x: number, y: number, c: RGB) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const o = (yi * this.w + xi) * 3;
    this.d[o] = c[0]; this.d[o + 1] = c[1]; this.d[o + 2] = c[2];
  }
  disc(cx: number, cy: number, r: number, c: RGB) {
    const rr = Math.max(0.6, r);
    const x0 = Math.max(0, Math.floor(cx - rr)), x1 = Math.min(this.w - 1, Math.ceil(cx + rr));
    const y0 = Math.max(0, Math.floor(cy - rr)), y1 = Math.min(this.h - 1, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= rr * rr) this.px(x, y, c);
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(len * 2));
    const r = Math.max(0.55, w / 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.disc(x0 + dx * t, y0 + dy * t, r, c);
    }
  }
  polyline(pts: [number, number][], w: number, c: RGB) {
    for (let i = 0; i + 1 < pts.length; i++) this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, c);
  }
  rect(x: number, y: number, w: number, h: number, c: RGB) {
    const x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.w, Math.round(x + w));
    const y0 = Math.max(0, Math.round(y)), y1 = Math.min(this.h, Math.round(y + h));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.px(xx, yy, c);
  }
  hline(x: number, y: number, w: number, c: RGB, th = 1) { this.rect(x, y - th / 2, w, th, c); }
  vline(x: number, y: number, h: number, c: RGB, th = 1) { this.rect(x - th / 2, y, th, h, c); }
  vgrad(x: number, y: number, w: number, h: number, c0: RGB, c1: RGB) {
    for (let row = 0; row < h; row++) {
      const t = h <= 1 ? 0 : row / (h - 1);
      const c: RGB = [Math.round(c0[0] + (c1[0] - c0[0]) * t), Math.round(c0[1] + (c1[1] - c0[1]) * t), Math.round(c0[2] + (c1[2] - c0[2]) * t)];
      this.rect(x, y + row, w, 1, c);
    }
  }
  fillPoly(pts: [number, number][], c: RGB) {
    // even-odd scanline fill
    let minY = Infinity, maxY = -Infinity;
    for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    for (let y = Math.max(0, Math.ceil(minY)); y <= Math.min(this.h - 1, Math.floor(maxY)); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(x0 + (y - y0) * (x1 - x0) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k])), xb = Math.min(this.w - 1, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) this.px(x, y, c);
      }
    }
  }
  circle(cx: number, cy: number, r: number, c: RGB) { this.disc(cx, cy, r, c); }
  ring(cx: number, cy: number, r: number, w: number, c: RGB) {
    const steps = Math.max(24, Math.ceil(r * 6));
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      this.disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(0.6, w / 2), c);
    }
  }
  grain(x: number, y: number, w: number, h: number, seed: number, n: number, c: RGB) {
    // deterministic sparse speckle inside a box
    let s = seed >>> 0;
    const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < n; i++) {
      const gx = x + next() * w, gy = y + next() * h;
      if (next() < 0.5) this.px(gx, gy, c);
    }
  }
}

// -------------------------------------------------------------- text ------
// scale = pixels per font unit; cap height = 10 * scale.
function textWidth(s: string, scale: number): number {
  let w = 0;
  for (const ch of s) w += ch === ' ' ? ADV * 0.62 : ADV;
  return (w - 0.6) * scale;
}
function drawText(img: Img, s: string, x: number, yBase: number, scale: number, c: RGB, weight = 1.15) {
  const lw = Math.max(1.0, scale * weight);
  let cx = x;
  for (const ch of s) {
    if (ch !== ' ') {
      const g = GLYPHS.get(ch);
      if (g) {
        for (const st of g) {
          if (st.length === 1) {
            const [gx, gy, r] = st[0];
            img.disc(cx + gx * scale, yBase - gy * scale, r !== undefined ? r * scale : lw * 0.85, c);
          } else {
            img.polyline(st.map(([gx, gy]) => [cx + gx * scale, yBase - gy * scale] as [number, number]), lw, c);
          }
        }
      }
    }
    cx += (ch === ' ' ? ADV * 0.62 : ADV) * scale;
  }
  return cx;
}
function drawTextC(img: Img, s: string, cx: number, yBase: number, scale: number, c: RGB, weight = 1.15) {
  return drawText(img, s, cx - textWidth(s, scale) / 2, yBase, scale, c, weight);
}
function wrap(s: string, maxW: number, scale: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (textWidth(t, scale) <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawLines(img: Img, lines: string[], x: number, yTop: number, scale: number, c: RGB, lh: number, weight = 1.15, align: 'l' | 'c' = 'l', boxW = 0) {
  let y = yTop;
  for (const ln of lines) {
    const lx = align === 'c' ? x + (boxW - textWidth(ln, scale)) / 2 : x;
    drawText(img, ln, lx, y + 10 * scale, scale, c, weight);
    y += lh;
  }
  return y;
}

// ---------------------------------------------------------------- png -----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}
function encodePNG(img: Img): Buffer {
  const w = img.w, h = img.h;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(h * (1 + w * 3));
  const signed = (v: number) => (v > 127 ? v - 256 : v);
  for (let y = 0; y < h; y++) {
    const rowStart = y * (1 + w * 3);
    const src = img.d.subarray(y * w * 3, (y + 1) * w * 3);
    // try filters 0,1,2,4; keep the one with smallest sum of |filtered|
    let bestF = 0, bestScore = Infinity, bestRow: Buffer | null = null;
    for (let f = 0; f <= 4; f++) {
      if (f === 3) continue;
      const out = Buffer.alloc(w * 3);
      let score = 0;
      for (let x = 0; x < w * 3; x++) {
        const a = x >= 3 ? src[x - 3] : 0;
        const b = y > 0 ? img.d[(y - 1) * w * 3 + x] : 0;
        const cc = x >= 3 && y > 0 ? img.d[(y - 1) * w * 3 + x - 3] : 0;
        let v: number;
        if (f === 0) v = src[x];
        else if (f === 1) v = src[x] - a;
        else if (f === 2) v = src[x] - b;
        else { const p = a + b - cc; const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - cc); v = src[x] - (pa <= pb && pa <= pc ? a : pb <= pc ? b : cc); }
        out[x] = v & 0xff;
        score += Math.abs(signed(v));
      }
      if (score < bestScore) { bestScore = score; bestF = f; bestRow = out; }
    }
    raw[rowStart] = bestF;
    (bestRow as Buffer).copy(raw, rowStart + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------- data + art ------
// All 35 stories are Thursday 26 November 2026, in any time zone. The five
// first reported on Wednesday 25 November (GDP/PCE, Cairo, Shenzhou-24,
// Ras Tanura, Abuelouf) follow the field convention every winner uses.
const NUMBERS: [string, string][] = [
  ['100th', "Macy's parade"],
  ['4.3%', 'US GDP Q3'],
  ['189,000', 'jobless claims'],
  ['31', 'Cairo fire dead'],
  ['490,334', 'Russian dead, leak'],
  ['17,000', 'Bangladesh wage'],
];
const INDEX_LINES = [
  '14 Chess: Gukesh-Sindarov G3 FIDE [O]',
  '15 Travel snarled by storms AP [C]',
  '16 Sudan drones kill 19 Reuters [R]',
  '17 Colombia frees hostages AP [C]',
  '18 Plane crash kills six AP [C]',
  '19 2,100 reach Canaries Reuters [R]',
  '20 Kim: wider nuclear arms KCNA [O]',
  '21 N. Korea expels envoy Yonhap [R]',
  '22 Hodeidah hit after raids Reuters [R]',
  '23 Nasdaq slides on AI fears AP [R]',
  '24 Australia inflation 4.9% DJ [R]',
  '25 Suez revenues +101% SCA [O]',
  '26 Venezuela debt $237.5bn Reuters [R]',
  '27 Petrobras bets $122bn plan [O]',
  '28 India Constitution Day Govt [O]',
  '29 Kenya: Mackenzie convicted [R]',
  '30 Virgin staff strike, 4 airports [R]',
  '31 Eurostar strike cancels trains [R]',
  '32 NFL Thanksgiving tripleheader [O]',
  '33 Sooryavanshi 204 off 53 Cricinfo [R]',
  '34 Hera reveals DART crater ESA [O]',
  '35 Ramaphosa wins Farmgate case [R]',
];
const LEFT_OUT = [
  'BepiColombo orbit — 21 Nov',
  'Nvidia CEO return — 24 Nov',
  'COP31 no deal — 22 Nov',
  'Shanghai probe — 24 Nov',
  'UK energy cap +26% — 25 Nov',
  'UNRWA worker killed — 23 Nov',
  'Belgium strike — 23 Nov',
  'Chapo Isidro held — 21 Nov',
];

function plate(img: Img, x: number, y: number, w: number, h: number, bg: RGB, fg: RGB, text: string, scale: number, weight = 1.25) {
  img.rect(x, y, w, h, bg);
  drawTextC(img, text, x + w / 2, y + h / 2 + 5 * scale, scale, fg, weight);
}
function chip(img: Img, x: number, y: number, text: string, scale: number) {
  const w = textWidth(text, scale) + 12;
  img.rect(x, y, w, 10 * scale + 8, RED);
  drawText(img, text, x + 6, y + 10 * scale + 4, scale, [255, 255, 255], 1.3);
  return w;
}
function skyline(img: Img, x: number, y: number, w: number, h: number, seed: number, base: RGB, win: RGB) {
  let s = seed >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  let bx = x;
  while (bx < x + w - 8) {
    const bw = 12 + next() * 22, bh = h * (0.35 + next() * 0.6);
    img.rect(bx, y + h - bh, bw, bh, base);
    for (let wy = y + h - bh + 5; wy < y + h - 6; wy += 9) {
      for (let wx = bx + 3; wx < bx + bw - 3; wx += 7) {
        if (next() < 0.4) img.rect(wx, wy, 3, 4, win);
      }
    }
    bx += bw + 3;
  }
}

// Each illustration paints its data inside the picture: a big number, a
// chart or a scoreboard, never an empty glyph.
function illH1(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [24, 32, 64], [58, 74, 110]);
  skyline(img, x, y + 30, w, h - 30, 11, [16, 20, 40], [255, 200, 90]);
  img.circle(x + w * 0.42, y + 44, 30, [245, 240, 230]);
  img.circle(x + w * 0.42 - 11, y + 37, 7, INK);
  img.circle(x + w * 0.42 + 11, y + 37, 7, INK);
  img.circle(x + w * 0.42, y + 52, 5, RED);
  img.line(x + w * 0.42 - 26, y + 72, x + w * 0.42 - 10, y + 80, 2, [245, 240, 230]);
  img.line(x + w * 0.42 + 26, y + 72, x + w * 0.42 + 10, y + 80, 2, [245, 240, 230]);
  plate(img, x + 8, y + 30, 88, 28, RED, [255, 255, 255], '50 mph', 1.7);
  img.circle(x + w - 28, y + h - 30, 18, [212, 175, 55]);
  drawTextC(img, '100', x + w - 28, y + h - 25, 1.4, INK, 1.4);
  img.rect(x, y + h - 18, w, 18, RED);
  drawText(img, 'POSTPONED TO SATURDAY', x + 8, y + h - 5, 1.3, [255, 255, 255], 1.3);
  img.grain(x, y, w, h, 101, 90, [255, 255, 255]);
}
function illH2(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [120, 70, 40], [60, 44, 40]);
  img.rect(x, y + h - 20, w, 20, [40, 30, 26]);
  for (const [tx, tw, th] of [[18, 26, 44], [56, 20, 50], [92, 30, 38], [140, 22, 48]] as const) {
    img.rect(x + tx, y + h - 20 - th, tw, th, [28, 22, 20]);
  }
  img.circle(x + 66, y + 22, 11, [180, 180, 180]);
  img.circle(x + 92, y + 14, 14, [200, 200, 200]);
  img.circle(x + 150, y + 26, 9, [170, 170, 170]);
  img.fillPoly([[x + 200, y + h - 20], [x + 212, y + h - 44], [x + 224, y + h - 20]], [230, 120, 40]);
  img.fillPoly([[x + 232, y + h - 20], [x + 240, y + h - 38], [x + 248, y + h - 20]], [240, 160, 60]);
  plate(img, x + w - 150, y + 8, 142, 32, [245, 240, 230], INK, '550k bpd', 2.0);
  img.grain(x, y, w, h, 202, 90, [255, 220, 180]);
}
function illH3(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, NAVY, [20, 28, 52]);
  const bars = [14, 18, 16, 22, 28, 34, 40];
  const bw = 18, gap = 6;
  bars.forEach((bh, i) => {
    const bx = x + 14 + i * (bw + gap);
    img.rect(bx, y + h - 30 - bh, bw, bh, i === bars.length - 1 ? RED : [120, 140, 180]);
  });
  drawText(img, '3.4%', x + 14, y + 26, 1.3, [180, 190, 210], 1.2);
  plate(img, x + w - 132, y + 10, 122, 36, [245, 240, 230], RED, '4.3%', 2.6);
  img.rect(x, y + h - 22, w, 22, [245, 240, 230]);
  drawText(img, 'DOW 50,183 +0.3%  •  NASDAQ -0.6%', x + 8, y + h - 7, 1.3, INK, 1.25);
  img.grain(x, y, w, h, 303, 70, [255, 255, 255]);
}
function illM1(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [14, 22, 52], [40, 60, 100]);
  img.grain(x, y, w, h, 401, 40, [255, 255, 255]);
  img.circle(x + 168, y + 13, 8, [90, 130, 170]);
  img.circle(x + 166, y + 11, 3, [140, 180, 210]);
  img.fillPoly([[x + 62, y + 18], [x + 68, y + 2], [x + 74, y + 18]], [220, 220, 220]);
  img.rect(x + 65, y + 18, 6, 5, RED);
  img.rect(x + 100, y + 6, 48, 8, [200, 205, 215]);
  img.rect(x + 110, y + 3, 10, 14, [160, 170, 190]);
  img.rect(x + 128, y + 3, 10, 14, [160, 170, 190]);
  plate(img, x + w - 100, y + h - 15, 94, 13, [245, 240, 230], INK, '90+ TESTS', 1.0);
}
function illM2(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [70, 66, 60], [40, 38, 36]);
  img.rect(x + 12, y + 6, 44, 20, [90, 86, 80]);
  img.rect(x + 64, y + 12, 36, 14, [100, 96, 88]);
  img.rect(x + 110, y + 4, 30, 22, [84, 80, 74]);
  img.circle(x + 160, y + 12, 7, RED);
  img.disc(x + 160, y + 12, 2.5, [255, 255, 255]);
  plate(img, x + 6, y + h - 15, 92, 13, RED, [255, 255, 255], '2nd IN 24H', 1.0);
}
function illM3(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [80, 90, 80], [50, 58, 52]);
  img.rect(x, y + 18, w, 3, [230, 230, 220]);
  for (let i = 0; i < 5; i++) {
    const jx = x + 14 + i * 30;
    img.fillPoly([[jx, y + 8], [jx + 12, y + 13], [jx, y + 18]], [30, 32, 36]);
  }
  plate(img, x + w - 86, y + h - 15, 80, 13, [245, 240, 230], INK, '5 JETS HIT', 1.0);
}
function illM4(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [60, 40, 34], [30, 24, 22]);
  img.rect(x + 20, y + 8, 20, 20, [24, 20, 18]);
  img.rect(x + 120, y + 10, 20, 18, [24, 20, 18]);
  img.fillPoly([[x + 24, y + 8], [x + 30, y + 0], [x + 36, y + 8]], [240, 140, 40]);
  img.fillPoly([[x + 124, y + 10], [x + 130, y + 2], [x + 136, y + 10]], [240, 170, 60]);
  plate(img, x + 52, y + h - 15, 76, 13, [245, 240, 230], INK, '800 KM', 1.1);
}
function illM5(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [30, 80, 110], [16, 48, 76]);
  img.rect(x + 14, y + 10, 90, 10, [40, 40, 44]);
  img.rect(x + 56, y + 4, 16, 6, [40, 40, 44]);
  img.circle(x + 150, y + 12, 6, INK);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    img.line(x + 150, y + 12, x + 150 + Math.cos(a) * 10, y + 12 + Math.sin(a) * 10, 1.5, INK);
  }
  img.line(x, y + 22, x + w, y + 22, 1.5, [120, 180, 210]);
  plate(img, x + 6, y + h - 15, 88, 13, [245, 240, 230], INK, '3 TANKERS HIT', 0.85);
}
function illM6(img: Img, x: number, y: number, w: number, h: number) {
  img.rect(x, y, w, h, PAPER2);
  const vals: [string, number][] = [['20%', 20], ['15%', 16], ['18%', 18]];
  vals.forEach(([lab, bh], i) => {
    const bx = x + 16 + i * 56;
    img.rect(bx, y + h - 4 - bh, 30, bh, i === 0 ? RED : [90, 90, 100]);
    drawText(img, lab, bx + 2, y + h - 8 - bh, 1.0, INK, 1.3);
  });
  plate(img, x + w - 88, y + 3, 82, 13, NAVY, [255, 255, 255], '14 PARTNERS', 0.9);
}
function illM7(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [200, 160, 100], [150, 110, 70]);
  img.rect(x + 16, y + 8, 54, 18, [120, 70, 50]);
  img.fillPoly([[x + 16, y + 8], [x + 43, y - 1], [x + 70, y + 8]], [90, 50, 36]);
  img.rect(x + 96, y + 12, 48, 14, [140, 90, 60]);
  plate(img, x + 6, y + h - 15, 112, 13, [245, 240, 230], INK, 'Tk 17,000 +36%', 1.0);
}
function illM8(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [120, 60, 30], [60, 30, 22]);
  img.rect(x, y + 20, w, 5, [30, 28, 26]);
  img.rect(x + 30, y + 10, 48, 10, [200, 60, 30]);
  img.circle(x + 42, y + 22, 3.5, INK);
  img.circle(x + 68, y + 22, 3.5, INK);
  img.fillPoly([[x + 100, y + 20], [x + 110, y + 4], [x + 120, y + 20]], [240, 150, 50]);
  plate(img, x + w - 46, y + 3, 40, 20, [245, 240, 230], RED, '31', 1.6);
}
function illM9(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, NAVY, [18, 24, 46]);
  img.rect(x + 8, y + 5, 46, 20, [245, 240, 230]);
  img.rect(x + 16, y + 2, 46, 20, [235, 228, 210]);
  for (let i = 0; i < 3; i++) img.rect(x + 22, y + 7 + i * 6, 34, 2, GREY);
  plate(img, x + 72, y + 2, 100, 14, [245, 240, 230], INK, '490,334', 1.3);
  drawText(img, 'LEAKED', x + 76, y + h - 2, 1.0, RED, 1.4);
}
function illM10(img: Img, x: number, y: number, w: number, h: number) {
  img.vgrad(x, y, w, h, [40, 90, 140], [24, 56, 96]);
  img.rect(x + 16, y + 6, 50, 16, [0, 40, 90]);
  img.rect(x + 16, y + 6, 50, 5, [200, 30, 40]);
  img.rect(x + 90, y + 6, 50, 16, [20, 90, 60]);
  img.circle(x + 115, y + 14, 4, [255, 220, 60]);
  plate(img, x + 6, y + h - 15, 84, 13, [245, 240, 230], INK, 'A$740m', 1.1);
}

// ---------------------------------------------------------- world map ----
const CONTINENTS: [number, number][][] = [
  [[0.02, 0.30], [0.08, 0.12], [0.20, 0.08], [0.30, 0.14], [0.28, 0.26], [0.20, 0.30], [0.16, 0.42], [0.08, 0.44], [0.04, 0.38]],
  [[0.26, 0.52], [0.33, 0.48], [0.38, 0.56], [0.35, 0.74], [0.30, 0.80], [0.26, 0.66]],
  [[0.46, 0.16], [0.52, 0.10], [0.58, 0.14], [0.56, 0.24], [0.50, 0.28], [0.45, 0.22]],
  [[0.46, 0.36], [0.56, 0.34], [0.61, 0.44], [0.57, 0.62], [0.52, 0.70], [0.48, 0.56], [0.45, 0.44]],
  [[0.58, 0.10], [0.78, 0.06], [0.94, 0.14], [0.96, 0.26], [0.88, 0.36], [0.76, 0.40], [0.64, 0.34], [0.58, 0.22]],
  [[0.80, 0.62], [0.90, 0.60], [0.94, 0.68], [0.88, 0.74], [0.81, 0.70]],
];
const PINS: [number, number][] = [
  [0.17, 0.27], [0.62, 0.40], [0.24, 0.38], [0.80, 0.34], [0.54, 0.36],
  [0.62, 0.20], [0.70, 0.24], [0.68, 0.48], [0.08, 0.30], [0.76, 0.38],
  [0.50, 0.44], [0.52, 0.12], [0.92, 0.66],
];
function drawMap(img: Img, x: number, y: number, w: number, h: number) {
  img.rect(x, y, w, h, [198, 218, 228]);
  for (const cont of CONTINENTS) {
    img.fillPoly(cont.map(([fx, fy]) => [x + fx * w, y + fy * h] as [number, number]), [188, 194, 168]);
  }
  img.rect(x, y, w, 2, INK);
  img.rect(x, y + h - 2, w, 2, INK);
  img.rect(x, y, 2, h, INK);
  img.rect(x + w - 2, y, 2, h, INK);
  PINS.forEach(([fx, fy], i) => {
    const px = x + fx * w, py = y + fy * h;
    img.circle(px, py, 8, RED);
    img.ring(px, py, 8, 1.5, [255, 255, 255]);
    const n = String(i + 1);
    drawTextC(img, n, px, py + (n.length > 1 ? 2.6 : 3.2), n.length > 1 ? 0.75 : 0.9, [255, 255, 255], 1.4);
  });
}

// -------------------------------------------------------------- page ------
function hero(img: Img, x: number, y: number, w: number, kicker: string, ill: (i: Img, a: number, b: number, c: number, d: number) => void,
  headline: string[], deck: string[], says: string[] | null, verdict: string | null, source: string) {
  ill(img, x, y, w, 72);
  chip(img, x + 6, y + 6, kicker, 1.15);
  let by = y + 104;
  for (const ln of headline) { drawText(img, ln, x, by, 3.4, INK, 1.35); by += 32; }
  if (says) {
    for (const ln of says) { drawText(img, ln, x, by + 2, 1.2, INK, 1.2); by += 15; }
    if (verdict) { drawText(img, verdict, x, by + 2, 1.2, RED, 1.45); by += 15; }
  } else {
    for (const ln of deck) { drawText(img, ln, x, by + 2, 1.3, INK, 1.15); by += 15; }
  }
  drawText(img, source, x, by + 14, 1.15, GREY, 1.2);
}
function gridCell(img: Img, x: number, y: number, w: number, kicker: string, ill: (i: Img, a: number, b: number, c: number, d: number) => void,
  headline: string[], deck: string[], says: string[] | null, verdict: string | null, source: string) {
  ill(img, x, y, w, 28);
  img.grain(x, y, w, 28, x * 7 + y, 100, [255, 255, 255]);
  drawText(img, kicker, x, y + 42, 1.0, RED, 1.35);
  let by = y + 62;
  for (const ln of headline) { drawText(img, ln, x, by, 2.3, INK, 1.3); by += 22; }
  if (says) {
    for (const ln of says) { drawText(img, ln, x, by, 0.95, INK, 1.2); by += 12; }
    if (verdict) { drawText(img, verdict, x, by, 0.95, RED, 1.45); by += 12; }
  } else {
    for (const ln of deck) { drawText(img, ln, x, by, 1.15, INK, 1.15); by += 14; }
  }
  drawText(img, source, x, by + 10, 1.1, GREY, 1.2);
}

function buildPage(): Img {
  const img = new Img();
  const M = 22, CW = 980;
  // eyebrow + masthead
  drawText(img, 'THE EVIDENCE DESK', M, 16, 1.5, RED, 1.4);
  drawText(img, 'ONE DAY • ONE PAGE • 35 STORIES', M + CW - textWidth('ONE DAY • ONE PAGE • 35 STORIES', 1.2), 16, 1.2, GREY, 1.2);
  drawTextC(img, 'Thursday 26 November 2026', 512, 78, 5.7, INK, 1.5);
  img.hline(M, 100, CW, INK, 2);
  drawTextC(img, "Macy's 100th parade postponed; Houthis claim a refinery hit; US growth hits 4.3%.", 512, 116, 1.7, INK, 1.2);
  drawTextC(img, 'HOW SURE:  C confirmed by 2+ outlets  •  O official  •  R reported  •  CL one-party claim', 512, 133, 1.25, INK, 1.2);
  // numbers band
  img.hline(M, 141, CW, INK, 1);
  const cellW = CW / 6;
  NUMBERS.forEach(([num, lab], i) => {
    const cx = M + cellW * i + cellW / 2;
    drawTextC(img, num, cx, 162, 3.0, i === 4 ? RED : INK, 1.35);
    drawTextC(img, lab, cx, 180, 1.1, GREY, 1.2);
    if (i > 0) img.vline(M + cellW * i, 147, 34, GREY, 1);
  });
  img.hline(M, 186, CW, INK, 1);
  // heroes
  const HX = [M, M + 331, M + 662], HW = 318;
  hero(img, HX[0], 192, HW, '1 · WEATHER · NEW YORK', illH1,
    ["Macy's parade", 'postponed to', 'Saturday'],
    ["Nor'easter gusts to 50 mph; first", 'delay ever; restarts Saturday 08:30.'],
    null, null, 'AP · REUTERS [C]');
  hero(img, HX[1], 192, HW, '2 · WAR · SAUDI', illH2,
    ['Houthis claim', 'refinery hit'],
    [],
    ['HOUTHIS SAY: refinery hit, fires', 'RIYADH SAYS: 4 drones downed, no damage'],
    'UNVERIFIED — DAMAGE UNCONFIRMED', 'REUTERS [CL]');
  hero(img, HX[2], 192, HW, '3 · ECONOMY · USA', illH3,
    ['US growth hits', '4.3% as core', 'inflation rises'],
    ['GDP revised 3.4% to 4.3%; core PCE', '3.3%; Dow 50,183, Nasdaq -0.6%.'],
    null, null, 'BEA · LABOR DEPT [C]');
  // middle grid, 2 rows x 5
  const GX = [M, M + 198.2, M + 396.4, M + 594.6, M + 792.8], GW = 187;
  const rows: [number, (i: Img, a: number, b: number, c: number, d: number) => void, string, string[], string[], string[] | null, string | null, string][] = [
    [446, illM1, '4 · SPACE', ['Shenzhou-24', 'docks in', 'orbit'], ['First Pakistani in', 'orbit; 90+ tests.'], null, null, 'XINHUA · REUTERS [O]'],
    [446, illM2, '5 · WAR · GAZA', ['Israeli', 'strike kills', 'Hamas chief'], ['Second security chief', 'in 24 hours.'], null, null, 'IDF · REUTERS [R]'],
    [446, illM3, '6 · WAR · UKRAINE', ['Ukraine hits', 'airfield; 5', 'jets hit'], ['Savasleyka, Nizhny', 'Novgorod; Putin warns.'], null, null, 'KYIV [R]'],
    [446, illM4, '7 · WAR · SAMARA', ['Two Samara', 'refineries', 'ablaze'], ['Kuybyshev + Syzran;', '1 dead in Samara.'], null, null, 'KYIV IND. · REUTERS [R]'],
    [446, illM5, '8 · WAR · HORMUZ', ['Two tankers', 'hit mines in', 'Hormuz'], [], ['IRAN SAYS: tanker, LNG hit', 'REUTERS: CANNOT VERIFY'], 'UNVERIFIED', 'REUTERS [CL]'],
    [620, illM6, '9 · TRADE', ['US proposes', 'tariffs on', '14 partners'], ['China 20%; EU 15%;', 'hearings in January.'], null, null, 'USTR · REUTERS [O]'],
    [620, illM7, '10 · LABOUR', ['Bangladesh', 'lifts wage', '36%'], ['12,500 to 17,000 taka', 'after weeks of protest.'], null, null, 'AL JAZEERA [C]'],
    [620, illM8, '11 · DISASTER', ['Cairo tanker', 'fire kills', '31'], ['Ring Road, Warraq;', '21 hurt; toll may rise.'], null, null, 'HEALTH MIN. · AP [C]'],
    [620, illM9, '12 · WAR · LEAK', ['Leaked data', '490,334', 'Russians'], [], ['BBC SAYS: 490,334 dead', 'KREMLIN DISPUTES IT'], 'REPORTED — DISPUTED', 'BBC RUSSIAN [R]'],
    [620, illM10, '13 · DIPLOMACY', ['Solomon', 'Islands', 'sign pact'], ['A$740m over 10 years;', 'Canberra; no base.'], null, null, 'AP · REUTERS [C]'],
  ];
  rows.forEach(([ry, ill, kick, head, deck, says, verdict, src], i) => {
    gridCell(img, GX[i % 5], ry, GW, kick, ill, head, deck, says, verdict, src);
  });
  // bottom band: map + index
  img.hline(M, 798, CW, INK, 1);
  drawText(img, 'WHERE IT HAPPENED — PINS 1–13', M, 812, 1.2, INK, 1.3);
  drawText(img, 'AND ALSO — STORIES 14–35', 288, 812, 1.2, INK, 1.3);
  drawMap(img, M, 818, 246, 170);
  INDEX_LINES.forEach((ln, i) => {
    const col = i < 11 ? 0 : 1;
    const row = i % 11;
    drawText(img, ln, 288 + col * 357, 830 + row * 15, 1.35, INK, 1.2);
  });
  // date check
  drawText(img, 'DATE CHECK — LEFT OUT ON PURPOSE · HOW CHECKED: grade + source on every story', M, 996, 1.1, RED, 1.35);
  LEFT_OUT.forEach((item, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    drawText(img, '× ' + item, M + col * 245, 1006 + row * 10, 0.95, INK, 1.2);
  });
  // light paper grain over the whole page, for a printed feel
  img.grain(0, 0, 1024, 1024, 777, 12000, [200, 192, 175]);
  img.grain(0, 0, 1024, 1024, 778, 6000, [228, 220, 205]);
  return img;
}

// ------------------------------------------------------------ main --------
function main() {
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(out, { recursive: true });
  let img: Img;
  if (process.env.FONT_SHEET === '1') { img = new Img(); drawSheet(img); }
  else img = buildPage();
  writeFileSync(join(out, 'entry.png'), encodePNG(img));
}
main();

// --------------------------------------------------------- font sheet -----
function drawSheet(img: Img) {
  const all = Object.keys(FONT);
  drawText(img, 'FONT SHEET — single-stroke vector glyphs', 24, 60, 2.6, INK, 1.3);
  let y = 110;
  const perRow = 12;
  for (let i = 0; i < all.length; i += perRow) {
    const row = all.slice(i, i + perRow);
    let x = 24;
    for (const ch of row) {
      drawText(img, ch, x, y + 34, 3.4, INK, 1.2);
      x += 80;
    }
    y += 62;
    if (y > 940) break;
  }
  // sample lines at the sizes the page actually uses
  const samples: [string, number][] = [
    ['Thursday 26 November 2026', 5.5],
    ["Macy's 100th Thanksgiving parade postponed to Saturday", 3.0],
    ['Houthis claim Ras Tanura refinery hit', 2.3],
    ['Shenzhou-24 docks; first Pakistani in orbit', 2.3],
    ['HOW SURE — C confirmed by 2+ outlets • O official • R reported • CL one-party claim', 1.2],
    ['DATE CHECK — LEFT OUT: BepiColombo Mercury orbit 21 Nov • Nvidia CEO return 24 Nov', 1.2],
    ['490,334  •  4.3%  •  189,000  •  Tk 17,000  •  A$740m  •  2,100', 2.2],
  ];
  y = 700;
  for (const [s, sc] of samples) {
    drawText(img, s, 24, y, sc, INK, 1.2);
    y += Math.round(10 * sc) + 26;
  }
}
