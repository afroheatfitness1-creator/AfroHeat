// The booking calendar. Everything in it comes live from TeamUp through /api/schedule:
// dates, coaches, places left, and whether booking is open, full, not open yet or over.
import { closedDays } from './hours.js';

const DAY = 864e5, ADDIS = 3 * 36e5; // Addis Ababa is UTC+3 all year
export const TEAMUP = 'https://goteamup.com/p/13425595-afroheat-fitness/c/schedule';
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* The usual week, only shown (and clearly marked) when TeamUp cannot be reached. Hours are 24h, Addis Ababa time. */
const USUAL = {
  1: ['Upper Body Conditioning', 7, 8, 9, 17, 18, 19], 2: ['Lower Body Strength', 7, 8, 9, 17, 18, 19], 3: ['Flexibility + Mobility', 7, 8, 9, 17, 18, 19],
  4: ['Full Body Conditioning', 7, 8, 9, 17, 18, 19], 5: ['Glutes Galore', 7, 8, 9, 17, 18, 19], 6: ['Cardio and Core', 8, 9]
};

const dayNo = t => Math.floor((t + ADDIS) / DAY), date = n => new Date(n * DAY); // a day number is a date in Addis Ababa
const mondayOf = n => n - (date(n).getUTCDay() + 6) % 7;
const mins = t => Math.floor((t + ADDIS) % DAY / 6e4);
const clock = t => { const m = mins(t), h = Math.floor(m / 60), r = m % 60; return `${h % 12 || 12}${r ? ':' + String(r).padStart(2, '0') : ''}${h < 12 ? 'AM' : 'PM'}`; };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safeUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)goteamup\.com$/.test(x.hostname) ? x.href : null; } catch { return null; } };
const short = n => `${DAYS[date(n).getUTCDay()].slice(0, 3)} ${date(n).getUTCDate()} ${MONTHS[date(n).getUTCMonth()].slice(0, 3)}`;
const nearDay = (n, today) => (n === today ? 'today' : n === today + 1 ? 'tomorrow' : n < today + 7 ? DAYS[date(n).getUTCDay()] : short(n));

/** TeamUp's answer, with real timestamps. */
export function read(answer) {
  const list = answer.classes.map(c => ({
    ...c, start: Date.parse(c.start), end: Date.parse(c.end) || Date.parse(c.start) + 36e5, opens: Date.parse(c.opens) || 0, closes: Date.parse(c.closes) || Date.parse(c.start),
    url: safeUrl(c.url), coaches: c.coaches || [], left: c.places && c.taken != null ? Math.max(0, c.places - c.taken) : null
  }));
  return { live: true, at: Date.parse(answer.at) || Date.now(), shut: closedDays(list.map(c => c.start)), list: list.sort((a, b) => a.start - b.start) };
}
function usual(now) {
  const monday = mondayOf(dayNo(now)), list = [];
  for (let k = 0; k < 14; k++) { const [name, ...hours] = USUAL[date(monday + k).getUTCDay()] || []; for (const h of hours) { const start = (monday + k) * DAY - ADDIS + h * 36e5; list.push({ name, start, end: start + 36e5, opens: 0, closes: start, coaches: [], left: null, url: TEAMUP }); } }
  return { live: false, at: now, list, shut: new Set() };
}

/** The same states TeamUp uses. */
export function stateOf(c, now) {
  if (now >= c.end) return 'ended';
  if (now >= c.start) return 'on';
  if (now >= c.closes) return 'closed';
  if (c.full || c.left === 0) return 'full';
  return now < c.opens ? 'later' : 'open';
}
function status(c, now, live) {
  const s = stateOf(c, now);
  if (s === 'ended') return 'Ended';
  if (s === 'on') return 'On now';
  if (s === 'closed') return 'Booking closed';
  if (s === 'full') return 'Full';
  if (s === 'later') return `Opens ${short(dayNo(c.opens))}`;
  return c.left == null ? (live ? 'Book' : '') : `${c.left} ${c.left === 1 ? 'spot' : 'spots'} left`;
}

const link = (c, now, cls, inner) => (c.url && !['ended', 'on', 'closed'].includes(stateOf(c, now)) ? `<a class="${cls}" href="${esc(c.url)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="${cls}">${inner}</div>`);
const set = (el, html) => { if (el._html !== html) { el.innerHTML = html; el._html = html; } }; // keeps keyboard focus between refreshes

export function startSchedule({ box, line, note, ask, soon, onNext, onClosed }) {
  let data = null, week = null, picked = null;

  function drawCalendar(now) {
    const today = dayNo(now), first = mondayOf(today), last = Math.max(first, ...data.list.map(c => mondayOf(dayNo(c.start))));
    if (week == null) week = data.list.some(c => c.start > now && mondayOf(dayNo(c.start)) === first) ? first : Math.min(first + 7, last); // after Saturday, open on next week
    const inWeek = data.list.filter(c => mondayOf(dayNo(c.start)) === week), next = data.list.find(c => stateOf(c, now) === 'open');
    const days = [0, 1, 2, 3, 4, 5, 6].map(k => week + k).filter((n, k) => k < 6 || inWeek.some(c => dayNo(c.start) === n));
    if (!days.includes(picked)) picked = days.find(n => inWeek.some(c => dayNo(c.start) === n && c.start > now)) ?? days[0];
    const of = n => inWeek.filter(c => dayNo(c.start) === n), theme = n => { const s = new Set(of(n).map(c => c.name)); return s.size === 1 ? [...s][0] : ''; };
    const a = date(week), b = date(days.at(-1)), span = `${a.getUTCDate()}${a.getUTCMonth() === b.getUTCMonth() ? '' : ' ' + MONTHS[a.getUTCMonth()]} to ${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}`;

    const times = [...new Set(inWeek.map(c => mins(c.start)))].sort((x, y) => x - y);
    const card = (c, themed) => link(c, now, `slot ${stateOf(c, now)}${c === next ? ' upnext' : ''}`, `<strong>${clock(c.start)}</strong>${themed ? '' : `<span>${esc(c.name)}</span>`}${c.coaches.length ? `<span>${esc(c.coaches.join(', '))}</span>` : ''}<em>${status(c, now, data.live)}</em>`);
    const grid = inWeek.length ? `<table class="week"><caption class="sr">Classes from ${span}</caption><thead><tr>${days.map(n => `<th scope="col"${n === today ? ' class="today"' : ''}><b>${DAYS[date(n).getUTCDay()]} ${date(n).getUTCDate()}</b><small>${esc(theme(n)) || (data.shut.has(n) ? 'Closed' : of(n).length ? '' : 'No classes')}</small></th>`).join('')}</tr></thead><tbody>${times.map((m, i) => `<tr${i && m - times[i - 1] > 120 ? ' class="evening"' : ''}>${days.map(n => `<td>${of(n).filter(c => mins(c.start) === m).map(c => card(c, theme(n))).join('') || '<span class="none"></span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="empty">No classes listed for this week yet.</p>';

    const rows = of(picked).map(c => link(c, now, `hour ${stateOf(c, now)}${c === next ? ' upnext' : ''}`, `<strong>${clock(c.start)}</strong><span><b>${esc(c.name)}</b>${c.coaches.length ? esc(c.coaches.join(', ')) : ''}</span><em>${status(c, now, data.live)}</em>`)).join('');
    const phone = `<div class="days" role="group" aria-label="Choose a day">${days.map(n => `<button type="button" data-day="${n}" aria-pressed="${n === picked}"${n === today ? ' class="today"' : ''} aria-label="${DAYS[date(n).getUTCDay()]} ${date(n).getUTCDate()} ${MONTHS[date(n).getUTCMonth()]}"><small>${DAYS[date(n).getUTCDay()].slice(0, 3)}</small>${date(n).getUTCDate()}</button>`).join('')}</div><div class="lines">${rows || `<p class="empty">${data.shut.has(picked) ? 'We are closed on this day.' : 'No classes on this day.'}</p>`}</div>`;

    const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    set(box, `<div class="cal-bar"><button type="button" data-week="-7" aria-label="Previous week"${week <= first ? ' disabled' : ''}>${arrow('M15 5l-7 7 7 7')}</button><h2 aria-live="polite">${week === first ? '<span>This week</span> ' : week === first + 7 ? '<span>Next week</span> ' : ''}${span}</h2><button type="button" data-week="7" aria-label="Next week"${week >= last ? ' disabled' : ''}>${arrow('M9 5l7 7-7 7')}</button></div>${grid}${phone}`);
    note.innerHTML = data.live ? `Live from TeamUp, checked at ${clock(data.at)}.` : `We cannot reach TeamUp right now, so these are our usual times. <a href="${TEAMUP}" target="_blank" rel="noopener">Check the live timetable</a>`;
    ask.hidden = data.list.some(c => /pilates|yoga|kickbox/i.test(c.name));
    line.textContent = next && data.live ? `Next open class: ${next.name}, ${nearDay(dayNo(next.start), today)} at ${clock(next.start)}${next.coaches.length ? ` with ${next.coaches.join(' and ')}` : ''}${next.left != null ? `, ${status(next, now, true)}` : ''}.` : '';
  }

  function draw() {
    if (!data) return;
    const now = Date.now(), today = dayNo(now), open = data.list.filter(c => stateOf(c, now) === 'open'), n = data.live && open[0];
    onClosed?.(data.shut);
    onNext?.(n ? { name: n.name, url: n.url, when: `${nearDay(dayNo(n.start), today)} at ${clock(n.start)}` } : null);
    if (soon) set(soon, open.slice(0, 6).map(c => { const d = nearDay(dayNo(c.start), today); return `<li><a href="${esc(data.live && c.url ? c.url : '/classes')}"${data.live && c.url ? ' target="_blank" rel="noopener"' : ''}><span>${d[0].toUpperCase() + d.slice(1)}</span><strong>${clock(c.start)}</strong><span>${esc(c.name)}</span><span>${data.live ? status(c, now, true) : ''}</span></a></li>`; }).join(''));
    if (box) drawCalendar(now);
  }

  box?.addEventListener('click', e => {
    const w = e.target.closest('[data-week]'), d = e.target.closest('[data-day]');
    if (w) { week += +w.dataset.week; picked = null; draw(); (box.querySelector(`[data-week="${w.dataset.week}"]:not(:disabled)`) || box.querySelector('[data-week]:not(:disabled)'))?.focus({ preventScroll: true }); }
    if (d) { picked = +d.dataset.day; draw(); box.querySelector(`[data-day="${picked}"]`).focus({ preventScroll: true }); }
  });

  let asked = 0;
  async function sync() {
    asked = Date.now();
    try {
      const r = await fetch('/api/schedule', { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      data = read(await r.json());
    } catch { if (!data?.live || Date.now() - data.at > 10 * 60000) data = usual(Date.now()); } // a short hiccup keeps the last live answer
    draw();
  }
  sync();
  setInterval(() => { if (document.hidden) return; if (Date.now() - asked > 115e3) sync(); else draw(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - asked > 20000) sync(); }); // fresh numbers when she comes back from booking
}
