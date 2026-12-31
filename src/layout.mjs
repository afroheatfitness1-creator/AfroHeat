// Puts a page together from src/pages, the shared header and footer, and src/parts.
import { readFileSync, readdirSync } from 'node:fs';
import { whatsapp } from './plans.js';

// The address in the sharing picture, canonical links and sitemap. Set SITE_URL to build for another address.
export const SITE = process.env.SITE_URL || 'https://www.afroheatfitness.com';
const NAV = [['/classes', 'Classes'], ['/prices', 'Prices'], ['/about', 'About'], ['/#visit', 'Visit']]; // the menu
const FOOT = [['/', 'Home'], ['/classes', 'Classes'], ['/prices', 'Prices'], ['/about', 'About']];
const ASK = whatsapp('Hi AfroHeat, I have a question about joining.');
// The main button of the whole site. The offer changes with the season: when it does, change these two lines
const OFFER = 'Get a Free Trial';
const OFFER_MESSAGE = 'Hi AfroHeat, I would like to get a free trial.';
const trial = cls => `<a${cls && ` class="${cls}"`} target="_blank" rel="noopener" href="${whatsapp(OFFER_MESSAGE)}">${OFFER}</a>`;
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const header = path => `<header class="top${path === '/' ? '' : ' over'}">
  <a class="logo" href="/" aria-label="AfroHeat Fitness, Where She Gets Strong, home"><span class="mark"></span><span class="tagline">Where She Gets Strong</span></a>
  <nav id="nav" aria-label="Main">
    ${NAV.map(([u, t]) => `<a href="${u}"${u === path ? ' aria-current="page"' : ''}>${t}</a>`).join('\n    ')}
  </nav>
  ${trial('btn small')}
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><i></i></button>
</header>`;

const quick = `<div class="quick" id="quick" inert>
  <a class="btn" target="_blank" rel="noopener" href="${ASK}">Get in Touch</a>
  <a class="btn line" href="/#social">Follow Us</a>
</div>`;

// the social icons in the footer: name, address, drawing
const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/afroheatfitness', 'M7 1h10a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6zm0 2.2A3.8 3.8 0 0 0 3.2 7v10A3.8 3.8 0 0 0 7 20.800h10a3.800 3.800 0 0 0 3.800-3.800V7A3.800 3.800 0 0 0 17 3.200zM12 6.200a5.800 5.800 0 1 1 0 11.600 5.800 5.800 0 0 1 0-11.600zm0 2.200a3.600 3.600 0 1 0 0 7.200 3.600 3.600 0 0 0 0-7.200zM18.100 4.500a1.400 1.400 0 1 1 0 2.800 1.400 1.400 0 0 1 0-2.800z'],
  ['YouTube', 'https://www.youtube.com/@AfroHeatFitness', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.070 0 12 0 12s0 3.930.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.930 24 12 24 12s0-3.930-.502-5.814zM9.545 15.568V8.432L15.818 12z'],
  ['TikTok', 'https://www.tiktok.com/@afroheatfitness', 'M12.525.02c1.310-.02 2.610-.01 3.910-.02.08 1.530.63 3.090 1.750 4.170 1.120 1.110 2.700 1.620 4.240 1.790v4.030c-1.440-.05-2.890-.35-4.200-.97-.57-.26-1.100-.59-1.620-.93-.01 2.920.01 5.840-.02 8.750-.08 1.400-.54 2.790-1.350 3.940-1.310 1.920-3.580 3.170-5.910 3.210-1.430.08-2.860-.31-4.080-1.030-2.020-1.190-3.440-3.370-3.650-5.710-.02-.5-.03-1-.01-1.490.18-1.900 1.120-3.720 2.580-4.960 1.660-1.440 3.980-2.130 6.150-1.720.02 1.480-.04 2.960-.04 4.440-.99-.32-2.150-.23-3.020.37-.63.41-1.110 1.040-1.360 1.750-.21.51-.15 1.070-.14 1.610.24 1.640 1.820 3.020 3.500 2.870 1.120-.01 2.190-.66 2.770-1.610.19-.33.4-.67.41-1.060.1-1.790.06-3.570.07-5.360.01-4.030-.01-8.050.02-12.070z'],
  ['LinkedIn', 'https://www.linkedin.com/company/afroheat/', 'M2 0h20a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zm1.555 9v11.452h3.564V9zM5.337 3.305a2.064 2.064 0 1 0 0 4.128 2.064 2.064 0 0 0 0-4.128zM9.351 9v11.452h3.558v-5.667c0-1.494.283-2.939 2.136-2.939 1.825 0 1.852 1.709 1.852 3.037v5.569h3.554v-6.286c0-3.085-.666-5.455-4.267-5.455-1.733 0-2.893.95-3.370 1.850h-.046V9z']
];
const social = `<div class="social">${SOCIAL.map(([name, url, d]) => `<a target="_blank" rel="noopener" href="${url}" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg></a>`).join('')}</div>`; // {{social}} in a page
// the last two lines of every page: {{end}} and {{made}} in a page
const end = '<p class="foot-end"><span class="mark"></span>© 2026 AfroHeat Fitness</p>';
const made = '<p class="made"><a target="_blank" rel="noopener" href="https://t.me/franolt?text=Hi%20Fraol%2C%20beautiful%20website!%20Let%27s%20talk%2C%20I%20want%20one%20too.">Made with love by Fraol T</a></p>';
const foot = `<footer class="foot">
  <h2>Visit Us</h2>
  <div class="foot-visit">
    <address>Gazebo, Liko Building, 2nd floor<br>Addis Ababa, Ethiopia</address>
    <p>Monday to Friday 6AM to 8PM<br>Saturday 6AM to 12PM<br><span class="sunday">Sunday closed</span></p>
    <p class="open" id="open"></p>
    <div class="row">
      <a class="btn" target="_blank" rel="noopener" href="https://maps.app.goo.gl/o5CCeMN2EXn4EkdU8">Find Us on the Map</a>
      <a class="btn line" target="_blank" rel="noopener" href="${whatsapp('Hi AfroHeat, I would like to come and see the gym.')}">Message Us</a>
    </div>
  </div>
  <nav class="foot-pages" aria-label="Pages">${FOOT.map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}</nav>
  <nav class="foot-contact" aria-label="Contact and social"><a href="tel:+251904242222">+251 90 424 2222</a><a href="mailto:afroheatfitness1@gmail.com">afroheatfitness1@gmail.com</a><a target="_blank" rel="noopener" href="https://docs.google.com/forms/d/e/1FAIpQLSepedOfJ73sJBami1wnX_kzlhiLJDo1hPtrqPQErGeW-fpwzw/viewform">Become an instructor</a>${social}</nav>
  ${end}
  ${made}
</footer>`;

function head(m) {
  return `<!doctype html>
<html lang="en"${m.bg ? ` style="--bg:${m.bg};--ink:${m.ink}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(m.title)}</title>
<meta name="description" content="${attr(m.description)}">
<meta name="theme-color" content="${m.home ? '#f2c6d8' : '#3c1662'}">
<link rel="icon" type="image/svg+xml" href="/img/icon.svg">
<link rel="canonical" href="${SITE}${m.path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${m.path}">
<meta property="og:title" content="${attr(m.share || m.title)}">
<meta property="og:description" content="${attr(m.shareText || m.description)}">
<meta property="og:image" content="${SITE}/img/share-4.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${m.home ? `<script type="application/ld+json">${read('./parts/gym.json').trim()}</script>\n` : ''}<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/app.css">
</head>
<body${m.home ? '' : ` class="page"`}>
<a class="skip" href="${m.home ? '#strength' : '#main'}">Skip to content</a>
`;
}

/** What search engines read first: the list of pages, and that they may read them all. */
export const extras = list => ({
  'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(p => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`,
  'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
});

export function pages() {
  return readdirSync(new URL('./pages', import.meta.url)).filter(f => f.endsWith('.html')).map(f => {
    const src = read(`./pages/${f}`).replaceAll('\r\n', '\n'), meta = JSON.parse(src.match(/^<!--(\{.*?\})-->/)[1]);
    let body = src.replace(/^<!--.*?-->\n/, '');
    if (!meta.home) body = `${header(meta.path)}\n<main id="main">\n${body.trim()}\n</main>\n${foot}\n${quick}\n`;
    body = body.replace(/\{\{part:([\w-]+)\}\}/g, (_, n) => read(`./parts/${n}.html`).trim())
      .replace('{{header}}', () => header(meta.path)).replace('{{quick}}', () => quick).replaceAll('{{social}}', () => social).replace('{{end}}', () => end).replace('{{made}}', () => made).replaceAll('{{ask}}', ASK).replaceAll('{{trial}}', () => trial('btn')).replaceAll('{{trial:text}}', () => trial(''))
      .replace(/\{\{wa:([^}]+)\}\}/g, (_, text) => whatsapp(text)); // a WhatsApp link with the message already written
    if (/\{\{/.test(body)) throw new Error(`${f}: unknown placeholder`);
    return { path: meta.path, file: meta.home ? 'index.html' : `${meta.path.slice(1)}/index.html`, html: `${head(meta)}${body}<script src="/${meta.home ? 'app' : 'page'}.js"></script>\n</body>\n</html>\n` };
  });
}
