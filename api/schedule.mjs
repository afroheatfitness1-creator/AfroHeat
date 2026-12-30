// GET /api/schedule -> the public classes from Monday this week, five weeks on, straight from TeamUp.
// Runs on Vercel, and inside `node build.mjs --serve` for the local preview.
// The provider id is public: it is part of the Customer Site link.
// TEAMUP_TOKEN is optional: only for classes that are not publicly listed.
const SITE = 'https://goteamup.com', API = `${SITE}/api/v2/events`;
const DAY = 864e5, ADDIS = 3 * 36e5, WEEKS = 5; // Addis Ababa is UTC+3 all year

const reply = (status, body, cache) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache }
});
const when = t => { const d = Date.parse(t); return Number.isNaN(d) ? null : new Date(d).toISOString(); };
const count = n => (Number.isInteger(n) && n >= 0 ? n : null);

export async function GET() {
  const id = process.env.TEAMUP_PROVIDER_ID || '13425595', token = process.env.TEAMUP_TOKEN;

  const today = Math.floor((Date.now() + ADDIS) / DAY), monday = today - (new Date(today * DAY).getUTCDay() + 6) % 7;
  const from = monday * DAY - ADDIS; // midnight in Addis Ababa
  const headers = { Accept: 'application/json', 'TeamUp-Provider-ID': id };
  if (token) Object.assign(headers, { Authorization: `Bearer ${token}`, 'TeamUp-Request-Mode': 'provider' });

  try {
    const classes = [];
    for (let page = 1; page <= 6; page++) {
      const query = new URLSearchParams({
        starts_at_gte: new Date(from).toISOString(), starts_at_lte: new Date(from + WEEKS * 7 * DAY - 1000).toISOString(),
        status: 'active', sort: 'start', expand: 'instructors', page_size: '100', page: String(page)
      });
      const r = await fetch(`${API}?${query}`, { headers, signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`TeamUp answered ${r.status}`);
      const data = await r.json();
      for (const e of data.results) {
        if (e.status !== 'active' || !when(e.starts_at)) continue;
        // Only what TeamUp's own public timetable shows. Never who is attending.
        classes.push({
          name: String(e.name), start: when(e.starts_at), end: when(e.ends_at),
          coaches: (e.instructors || []).map(i => i?.name).filter(Boolean).map(String),
          taken: count(e.attending_count), places: count(e.max_occupancy), full: e.is_full === true,
          opens: when(e.registrations_open_at), closes: when(e.registrations_close_at),
          url: e.customer_url ? new URL(e.customer_url, SITE).href : null
        });
      }
      if (!data.next) break;
    }
    // Kept for one minute, so places taken are fresh and TeamUp is never asked more than about once a minute.
    return reply(200, { at: new Date().toISOString(), classes }, 'public, max-age=0, s-maxage=60, stale-while-revalidate=30');
  } catch (e) {
    console.error('TeamUp sync failed:', e.message);
    return reply(502, { error: 'teamup_unreachable' }, 'public, max-age=0, s-maxage=15');
  }
}
