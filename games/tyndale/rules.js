/* Tyndale's Smugglers: the hold, the pieces, the searchers. Used by the game and by the solver that tests the voyages. */
const KIND = { bale: { w: 2, h: 1, soft: 1 }, sack: { w: 2, h: 2, soft: 1 }, barrel: { w: 1, h: 1 }, crate: { w: 3, h: 1 }, book: { w: 1, h: 1, book: 1 } };
/* A voyage: size of the hold, the cargo that must go aboard, fewest and most bundles of books, and what the searchers do.
   top: they lift whatever lies on top. side: they open the hatch and see column 0. rod: down through a column. poke: a rod from the left through a row (0 = bottom).
   bilge: the bottom row gets wet. trim: as many bundles left of the mast as right of it. */
const VOYAGES = [
  { cols: 4, rows: 3, cargo: { bale: 4 }, min: 2, max: 4, checks: [['top']] },
  { cols: 5, rows: 4, cargo: { bale: 4, sack: 1 }, min: 2, max: 5, checks: [['top'], ['side']] },
  { cols: 5, rows: 4, cargo: { bale: 4, barrel: 2, sack: 1 }, min: 2, max: 5, checks: [['top'], ['rod', 1], ['rod', 3]] },
  { cols: 5, rows: 4, cargo: { bale: 3, barrel: 3, crate: 1 }, min: 2, max: 5, checks: [['bilge'], ['top'], ['rod', 2]] },
  { cols: 5, rows: 5, cargo: { bale: 4, barrel: 2, sack: 1, crate: 1 }, min: 2, max: 5, checks: [['trim'], ['top'], ['side'], ['rod', 1]] },
  { cols: 5, rows: 5, cargo: { bale: 4, barrel: 4, crate: 1 }, min: 3, max: 5, checks: [['bilge'], ['top'], ['rod', 3], ['poke', 1]] },
  { cols: 5, rows: 5, cargo: { bale: 3, barrel: 4, sack: 1, crate: 1 }, min: 2, max: 4, checks: [['bilge'], ['trim'], ['top'], ['side'], ['rod', 1], ['rod', 3], ['poke', 2]] },
];
const dims = p => { const K = KIND[p.k]; return p.r ? [K.h, K.w] : [K.w, K.h]; };
/* Pieces fall one after another. Returns the resting place of each, or null for one that does not fit. */
function settle(list, cols, rows) {
  const top = Array(cols).fill(0), grid = Array.from({ length: rows }, () => Array(cols).fill(-1)), out = [];
  list.forEach((p, i) => { const [w, h] = dims(p); if (p.c + w > cols) { out.push(null); return; } let y = 0; for (let k = 0; k < w; k++) y = Math.max(y, top[p.c + k]); if (y + h > rows) { out.push(null); return; } for (let a = 0; a < w; a++) { top[p.c + a] = y + h; for (let b = 0; b < h; b++) grid[y + b][p.c + a] = i; } out.push({ x: p.c, y, w, h }); });
  return { grid, at: out };
}
/* One check. Returns { hit: [pieces found or spoiled], path: cells the rod went through } */
function inspect([what, n], list, S, cols, rows) {
  const g = S.grid, book = i => i >= 0 && KIND[list[i].k].book, hit = new Set(), path = [];
  if (what === 'top') for (let c = 0; c < cols; c++) { for (let r = rows - 1; r >= 0; r--) if (g[r][c] >= 0) { path.push([c, r]); if (book(g[r][c])) hit.add(g[r][c]); break; } }
  if (what === 'side') for (let r = 0; r < rows; r++) { path.push([0, r]); if (book(g[r][0])) hit.add(g[r][0]); }
  if (what === 'bilge') for (let c = 0; c < cols; c++) { path.push([c, 0]); if (book(g[0][c])) hit.add(g[0][c]); }
  if (what === 'rod') for (let r = rows - 1; r >= 0; r--) { const i = g[r][n]; path.push([n, r]); if (i < 0) continue; if (book(i)) { hit.add(i); break; } if (!KIND[list[i].k].soft) { path.stop = 1; break; } }
  if (what === 'poke') for (let c = 0; c < cols; c++) { const i = g[n][c]; path.push([c, n]); if (i < 0) continue; if (book(i)) { hit.add(i); break; } if (!KIND[list[i].k].soft) { path.stop = 1; break; } }
  if (what === 'trim') { let L = 0, R = 0; const mid = (cols - 1) / 2; list.forEach((p, i) => { if (!KIND[p.k].book || !S.at[i]) return; if (p.c < mid) L++; else if (p.c > mid) R++; }); if (L !== R) { list.forEach((p, i) => { if (KIND[p.k].book && (L > R ? p.c < mid : p.c > mid)) hit.add(i); }); } path.L = L; path.R = R; }
  return { hit: [...hit], path };
}
