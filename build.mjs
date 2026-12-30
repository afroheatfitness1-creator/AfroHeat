// npm run build -> writes the finished site to ./site
// npm run dev   -> rebuilds on change at http://localhost:4173, with live TeamUp classes (restart it after changing a page or prices)
import * as esbuild from 'esbuild';
import { createServer, request } from 'node:http';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pages, extras } from './src/layout.mjs';
import { GET as schedule } from './api/schedule.mjs';

const OUT = 'site';
const html = { name: 'html', setup(b) { b.onEnd(() => {
  const list = pages();
  for (const p of list) { mkdirSync(dirname(`${OUT}/${p.file}`), { recursive: true }); writeFileSync(`${OUT}/${p.file}`, p.html); }
  for (const [f, text] of Object.entries(extras(list))) writeFileSync(`${OUT}/${f}`, text);
  cpSync('src/img', `${OUT}/img`, { recursive: true });
}); } };
const options = {
  entryPoints: [{ in: 'src/main.js', out: 'app' }, { in: 'src/page.js', out: 'page' }, { in: 'src/app.css', out: 'app' }],
  outdir: OUT, bundle: true, minify: true, format: 'iife', target: 'es2021',
  loader: { '.woff2': 'file' }, assetNames: 'fonts/[name]', logLevel: 'info', plugins: [html]
};
if (process.argv.includes('--serve')) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const inner = await ctx.serve({ servedir: OUT, port: 4174, host: '127.0.0.1' });
  createServer(async (req, res) => {
    if (req.url.split('?')[0] === '/api/schedule') { const r = await schedule(); res.writeHead(r.status, { 'Content-Type': 'application/json' }); return res.end(await r.text()); }
    const p = request({ host: '127.0.0.1', port: inner.port, path: req.url, method: req.method, headers: req.headers }, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    p.on('error', () => { res.writeHead(502); res.end(); }); req.pipe(p);
  }).listen(4173, '127.0.0.1');
} else { rmSync(OUT, { recursive: true, force: true }); await esbuild.build(options); }
