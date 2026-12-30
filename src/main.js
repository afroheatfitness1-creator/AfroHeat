import { createWorld } from './world.js';
import { $, $$, reduced, startShared } from './shared.js';
import { startTeam, startFilm } from './coaches.js';
import { startTikTok } from './tiktok.js';
import { startBar } from './plans.js';
import { lerp, clamp, smooth } from './kit.js';

// these sections moved to their own pages; old links to them still work
const MOVED = { '#coaches': '/about', '#press': '/about#press', '#look': '/about#look', '#first-visit': '/classes#first-visit' };
if (MOVED[location.hash]) location.replace(MOVED[location.hash]);

const root = document.documentElement, canvas = $('#gym');

/* ---------- backdrop colours, one per stop ---------- */
const BG = ['#f2c6d8', '#361266', '#1a0733', '#f0694e', '#efc3a8', '#2a1048', '#c4e5de', '#220b38'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], t))).join(' ')})`;

const stages = $$('.stage'), INK = stages.map(s => s.dataset.ink);
const panels = stages.map(s => $('.panel', s));
stages.forEach((s, i) => { s.style.setProperty('--ink', INK[i]); s.style.color = INK[i]; });

/* ---------- room wheel: the floor plan doubles as navigation ---------- */
const NAMES = ['Gym Floor', 'Studio', 'Kickboxing', 'Glam Room', 'Massage Room', 'Children’s Room'];
const FILL = ['#7a3fc4', '#f60696', '#ee3a12', '#c0f675', '#ea1e66', '#5adeea']; // the poster colours
const wheel = $('.wheel'), wsvg = $('.wheel svg');
wsvg.innerHTML = NAMES.map((n, i) => {
  const a = (i - .5) * Math.PI * 2 / NAMES.length, b = a + Math.PI * 2 / NAMES.length, P = (r, t) => `${(Math.sin(t) * r).toFixed(1)} ${(-Math.cos(t) * r).toFixed(1)}`;
  return `<a href="#${stages[i + 1].id}" aria-label="${n}"><title>${n}</title><path fill="${FILL[i]}" d="M${P(16, a)}L${P(46, a)}A46 46 0 0 1 ${P(46, b)}L${P(16, b)}Z"/></a>`;
}).join('');
const wlinks = $$('a', wsvg);

/* ---------- scroll to world position ---------- */
let marks = [], solid = [0, 0], current = -1;
function measure() {
  const vh = innerHeight, top = e => e.getBoundingClientRect().top + scrollY;
  marks = stages.map(s => { const a = top(s); return [a, a + Math.max(0, s.offsetHeight - vh)]; });
  const s = $('#solid'); solid = [top(s), top(s) + s.offsetHeight];
}
function posAt(y) {
  for (let i = 0; i < marks.length; i++) {
    if (y <= marks[i][1]) {
      if (y >= marks[i][0] || i === 0) return i;
      const a = marks[i - 1][1];
      return i - 1 + smooth((y - a) / (marks[i][0] - a));
    }
  }
  return marks.length - 1;
}
let world = null;
const header = $('.top'), headFade = 16, own = $$('#schedule, #membership');
function onScroll() {
  const y = scrollY, p = posAt(y), i = Math.min(Math.floor(p), BG.length - 2), f = p - i, now = Math.round(p);
  root.style.setProperty('--bg', mix(BG[i], BG[i + 1], smooth((f - .2) / .6)));
  const overSolid = y + 40 > solid[0] && y + 40 < solid[1];
  root.style.setProperty('--ink', overSolid ? '#ffe9e2' : INK[now]);
  $('.top').classList.toggle('over', overSolid);
  // each panel clears before the backdrop turns to the next room's colour, and its text never runs under the header
  const edge = header.offsetHeight - headFade;
  panels.forEach((el, k) => {
    const o = clamp(1 - (Math.abs(p - k) - .1) / .24); el.style.opacity = o.toFixed(3);
    const cut = o ? edge - el.getBoundingClientRect().top : 0;
    el.style.maskImage = cut > 0 && el.getBoundingClientRect().top < -1 ? `linear-gradient(transparent ${cut.toFixed(0)}px, #000 ${(cut + 20).toFixed(0)}px)` : '';
  });
  if (now !== current) {
    current = now;
    wlinks.forEach((a, k) => (k === now - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    $('.wheel-name').textContent = NAMES[now - 1] || '';
  }
  wheel.classList.toggle('off', p < .5 || p > NAMES.length + .02 || y + innerHeight * .75 > solid[0]);
  // phones keep call and book within thumb reach, except where the page already offers both
  const busy = p < .5 || y + innerHeight * .6 > solid[1] || own.some(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight * .7 && r.bottom > innerHeight * .4; });
  $('#quick').classList.toggle('show', !busy); $('#quick').inert = busy;
  world?.setVisible(!(y > solid[0] && y + innerHeight < solid[1]));
  world?.go(p);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measure(); onScroll(); });
new ResizeObserver(() => { measure(); onScroll(); }).observe($('main'));

startBar();

/* ---------- tapping the models ---------- */
const act = (room, obj, dir) => world?.rooms[room].act(obj, dir);

/* ---------- pointer: tap models, drag to turn ---------- */
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, lx: e.clientX, t: e.timeStamp, moved: false, touch: e.pointerType === 'touch' }; });
addEventListener('pointermove', e => {
  if (!world) return;
  if (e.pointerType !== 'touch') world.pointer(e.clientX, e.clientY);
  if (down) {
    if (!down.moved && Math.abs(e.clientX - down.x) > 6) { down.moved = true; world.dragStart(); canvas.classList.add('held'); $('#drag-hint').style.visibility = 'hidden'; }
    if (down.moved) { world.dragMove(e.clientX - down.lx, (e.timeStamp - down.t) / 1000); down.lx = e.clientX; down.t = e.timeStamp; }
  } else if (e.target === canvas) canvas.classList.toggle('hot', !!world.pick(e.clientX, e.clientY));
});
const release = e => {
  if (!down) return;
  if (down.moved) world?.dragEnd();
  else if (e.type === 'pointerup' && world && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
    const h = world.pick(e.clientX, e.clientY);
    if (h?.hero) stages[h.room + 1].scrollIntoView();
    else if (h) act(h.room, h.root, { x: (Math.random() - .5) * 1.4, z: -1 });
  }
  down = null; canvas.classList.remove('held');
};
addEventListener('pointerup', release); addEventListener('pointercancel', release);

/* ---------- start ---------- */
startShared(); startTeam($('.crew'), { reduced }); startFilm($('.film-section'), { reduced }); startTikTok($('.tok'), { reduced }); measure(); onScroll();
// wall murals are painted with the display face, so wait for it (briefly)
const font = Promise.all(['900 100px "Anybody Variable"', '700 100px "Inter"'].map(f => document.fonts.load(f)));
Promise.race([font, new Promise(r => setTimeout(r, 2500))]).finally(() => {
  try {
    world = createWorld(canvas, { reduced });
  } catch (err) {
    console.warn('3D scene unavailable, showing the page without it.', err);
    $('#drag-hint').hidden = true;
  }
  onScroll();
});
