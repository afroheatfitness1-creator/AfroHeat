// The AfroHeat wordmark, traced from the original artwork (10 units tall, y up).
// One source for both the SVG in the page and the extruded 3D sign.
const rect = (x0, y0, x1, y1) => ({ o: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
/** A rounded corner: points on a quarter circle around cx, cy, starting at a quarter turns. */
const arc = (cx, cy, r, a) => Array.from({ length: 9 }, (_, i) => { const t = (a + i / 8) * Math.PI / 2; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });

const A = [{ o: [[0, 0], [8.55, 0], [5.7, 10], [2.87, 10]], h: [[2.85, 2.05], [5.68, 2.05], [4.33, 7], [4.2, 7]] }];
const F = [rect(1.32, 0, 3.65, 10), rect(3.65, 7.75, 6.75, 10), rect(0, 3.95, 6.75, 6.15)];
const R = [{
  o: [[0, 0], [2.3, 0], [2.3, 3.55], [3.62, 3.55], [5, 0], [7.45, 0], [6.08, 3.6], [6.75, 4.1], [7.1, 4.7], [7.22, 5.3], ...arc(5.42, 8.2, 1.8, 0), [0, 10]],
  h: [[2.3, 5.65], [4.88, 5.65], [4.88, 7.85], [2.3, 7.85]]
}];
const O = [{
  o: [...arc(5.5, 8, 2, 0), ...arc(2, 8, 2, 1), ...arc(2, 5.05, 2, 2), ...arc(5.5, 5.05, 2, 3)],
  h: [[2.33, 5.3], [5.12, 5.3], [5.12, 7.85], [2.33, 7.85]]
}, rect(.08, 0, 7.42, 2.15)];
const H = [rect(0, 0, 2.35, 10), rect(5.35, 0, 7.67, 10), { o: [[2.35, 5.95], [5.35, 5.3], [5.35, 7.5], [2.35, 8.1]] }, { o: [[2.35, 2.35], [5.35, 1.7], [5.35, 3.9], [2.35, 4.5]] }];
const E = [rect(.9, 0, 3.2, 10), rect(3.2, 7.85, 7.58, 10), rect(0, 4.05, 6.7, 6.25), rect(3.2, 0, 7.58, 2.25)];
const T = [rect(0, 7.9, 7.4, 10), rect(2.47, 3.2, 4.85, 7.9), rect(2.47, 0, 4.85, 2.2)];

// each letter sits where the artwork puts it: the slanted As tuck into their neighbours
const WORD = [[A, 0], [F, 8.4], [R, 16.5], [O, 24.57], [H, 33.45], [E, 41.92], [A, 50.15], [T, 58.2]], WIDTH = 65.6;
export function layout() {
  const letters = WORD.map(([ps, x]) => { const shift = pts => pts.map(([a, b]) => [a + x, b]); return ps.map(p => ({ o: shift(p.o), h: p.h && shift(p.h) })); });
  return { letters, width: WIDTH };
}

export function logoSVG() {
  const { letters, width } = layout();
  const d = pts => 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${(10 - y).toFixed(2)}`).join('L') + 'Z';
  // one path per polygon, so overlapping strokes never cancel each other out
  const paths = letters.flat().map(p => `<path fill-rule="evenodd" d="${d(p.o)}${p.h ? d(p.h) : ''}"/>`).join('');
  return `<svg viewBox="0 0 ${width.toFixed(2)} 10" fill="currentColor" aria-hidden="true">${paths}</svg>`;
}
