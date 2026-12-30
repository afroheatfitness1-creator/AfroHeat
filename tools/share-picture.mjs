// The picture people see when a link is shared (src/img/share-2.jpg).
// node tools/share-picture.mjs -> writes tools/share-picture.html. Open it in a 1200 x 630 window, take a screenshot,
// and save it as src/img/share-3.jpg. Use a new name each time (and change it in src/layout.mjs): WhatsApp keeps old pictures.
import { writeFileSync } from 'node:fs';
import { logoSVG } from '../src/logo.js';

writeFileSync(new URL('./share-picture.html', import.meta.url), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Inter; font-weight: 100 900; src: url("../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: radial-gradient(60% 85% at 72% 40%, #5b2a8f, #3c1662 62%, #220b38); color: #ffe9e2; font-family: Inter; }
.text { position: absolute; left: 60px; top: 58px; width: 560px; z-index: 2; }
.logo { width: 330px; } .logo svg { display: block; width: 100%; height: auto; }
.tag { font-weight: 700; font-size: 24px; letter-spacing: -.02em; margin-top: 12px; }
h1 { font-weight: 750; font-size: 63px; line-height: 1.02; letter-spacing: -.035em; margin-top: 58px; }
p { font-weight: 700; font-size: 29px; line-height: 1.35; margin-top: 28px; color: #c0f675; }
img { position: absolute; bottom: -26px; }
.stripe { position: absolute; inset: auto 0 0; height: 20px; z-index: 3; background: repeating-linear-gradient(115deg, #ee3a12 0 14px, #220b38 14px 28px); }
</style>
<div class="text"><div class="logo">${logoSVG()}</div><div class="tag">Where She Gets Strong</div>
<h1>The&nbsp;women&#8209;only<br>gym in<br>Addis&nbsp;Ababa</h1><p>Rated 4.9 on Google.<br>See our classes &amp; prices.</p></div>
<img src="../src/img/selina.webp" style="height:500px;left:555px"><img src="../src/img/fre.webp" style="height:500px;right:-34px"><img src="../src/img/hamrawit.webp" style="height:485px;left:650px">
<div class="stripe"></div>`);
