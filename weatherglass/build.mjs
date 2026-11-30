import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const bundle = await build({
  entryPoints: ['src/main.js'],
  outdir: 'bundle',
  bundle: true,
  format: 'iife',
  target: 'es2020',
  loader: { '.jpg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.hdr': 'binary' },
  write: false,
  minify: true,
  legalComments: 'inline'
});
const css = bundle.outputFiles.find(file => file.path.endsWith('.css')).text;
const js = bundle.outputFiles.find(file => file.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
const threeLicense = await readFile('node_modules/three/LICENSE', 'utf8');
const poster = await readFile('src/assets/first-light.webp').catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
const cover = poster ? `url("data:image/webp;base64,${poster.toString('base64')}")` : 'none';
const html = `<!DOCTYPE html>
<!-- Three.js
${threeLicense}
-->
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#242820"><meta name="description" content="An interactive alpine valley under glass. Follow the water through the forest, shape the weather, and turn the seasons.">
<meta property="og:title" content="Weatherglass · 玻璃天气箱"><meta property="og:description" content="An alpine valley under glass. An interactive 3D work from Sugar's portfolio."><meta property="og:image" content="https://works.sugarv.mom/assets/weatherglass-cover.webp">
<title>Weatherglass</title><link rel="icon" href="data:,"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#28251f;color:#f6eacc}
#world{width:100%;height:100%;position:fixed;inset:0;display:block;touch-action:none;outline:none}
body::after{content:"";position:fixed;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse at 47% 47%,transparent 44%,rgba(12,11,9,.36) 100%)}
#notice{position:fixed;inset:0;z-index:8;display:grid;align-content:end;justify-items:center;padding:0 25px max(8vh,38px);text-align:center;font:16px/1.6 Georgia,serif;background:#21251e;background-image:linear-gradient(transparent 40%,rgba(14,16,13,.76)),${cover};background-size:cover;background-position:center}
#notice strong{display:block;font-weight:400;letter-spacing:.055em;font-size:clamp(30px,5vw,64px);line-height:1.25}#notice span{font:12px/1.6 system-ui;letter-spacing:.04em;margin-top:8px;max-width:37em;color:#e2decf}
${css}</style></head><body>
<canvas id="world" tabindex="0" aria-label="Interactive miniature mountain valley under glass"></canvas>
<div id="notice" role="status"><strong>Weatherglass</strong><span>Opening the glasshouse…</span></div>
<script>${js}</script></body></html>`;
const output = html.replace(/[\t ]+$/gm, '');
await writeFile('index.html', output);
console.log(`Wrote standalone index.html (${(Buffer.byteLength(output) / 1024).toFixed(0)} KiB)`);
