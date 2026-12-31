// The picture people see when a link is shared (src/img/share-4.jpg).
// node tools/share-picture.mjs -> writes tools/share-picture.html. Open it in a 1200 x 630 window, take a screenshot,
// and save it as src/img/share-5.jpg. Use a new name each time (and change it in src/layout.mjs): WhatsApp keeps old pictures.
import { writeFileSync } from 'node:fs';
import { logoSVG } from '../src/logo.js';

writeFileSync(new URL('./share-picture.html', import.meta.url), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Inter; font-weight: 100 900; src: url("../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: radial-gradient(60% 85% at 72% 40%, #5b2a8f, #3c1662 62%, #220b38); color: #ffe9e2; font-family: Inter; }
.text { position: absolute; left: 60px; top: 58px; width: 560px; z-index: 2; }
.logo { width: 330px; } .logo svg { display: block; width: 100%; height: auto; }
h1 { font-weight: 750; font-size: 60px; line-height: 1.1; letter-spacing: -.035em; margin-top: 88px; white-space: nowrap; }
h1 span { display: block; color: #c0f675; }
img { position: absolute; bottom: -26px; }
.stripe { position: absolute; inset: auto 0 0; height: 20px; z-index: 3; background: repeating-linear-gradient(115deg, #f2c6d8 0 14px, #220b38 14px 28px); }
.stars { display: flex; gap: 7px; margin-top: 36px; } .stars svg { width: 38px; height: 38px; fill: #f2c6d8; }
.rated { font-weight: 700; font-size: 28px; letter-spacing: -.02em; margin-top: 12px; }
</style>
<div class="text"><div class="logo">${logoSVG()}</div>
<h1>AfroHeat Fitness<span>Where She<br>Gets Strong</span></h1>
<div class="stars">${'<svg viewBox="0 0 24 24"><path d="M12 1.6l3.1 6.9 7.5.8-5.600 5 1.600 7.400L12 17.900l-6.600 3.800L7 14.300l-5.600-5 7.500-.8z"/></svg>'.repeat(5)}</div><div class="rated">Rated 4.9 stars on Google</div></div>
<img src="../src/img/selina.webp" style="height:500px;left:555px"><img src="../src/img/fre.webp" style="height:500px;right:-34px"><img src="../src/img/hamrawit.webp" style="height:485px;left:650px">
<div class="stripe"></div>`);
