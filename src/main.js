import { createWorld } from './world.js';
import { $, $$, reduced, startShared } from './shared.js';
import { startTeam } from './coaches.js';
import { startTikTok } from './tiktok.js';
import { startBar } from './plans.js';
import { lerp, clamp, smooth } from './kit.js';

// these sections moved to their own pages; old links to them still work
const MOVED = { '#coaches': '/about', '#press': '/about#press', '#look': '/about#gallery', '#first-visit': '/classes#first-visit' };
if (MOVED[location.hash]) location.replace(MOVED[location.hash]);

const root = document.documentElement, canvas = $('#gym');

/* ---------- backdrop colours, one per stop ---------- */
const BG = ['#f2c6d8', '#361266', '#1a0733', '#f0694e', '#efc3a8', '#2a1048', '#f7b0d2', '#220b38'];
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
const header = $('.top'), headFade = 16, own = $$('#schedule, #membership, #social');
function onScroll() {
  const y = scrollY, p = posAt(y), i = Math.min(Math.floor(p), BG.length - 2), f = p - i, now = Math.round(p);
  root.style.setProperty('--bg', mix(BG[i], BG[i + 1], smooth((f - .2) / .6)));
  const overSolid = y + 40 > solid[0] && y + 40 < solid[1];
  root.style.setProperty('--ink', overSolid ? '#ffe9e2' : INK[now]);
  $('.top').classList.toggle('over', overSolid);
  // each panel clears before the backdrop turns to the next room's colour, and its text never runs under the header
  const edge = header.offsetHeight - headFade;
  panels.forEach((el, k) => {
    let o = clamp(1 - (Math.abs(p - k) - .1) / .24);
    if (innerWidth / innerHeight < 1.15 && marks[k]) o *= clamp(1 - (y - marks[k][1]) / (innerHeight * .1)); // stacked layout: gone before it slides up over the models
    el.style.opacity = o.toFixed(3);
    const cut = o ? edge - el.getBoundingClientRect().top : 0;
    el.style.maskImage = cut > 0 && el.getBoundingClientRect().top < -1 ? `linear-gradient(transparent ${cut.toFixed(0)}px, #000 ${(cut + 20).toFixed(0)}px)` : '';
  });
  if (now !== current) {
    current = now;
    wlinks.forEach((a, k) => (k === now - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    $('.wheel-name').textContent = NAMES[now - 1] || '';
  }
  wheel.classList.toggle('off', p < .5 || p > NAMES.length + .02 || y + innerHeight * .75 > solid[0]);
  // phones keep Get in Touch and Follow Us within thumb reach, except where the page already offers them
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
    if (down.moved) { world.dragMove(e.clientX - down.lx, (e.timeStamp - down.t) / 1000, down.touch && current > 0); down.lx = e.clientX; down.t = e.timeStamp; }
  } else if (e.target === canvas) canvas.classList.toggle('hot', !!world.pick(e.clientX, e.clientY));
});
const release = e => {
  if (!down) return;
  if (down.moved) {
    world?.dragEnd();
    // on a phone, a sideways swipe turns the round gym to the next room or back to the one before
    const dx = e.clientX - down.x, next = current + (dx < 0 ? 1 : -1);
    if (down.touch && e.type === 'pointerup' && Math.abs(dx) > 40 && current > 0 && next > 0 && next <= NAMES.length) stages[next].scrollIntoView();
  }
  else if (e.type === 'pointerup' && world && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
    const h = world.pick(e.clientX, e.clientY);
    if (h?.hero) stages[h.room + 1].scrollIntoView();
    else if (h) act(h.room, h.root, { x: (Math.random() - .5) * 1.4, z: -1 });
  }
  down = null; canvas.classList.remove('held');
};
addEventListener('pointerup', release); addEventListener('pointercancel', release);

/* ---------- phones: one swipe up or down moves exactly one room ----------
   In the rooms the page follows the finger from here and then slides to the next stop, so the phone's own
   scrolling never stops halfway. The long sections below scroll as usual. */
const phone = matchMedia('(hover: none) and (pointer: coarse)');
const slide = top => scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
const starts = () => [...marks.slice(0, -1).map(m => m[0]), solid[0]]; // the hero, each room, then the page below
let swipe = null, took = false, loose = false, startY = 0, rest = 0;
/** The stop we are at. Past halfway to the next one counts as there, so two quick swipes move two rooms. */
function stopAt(y) {
  const s = starts(), i = s.findLastIndex(m => y >= m - 4);
  return i < s.length - 1 && y - marks[i][1] > (s[i + 1] - marks[i][1]) / 2 ? i + 1 : Math.max(i, 0);
}
function swipeStart(e) {
  swipe = null;
  if (!phone.matches || e.touches.length > 1 || scrollY > solid[0] + 4) return;
  const t = e.touches[0], i = stopAt(scrollY), s = starts(), below = i === s.length - 1;
  swipe = { x: t.clientX, y: t.clientY, from: scrollY, i, s, head: s[i], tail: below ? s[i] : marks[i][1], below, way: '' };
}
function swipeMove(e) {
  if (!swipe) return;
  if (e.touches.length > 1 || !e.cancelable) { swipe = null; return; }
  const w = swipe, t = e.touches[0], dy = w.y - t.clientY, dx = w.x - t.clientX;
  if (!w.way) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
    w.way = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
    // leave it to the phone: pulling down at the very top, reading a room taller than the screen, and the page below
    const reading = dy > 0 ? w.from >= w.head - 4 && w.from < w.tail - 60 : w.from > w.head + 60 && w.from <= w.tail + 4;
    if (w.way === 'y' && (reading || (dy > 0 ? w.below : w.i === 0 && w.from < 4))) { swipe = null; return; }
    if (w.way === 'y' && down) { if (down.moved) world?.dragEnd(); down = null; canvas.classList.remove('held'); }
  }
  e.preventDefault();
  if (w.way === 'y') scrollTo({ top: clamp(w.from + dy, w.s[Math.max(0, w.i - 1)], w.s[Math.min(w.s.length - 1, w.i + 1)]), behavior: 'instant' });
}
function swipeEnd(e) {
  const w = swipe; swipe = null;
  if (w?.way !== 'y') return;
  took = true;
  const dy = w.y - e.changedTouches[0].clientY;
  if (e.type === 'touchcancel' || Math.abs(dy) < 30) slide(w.s[w.i]);
  else if (dy > 0) slide(w.s[w.i + 1] ?? w.s[w.i]);
  else slide(w.from > w.tail + 4 ? w.head : w.s[Math.max(0, w.i - 1)]);
}
for (const el of [canvas, wheel, $('#schedule'), ...panels.slice(0, -1)]) {
  el.addEventListener('touchstart', swipeStart, { passive: true }); el.addEventListener('touchmove', swipeMove, { passive: false });
  el.addEventListener('touchend', swipeEnd); el.addEventListener('touchcancel', swipeEnd);
}
// a long scroll up from the page below can still stop between two rooms: finish the move to the nearer one.
// Only after a finger scroll the phone did itself (loose), so it never cuts short a jump from the colour wheel or a link
const settle = () => {
  clearTimeout(rest);
  if (phone.matches && loose) rest = setTimeout(() => { const y = scrollY, i = stopAt(y); if (y < solid[0] - 2 && (y < starts()[i] - 2 || y > marks[i][1] + 2)) slide(y < starts()[i] ? starts()[i] : marks[i][1]); }, 180);
};
addEventListener('touchstart', e => { took = loose = false; startY = e.touches[0].clientY; clearTimeout(rest); }, { passive: true });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { loose = !e.touches.length && !took && Math.abs(e.changedTouches[0].clientY - startY) > 10; settle(); }, { passive: true });
addEventListener('scroll', settle, { passive: true });

/* ---------- the four photos lie in a pile and fan open like a hand of cards when they come into view ---------- */
function startDeck(deck) {
  deck.classList.add('shut');
  new IntersectionObserver(([e]) => deck.classList.toggle('shut', !e.isIntersecting), { threshold: .45 }).observe(deck);
}

/* ---------- start ---------- */
startShared(); startTeam($('.crew'), { reduced }); startDeck($('.deck')); startTikTok($('.tok'), { reduced }); measure(); onScroll(); loose = true; settle(); // in case she swiped while this was still loading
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
