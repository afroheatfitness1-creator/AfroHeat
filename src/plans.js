// Membership prices: the one place to change them. The home page, the prices page and the WhatsApp messages all read from here.
export const PLANS = {
  gym: { name: 'Gym only access', p: [12000, 32400, 61200, 100800], base: ['Gym floor access'] },
  muscle: { name: 'Gym plus class pass', also: 'Build muscle, burn fat', p: [18000, 45900, 70200, 113000], base: ['Gym floor access', 'Class pass', 'Personalized workout plans', 'Progress tracking', 'Nutrition guidance'] }
};
export const MONTHS = [1, 3, 6, 12], TERMS = ['1 month', '3 months', '6 months', '1 year'];
export const PAUSE = ['Pause options', 'Pause up to 2 weeks', 'Pause up to 1 month', 'Pause up to 3 months'];
export const fmt = n => Math.round(n).toLocaleString('en-US');
export const saving = (p, k) => Math.floor((1 - p[k] / (p[0] * MONTHS[k])) * 100 + 1e-6);
export const whatsapp = text => `https://wa.me/251997030405?text=${encodeURIComponent(text)}`;

/** Wires the plan picker. `onPick(k)` gets the chosen length, 0 to 3. */
export function startPlans(onPick) {
  const $ = s => document.querySelector(s);
  const draw = () => {
    const P = PLANS[$('[name=prog]:checked').value], k = +$('[name=term]:checked').value, total = P.p[k];
    document.querySelectorAll('.terms small').forEach((s, i) => { s.textContent = `Save ${saving(P.p, i + 1)}%`; });
    $('#join').href = whatsapp(`Hi AfroHeat, I would like to join. My plan: ${P.name}${P.also ? ` (${P.also})` : ''}, ${TERMS[k]} (${fmt(total)} ETB).`);
    $('#total').textContent = fmt(total);
    $('#per').textContent = k ? `About ${fmt(total / MONTHS[k])} ETB a month. You save ${fmt(P.p[0] * MONTHS[k] - total)} ETB${k === 3 ? ' with our special yearly discount' : ''}.` : 'Perfect for getting started.';
    $('#incl').innerHTML = [...P.base, PAUSE[k], 'Women-only environment'].map(t => `<li>${t}</li>`).join('');
    onPick?.(k);
  };
  $('#plans').addEventListener('change', draw);
  draw();
  return draw;
}

/** The picker with the barbell: the plates grow from 1 month to 1 year, a longer plan slides more of them on, and they can be tapped too. */
export function startBar() {
  const want = { '#gym-only': 'gym', '#gym-plus': 'muscle' }[location.hash]; // from the Gym Floor and Studio buttons
  if (want) document.querySelector(`[name=prog][value=${want}]`).checked = true;
  const plates = [...document.querySelectorAll('.plate')];
  const draw = startPlans(k => plates.forEach((p, i) => { p.classList.toggle('on', i <= k); p.setAttribute('aria-pressed', i === k); }));
  plates.forEach((p, i) => p.addEventListener('click', () => { document.querySelector(`[name=term][value="${i}"]`).checked = true; draw(); }));
}

/** The full comparison, written into the page when the site is built so Google can read it. */
export function compareTable() {
  const cell = (P, k) => `<td><strong>${fmt(P.p[k])} ETB</strong>${k ? `<span>${fmt(P.p[k] / MONTHS[k])} a month</span><span>Save ${saving(P.p, k)}%</span>` : ''}</td>`;
  return `<table class="compare"><caption class="sr">Every membership by length, in Ethiopian birr</caption><thead><tr><th scope="col">Length</th>${Object.values(PLANS).map(P => `<th scope="col">${P.name}${P.also ? `<small>${P.also}</small>` : ''}</th>`).join('')}<th scope="col">Pause</th></tr></thead><tbody>${TERMS.map((t, k) => `<tr><th scope="row">${t}${k === 3 ? '<small>Special discount</small>' : ''}</th>${Object.values(PLANS).map(P => cell(P, k)).join('')}<td>${k ? PAUSE[k].replace('Pause up', 'Up') : 'Ask us'}</td></tr>`).join('')}</tbody></table>`;
}
