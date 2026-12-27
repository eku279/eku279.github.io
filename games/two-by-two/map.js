'use strict';
/* Turns the fills in data.js into grids. Grids are made once. */
const SOLID = 'TCP~#OfwFE';
const grids = {};
function mapGrid(id) {
  if (grids[id]) return grids[id];
  const m = MAPS[id], g = Array.from({ length: m.h }, () => Array(m.w).fill('.'));
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < m.w && y < m.h) g[y][x] = c; };
  for (let x = 0; x < m.w; x++) { put(x, 0, m.edge); put(x, m.h - 1, m.edge); }
  for (let y = 0; y < m.h; y++) { put(0, y, m.edge); put(m.w - 1, y, m.edge); }
  for (const [c, x, y, w, h] of m.r) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  for (let i = 0; i < m.d.length; i += 2) for (const p of m.d[i + 1].split(' ')) { const [x, y] = p.split(',').map(Number); put(x, y, m.d[i]); }
  return grids[id] = g;
}
function solidAt(id, x, y) {
  const m = MAPS[id], g = mapGrid(id);
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
  if (SOLID.includes(g[y][x]) || m.signs[x + ',' + y]) return true;
  return m.objs.some(o => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
}
