// The coaches walk out of the mural wall. A pinned CSS 3D scene driven by scroll:
// Hamrawit comes forward with her story, then Selina and Fre step in on either side of her.
import { logoSVG } from './logo.js';
import { lerp, clamp, smooth, damp } from './kit.js';

/** One painted leaf, 100 x 200, stem at the bottom. */
let leafId = 0;
function leaf(fill, vein) {
  const id = `leaf${leafId++}`, blade = 'M50 196C8 168-10 84 50 2C110 84 92 168 50 196Z';
  let v = '';
  for (let i = 0; i < 8; i++) { const y = 176 - i * 19, w = 44 * Math.sin((i + 1.6) / 10 * Math.PI); v += `M50 ${y}Q${50 - w * .6} ${y - 8} ${50 - w} ${y - 25}M50 ${y}Q${50 + w * .6} ${y - 8} ${50 + w} ${y - 25}`; }
  return `<svg viewBox="0 0 100 200" aria-hidden="true"><clipPath id="${id}"><path d="${blade}"/></clipPath><path fill="${fill}" d="${blade}"/><path clip-path="url(#${id})" fill="none" stroke="${vein}" stroke-width="2" stroke-linecap="round" d="M50 200V10${v}"/></svg>`;
}
const PAINT = { pink: ['#c55aa6', '#f0a5d5'], lilac: ['#9b6cc0', '#d3b1ec'], green: ['#2f7d55', '#7cc793'], plum: ['#6d2a78', '#a65bb0'] };
// layer, colour, left %, bottom %, height (vmin), turn
const WALL = [['pink', 2, 6, 62, -24], ['green', 10, -14, 40, 14], ['lilac', -4, 38, 56, -52], ['plum', 25, -20, 40, 34], ['pink', 90, 8, 64, 26], ['lilac', 80, -10, 52, -12], ['green', 98, 40, 54, 50], ['plum', 72, -16, 44, -34]];
const FRONT = [['green', -3, -20, 48, 22], ['pink', 7, -28, 42, 40], ['plum', -7, 4, 40, 58], ['green', 95, -20, 50, -20], ['lilac', 86, -28, 42, -38], ['pink', 102, 6, 40, -60]];
const leaves = (list, n) => list.map(([c, x, y, h, r], i) => `<i class="leaf" style="left:${x}%;bottom:${y}%;height:${h}vmin;--r:${r}deg;--d:${(-i * 1.3 - n).toFixed(1)}s">${leaf(...PAINT[c])}</i>`).join('');

/** Team photo: tips up from the floor as it scrolls in, and the group lifts away from the room behind them. */
export function startTeam(root, { reduced }) {
  const scene = root.querySelector('.crew-scene'), room = root.querySelector('.crew-room img'), group = root.querySelector('.crew-group'), plates = [...root.querySelectorAll('.crew-plate')];
  let near = false, raf = 0, last = 0, mx = 0, my = 0;
  const cur = { e: 0, x: 0, y: 0 };
  function draw() {
    const e = smooth(cur.e), pop = smooth(cur.e * 1.35 - .35), w = scene.offsetWidth;
    scene.style.transform = `translateY(${((1 - e) * w * .06).toFixed(1)}px) rotateX(${((1 - e) * 42 - cur.y * 2.5).toFixed(2)}deg) rotateY(${(cur.x * 5).toFixed(2)}deg) scale(${lerp(.74, .94, e).toFixed(3)})`;
    group.style.transform = `translateZ(${(pop * w * .075).toFixed(1)}px) scale(${lerp(1, .985, pop).toFixed(3)})`;
    room.style.transform = `scale(1.06) translate(${(-cur.x * 1).toFixed(2)}%, ${(-cur.y * .8).toFixed(2)}%)`;
    plates.forEach((p, k) => { const n = 2 - k; p.style.transform = `translate3d(${(n * w * .011 * pop).toFixed(1)}px, ${(-n * w * .011 * pop).toFixed(1)}px, ${-n * 24}px)`; });
  }
  function frame(t) {
    raf = near && !document.hidden ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const r = root.getBoundingClientRect(), want = reduced ? 1 : clamp((innerHeight - r.top) / Math.min(innerHeight * .95, r.height));
    cur.e = reduced ? 1 : damp(cur.e, want, 7, dt); cur.x = damp(cur.x, reduced ? 0 : mx, 4, dt); cur.y = damp(cur.y, reduced ? 0 : my, 4, dt);
    draw();
  }
  const wake = () => { if (near && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }, { rootMargin: '15% 0px' }).observe(root);
  document.addEventListener('visibilitychange', wake);
  root.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  root.addEventListener('pointerleave', () => { mx = my = 0; });
  draw();
}

/** The film swings to face you as it scrolls in; pressing play swaps the still for the YouTube player. */
export function startFilm(root, { reduced }) {
  const film = root.querySelector('.film'), play = root.querySelector('.film-play');
  play.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/LcfOH3lDKuM?autoplay=1&rel=0&playsinline=1'; f.title = 'The Vision for AfroHeat'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.style.opacity = 0; film.append(f); film.classList.add('loading'); play.disabled = true; // the picture stays until the player is ready
    f.addEventListener('load', () => { f.style.opacity = 1; film.classList.remove('loading'); play.remove(); f.focus(); }, { once: true });
  });
  if (reduced) return;
  const turn = () => { const r = root.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const e = 1 - smooth((innerHeight - r.top) / (innerHeight * .95)); film.style.transform = `translate3d(${(e * 90).toFixed(1)}px, 0, ${(-e * 420).toFixed(0)}px) rotateY(${(-e * 48).toFixed(2)}deg)`; };
  addEventListener('scroll', turn, { passive: true }); addEventListener('resize', turn); turn();
}

/** With `intro` (the About page) she walks forward by herself as the page opens, and scrolling carries on from there. */
export function startCoaches(root, { reduced, intro = false }) {
  const $ = s => root.querySelector(s), stage = $('.c-stage'), scene = $('.c-scene'), story = $('.story'), sign = $('.c-sign'), team = $('.c-team');
  $('.c-sign').innerHTML = logoSVG();
  $('.c-wall').insertAdjacentHTML('beforeend', leaves(WALL, 0));
  $('.c-front').innerHTML = leaves(FRONT, 2);
  const figs = [...root.querySelectorAll('.c-fig')].map(el => ({ el, img: el.querySelector('img') }));
  const names = [...root.querySelectorAll('.c-names button')], cards = names.map(n => root.querySelector('#' + n.getAttribute('aria-controls')));
  /** Opens one coach's card and closes the others; -1 closes them all. */
  const pick = i => { if (i === picked) return; picked = i; cards.forEach((c, k) => { c.hidden = k !== i; names[k].setAttribute('aria-expanded', k === i); }); rise(); };
  /** How far she has to rise so that her chin (30% down the picture, 36% in Hamrawit's) stays above her open card. */
  const rise = () => {
    if (picked < 0) return;
    const h = figs[picked].el.offsetHeight * (picked || wide ? 1 : 1.04), near = 1300 / (1300 - (picked ? 20 : -120) - (wide ? 150 : 90)), chin = H - (h * (picked ? .7 : wide ? .6 : .64) - H * .04 + (picked || wide ? 0 : H * .3)) * near;
    const beside = wide && picked && apart - figs[picked].el.offsetWidth * .25 > cards[picked].offsetWidth / 2;
    lifts[picked] = beside ? 0 : Math.max(0, (chin - cards[picked].offsetTop + 14) / near);
  };

  let W = 1, H = 1, apart = 0, lift = 0, span = 1, topY = 0, wide = true, near = false, raf = 0, last = 0, shown = -1;
  const lifts = [0, 0, 0];
  let picked = -1, hover = -1, mx = 0, my = 0;
  let arrived = !intro, here = !intro;
  if (intro) { const go = () => { here = true; }; root.querySelector('.hamrawit img').decode().then(go, go); setTimeout(go, 6000); } // she sets off once her photo has loaded
  const cur = { q: intro && !reduced ? .07 : 0, mx: 0, my: 0, f: [0, 0, 0], card: 0 };

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; wide = W / H >= 1.15; topY = root.getBoundingClientRect().top + scrollY; span = Math.max(1, root.offsetHeight - H);
    apart = wide ? W * .275 : Math.min(W * .26, figs[1].el.offsetWidth * .4); // how far Selina and Fre stand from the middle
    lift = wide ? 0 : story.offsetHeight - 80; // on tall screens Hamrawit stands on top of her story
    rise();
    names.forEach((n, i) => { n.style.left = i ? `calc(50% + ${(i === 1 ? -1 : 1) * Math.max(apart, 128)}px)` : '50%'; });
  }
  const progress = () => { const p = clamp((scrollY - topY) / span); return intro ? lerp(.36, 1, p) : p; };

  function draw(t) {
    const q = cur.q, a = smooth(q / .24), b = smooth((q - .46) / .26), come = [a, smooth((q - .5) / .28), smooth((q - .58) / .28)];
    scene.style.transform = `rotateX(${(-cur.my * 2.2).toFixed(3)}deg) rotateY(${(cur.mx * 5).toFixed(3)}deg)`;
    figs.forEach((g, i) => {
      const c = come[i], f = cur.f[i], side = i === 1 ? -1 : 1;
      let x, z, turn, up = 0, scale = 1;
      if (i === 0) { // the founder: forward on the right, then back to the middle
        const x1 = wide ? W * .21 : 0;
        x = lerp(lerp(W * .04, x1, a), 0, b); z = lerp(-2600, 0, a); z = lerp(z, -120, b); turn = lerp(lerp(26, -7, a), 0, b);
        scale = lerp(1, wide ? .96 : 1.04, b); up = wide ? 0 : lerp(lift, H * .3, b);
      } else {
        x = side * lerp(W * .1, apart, c); z = lerp(-2600, 20, c); turn = -side * lerp(34, 8, c);
      }
      up += f * cur.card * lifts[i]; z += f * (wide ? 150 : 90); x -= side * f * W * .02 * (i ? 1 : 0);
      const step = Math.sin(c * Math.PI * 5) * (1 - c) * H * .022, breathe = reduced ? 0 : Math.sin(t / 1700 + i * 2) * H * .0022;
      g.el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${(step + breathe - up).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      const others = Math.max(...cur.f) * (1 - f) * b;
      g.el.style.opacity = clamp(i ? c * 7 : 1).toFixed(3);
      g.img.style.filter = `brightness(${(lerp(.28, 1, clamp(c * 1.25)) * (1 - others * .3)).toFixed(3)})`;
    });
    const enter = intro ? 1 : clamp((q - .1) / .1), s = enter * (1 - clamp((q - .46) / .08)), m = clamp((q - .7) / .12);
    story.style.opacity = s.toFixed(3); story.style.visibility = s > .02 ? 'visible' : 'hidden';
    story.style.transform = `translate3d(0, ${((1 - enter) * 46 - clamp((q - .46) / .08) * 46).toFixed(1)}px, 0)`;
    sign.style.opacity = ((1 - clamp((q - .62) / .12)) * (wide && innerHeight < 780 ? 1 - s * .88 : 1)).toFixed(3); // the sign goes dark where the heading lights up
    team.style.opacity = (m * (1 - cur.card)).toFixed(3); // the title makes way for the open card
    team.style.visibility = m > .02 ? 'visible' : 'hidden';
    names.forEach((n, i) => { const e = clamp((q - .72 - [0, .03, .06][i]) / .1); n.style.opacity = e.toFixed(3); n.style.visibility = e > .02 ? 'visible' : 'hidden'; n.style.translate = `0 ${((1 - e) * 24).toFixed(1)}px`; });
    const active = q > .8 ? (picked >= 0 ? picked : hover) : -1;
    if (active !== shown) { shown = active; names.forEach((n, i) => { n.classList.toggle('on', i === active); }); }
    return active;
  }

  function frame(t) {
    raf = near && !document.hidden ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(.4, (t - last) / 1000 || .016); last = t; // slow phones still reach the right place in time
    const want = progress();
    if (!arrived) { cur.q = Math.min(want, cur.q + (here ? dt * .13 : 0)); arrived = cur.q > .33 || want > .42; }
    if (arrived || reduced) cur.q = reduced ? (want < .48 ? .36 : 1) : damp(cur.q, want, 6, dt);
    cur.mx = damp(cur.mx, reduced ? 0 : mx, 4, dt); cur.my = damp(cur.my, reduced ? 0 : my, 4, dt);
    if (cur.q < .75) pick(-1);
    cur.card = reduced ? +(picked >= 0) : damp(cur.card, +(picked >= 0), 6, dt);
    const active = draw(t);
    cur.f = cur.f.map((v, i) => (reduced ? +(i === active) : damp(v, +(i === active), 6, dt)));
  }
  const wake = () => { if (near && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  new IntersectionObserver(([e]) => { near = e.isIntersecting; root.classList.toggle('live', near); wake(); }, { rootMargin: '30% 0px' }).observe(root);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(measure).observe(stage); new ResizeObserver(measure).observe(document.body);

  // point at a coach and she steps closer; tap her or her name and her card opens. Columns, left to right: Selina, Hamrawit, Fre
  const column = x => [1, 0, 2][Math.min(2, Math.floor(x / W * 3))];
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; hover = column(e.clientX); });
  stage.addEventListener('pointerleave', () => { mx = my = 0; hover = -1; });
  stage.addEventListener('click', e => { if (cur.q < .8 || e.target.closest('a, button, .c-card')) return; const c = column(e.clientX); pick(picked === c ? -1 : c); });
  names.forEach((n, i) => { n.addEventListener('click', () => pick(picked === i ? -1 : i)); n.addEventListener('focus', () => { if (n.matches(':focus-visible')) hover = i; }); });
  const close = () => { const i = picked; pick(-1); if (i >= 0) names[i].focus({ preventScroll: true }); };
  cards.forEach(c => c.querySelector('.c-close').addEventListener('click', close));
  root.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  measure(); draw(0);
}
