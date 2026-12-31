// What every page needs: logo, phone menu, opening hours, and the "next class" links.
import { logoSVG } from './logo.js';
import { whatsapp } from './plans.js';
import { startSchedule } from './schedule.js';
import { doorText } from './hours.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const NEW_HERE = whatsapp('Hi AfroHeat, I am new. How do I start with classes?');

export function startShared() {
  $$('.mark').forEach(m => { m.innerHTML = logoSVG(); });

  const top = $('.top'), btn = $('.menu');
  const menu = open => { top.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => menu(!top.classList.contains('open')));
  $('.top nav').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); btn.focus(); } });
  document.addEventListener('pointerdown', e => { if (!top.contains(e.target)) menu(false); });

  const open = $('#open');
  let closed; // the days TeamUp leaves empty, once it has answered
  const hours = () => { if (!open) return; const text = doorText(Date.now(), closed); open.textContent = text; open.classList.toggle('now', text.startsWith('Open')); }; // lime only while the door is open
  if (open) { hours(); setInterval(hours, 60000); }

  startSchedule({
    box: $('#calendar'), line: $('#next-class'), note: $('#schedule-note'), ask: $('#schedule-ask'), soon: $('#soon'),
    onClosed(days) { closed = days; hours(); },
    onNext(n) {
      const el = $('#up-next'), known = !!n, url = n?.url;
      const point = a => { a.href = url || '/classes'; if (url) { a.target = '_blank'; a.rel = 'noopener'; } else a.removeAttribute('target'); };
      if (el) {
        el.replaceChildren();
        if (known) { const a = document.createElement('a'); a.textContent = url ? 'save your spot' : 'see all times'; point(a); const hi = document.createElement('a'); hi.href = NEW_HERE; hi.target = '_blank'; hi.rel = 'noopener'; hi.textContent = 'Message us first'; el.append(`Next open class: ${n.name}, ${n.when}. Members, `, a, '. New here? ', hi, '.'); }
      }
    }
  });
}
