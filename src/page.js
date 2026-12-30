// Script for Classes, Prices, About and Studio rental. No 3D engine here, so these pages open fast.
import { $, $$, reduced, startShared } from './shared.js';
import { startCoaches, startTeam, startFilm, startLook } from './coaches.js';
import { startBar, whatsapp } from './plans.js';
import { clamp, smooth } from './kit.js';

startShared();
if ($('#coaches')) startCoaches($('#coaches'), { reduced, intro: true });
if ($('.crew')) startTeam($('.crew'), { reduced });
if ($('.film-section')) startFilm($('.film-section'), { reduced });
if ($('#look')) startLook($('#look'), { reduced });

if ($('#plans')) startBar();

/* studio rental: the answers become a ready-written WhatsApp message */
const rent = $('#rent');
if (rent) {
  const now = new Date(Date.now() + 3 * 36e5); rent.date.min = now.toISOString().slice(0, 10);
  const draw = () => {
    const v = n => rent.elements[n].value.trim(), day = v('date') && new Date(`${v('date')}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const text = [`Hi AfroHeat, I would like to rent the studio for ${v('what')}.`, day && `Date: ${day}.`, v('time') && `Time: ${v('time')}.`, v('people') && `People: ${v('people')}.`, v('more')].filter(Boolean).join('\n');
    $('#rent-text').textContent = text; $('#rent-send').href = whatsapp(text);
  };
  rent.addEventListener('input', draw); rent.addEventListener('submit', e => { e.preventDefault(); $('#rent-send').click(); }); draw();
}

/* framed photos swing to face you as they scroll in */
const frames = $$('[data-turn]');
function onScroll() {
  if (!reduced) for (const f of frames) {
    const r = f.parentElement.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < -100) continue;
    const e = 1 - smooth((innerHeight - r.top) / (innerHeight * .8)), side = +f.dataset.turn;
    f.style.transform = `perspective(1300px) translateZ(${(-e * 220).toFixed(0)}px) rotateY(${(side * (6 + e * 34)).toFixed(2)}deg)`;
  }
  const foot = $('.foot').getBoundingClientRect(), hide = scrollY < innerHeight * .5 || foot.top < innerHeight || $$('[data-own-cta]').some(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * .7 && r.bottom > innerHeight * .4; });
  $('#quick').classList.toggle('show', !hide); $('#quick').inert = hide;
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
