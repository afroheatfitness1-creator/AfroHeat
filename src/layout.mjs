// Puts a page together from src/pages, the shared header and footer, and src/parts.
import { readFileSync, readdirSync } from 'node:fs';
import { compareTable, whatsapp } from './plans.js';

// The address in the sharing picture, canonical links and sitemap. Set SITE_URL to build for another address.
export const SITE = process.env.SITE_URL || 'https://www.afroheatfitness.com';
const NAV = [['/classes', 'Classes'], ['/prices', 'Prices'], ['/studio-rental', 'Studio rental'], ['/about', 'About'], ['/#visit', 'Visit']];
const ASK = whatsapp('Hi AfroHeat, I have a question about joining.');
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const header = path => `<header class="top${path === '/' ? '' : ' over'}">
  <a class="logo" href="/" aria-label="AfroHeat Fitness, Where She Gets Strong, home"><span class="mark"></span><span class="tagline">Where She Gets Strong</span></a>
  <nav id="nav" aria-label="Main">
    ${NAV.map(([u, t]) => `<a href="${u}"${u === path ? ' aria-current="page"' : ''}>${t}</a>`).join('\n    ')}
  </nav>
  ${path === '/prices' ? `<a class="btn small" target="_blank" rel="noopener" href="${ASK}">Get in Touch</a>` : '<a class="btn small" href="/prices">Join Us<span>&nbsp;Today</span></a>'}
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><i></i></button>
</header>`;

const quick = `<div class="quick" id="quick" inert>
  <a class="btn line" href="tel:+251904242222">Call</a>
  <a class="btn line" href="/prices">Join Us</a>
  <a class="btn" target="_blank" rel="noopener" href="${ASK}">Get in Touch on WhatsApp</a>
</div>`;

const foot = `<footer class="foot">
  <div class="foot-visit">
    <h2>Come and see it</h2>
    <address>Gazebo, Liko Building, 2nd floor<br>Addis Ababa, Ethiopia</address>
    <p><span>Monday to Friday 6AM to 8PM<br>Saturday 6AM to 12PM</span></p>
    <p class="open" id="open"></p>
    <div class="row">
      <a class="btn" target="_blank" rel="noopener" href="${ASK}">Get in Touch</a>
      <a class="btn line" target="_blank" rel="noopener" href="https://maps.app.goo.gl/o5CCeMN2EXn4EkdU8">Find Us on the Map</a>
    </div>
  </div>
  <nav aria-label="Pages">${[['/', 'Home'], ...NAV.slice(0, 4), ['/#community', 'Events']].map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}</nav>
  <nav aria-label="Contact and social"><a href="tel:+251904242222">+251 90 424 2222</a><a href="mailto:afroheatfitness1@gmail.com">afroheatfitness1@gmail.com</a><a target="_blank" rel="noopener" href="https://www.instagram.com/afroheatfitness">Instagram</a><a target="_blank" rel="noopener" href="https://www.youtube.com/@AfroHeatFitness">YouTube</a><a target="_blank" rel="noopener" href="https://www.tiktok.com/@afroheatfitness">TikTok</a><a target="_blank" rel="noopener" href="https://www.linkedin.com/company/afroheat/">LinkedIn</a><a target="_blank" rel="noopener" href="https://docs.google.com/forms/d/e/1FAIpQLSepedOfJ73sJBami1wnX_kzlhiLJDo1hPtrqPQErGeW-fpwzw/viewform">Become an instructor</a></nav>
  <p class="foot-end"><span class="mark"></span>© 2026 AfroHeat Fitness</p>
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
<meta property="og:description" content="${attr(m.description)}">
<meta property="og:image" content="${SITE}/img/share-2.jpg">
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
      .replace('{{header}}', () => header(meta.path)).replace('{{quick}}', () => quick).replace('{{compare}}', compareTable).replaceAll('{{ask}}', ASK)
      .replace(/\{\{wa:([^}]+)\}\}/g, (_, text) => whatsapp(text)); // a WhatsApp link with the message already written
    if (/\{\{/.test(body)) throw new Error(`${f}: unknown placeholder`);
    return { path: meta.path, file: meta.home ? 'index.html' : `${meta.path.slice(1)}/index.html`, html: `${head(meta)}${body}<script src="/${meta.home ? 'app' : 'page'}.js"></script>\n</body>\n</html>\n` };
  });
}
