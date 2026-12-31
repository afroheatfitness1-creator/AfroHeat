// Membership prices: the one place to change them. The home page, the prices page and the WhatsApp messages all read from here.
export const PLANS = {
  gym: { name: 'Gym-only access', p: [12000, 32400, 61200, 100800], base: ['Gym floor access'] },
  muscle: { name: 'Build Muscle, Burn Fat', also: 'gym and classes', p: [18000, 45900, 70200, 113000], pause: true, base: ['Gym floor and group classes', 'A workout plan made for you', 'Progress tracking', 'Nutrition guidance'] }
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
    document.querySelectorAll('.terms i').forEach((s, i) => { s.textContent = `Save ${saving(P.p, i + 1)}%`; });
    $('#join').href = whatsapp(`Hi AfroHeat, I would like to join. My plan: ${P.name}${P.also ? ` (${P.also})` : ''}, ${TERMS[k]} (${fmt(total)} ETB).`);
    $('#total').textContent = fmt(total);
    $('#per').textContent = k ? `About ${fmt(total / MONTHS[k])} ETB a month. You save ${fmt(P.p[0] * MONTHS[k] - total)} ETB${k === 3 ? ' with our special yearly discount' : ''}.` : 'Perfect for getting started.';
    $('#incl').innerHTML = [...P.base, ...(P.pause ? [PAUSE[k]] : []), 'Women-only environment'].map(t => `<li>${t}</li>`).join('');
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
