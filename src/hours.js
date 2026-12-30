// The opening line under the hours. TeamUp decides the closed days: a day with classes is open,
// and a Monday to Saturday that TeamUp leaves empty is closed. So to close for a holiday, cancel that day's classes in TeamUp.
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], DAY = 864e5, ADDIS = 3 * 36e5; // Addis Ababa is UTC+3
const weekday = n => new Date(n * DAY).getUTCDay(); // `n` is a day number: whole days since 1970, in Addis Ababa
const dayNo = t => Math.floor((t + ADDIS) / DAY);

/** The empty days in TeamUp's answer, up to the last class it lists. Later days are simply not planned yet. */
export function closedDays(starts) {
  const open = new Set(starts.map(dayNo)), all = [...open], shut = new Set();
  for (let n = Math.min(...all), last = Math.max(...all); n < last; n++) if (weekday(n) && !open.has(n)) shut.add(n);
  return shut;
}

/** What the door says right now, with a warning in the week before a closed day. */
export function doorText(now, closed = new Set()) {
  const t = now + ADDIS, today = dayNo(now), h = Math.floor(t % DAY / 36e5), shut = n => weekday(n) === 0 || closed.has(n);
  const close = weekday(today) === 6 ? 12 : 20, soon = [1, 2, 3, 4, 5, 6, 7].map(k => today + k).find(n => closed.has(n));
  let next = today + (h < 6 ? 0 : 1); while (shut(next)) next++;
  const when = next === today ? 'today' : next === today + 1 ? 'tomorrow' : DAYS[weekday(next)];
  const line = !shut(today) && h >= 6 && h < close ? `Open now until ${close === 12 ? '12PM' : '8PM'}.` : `Closed ${closed.has(today) ? 'today' : 'now'}. Doors open ${when} at 6AM.`;
  return line + (soon ? ` We are closed on ${DAYS[weekday(soon)]} ${new Date(soon * DAY).toLocaleString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}.` : '');
}
