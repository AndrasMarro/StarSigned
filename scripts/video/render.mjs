// Renders the film frame by frame. Usage:
//   node render.mjs --lang de --shots <folder from capture.mjs> --out film.mp4 [--audio music.wav] [--width 1920] [--fps 30] [--from 0] [--to 75] [--workers 3] [--kbps 840]
//   node render.mjs --lang de --shots <folder> --out sheet.jpg --stills 4,8.5,12      (single frames as a contact sheet)
//   node render.mjs --lang de --shots <folder> --out poster.jpg --stills 5.4 --poster
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';

const S = (d) => ({ type: 'string', default: d });
const { values: o } = parseArgs({ options: { lang: S('de'), shots: S(), out: S(), audio: S(), width: S('1920'), fps: S('30'), from: S('0'), to: S('75'), workers: S('3'), stills: S(), columns: S('3'), crf: S('23'), kbps: S(), quality: S('100'), poster: { type: 'boolean' } } });
if (!o.shots || !o.out) throw new Error('--shots and --out are required');
const here = new URL('.', import.meta.url).pathname;

const { outputFiles } = await build({ entryPoints: [here + 'scene.js'], bundle: true, write: false, outdir: '/', entryNames: 'bundle', format: 'iife', minify: true, logLevel: 'error', loader: { '.woff2': 'dataurl', '.woff': 'empty' }, nodePaths: [here + 'node_modules', here + '../../node_modules'] });
const files = Object.fromEntries(outputFiles.map((f) => [f.path, f.contents]));
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.html': 'text/html' };
const server = createServer((q, r) => {
  const path = new URL(q.url, 'http://x').pathname;
  let body = files[path];
  try { body ??= path === '/' ? readFileSync(here + 'scene.html') : readFileSync(join(o.shots, path.replace('/shots/', ''))); } catch { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPE[extname(path)] ?? 'text/html' }); r.end(body);
}).listen(0);
await new Promise((r) => server.once('listening', r));

const fps = +o.fps, times = o.stills ? o.stills.split(',').map(Number) : Array.from({ length: Math.round((o.to - o.from) * fps) }, (_, i) => +o.from + i / fps);
const dir = mkdtempSync(join(tmpdir(), 'film-')), t0 = Date.now();
let next = 0, done = 0;
const name = (i) => join(dir, String(i).padStart(5, '0') + '.jpg');
// Small batches keep all workers busy to the end, and every frame depends only on its time.
await Promise.all(Array.from({ length: Math.min(+o.workers, times.length) }, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: o.width / 1920 });
  page.on('pageerror', (e) => { console.error(e.stack); process.exit(1); });
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.error(m.text()));
  await page.goto(`http://localhost:${server.address().port}/?lang=${o.lang}${o.poster ? '&poster' : ''}`);
  await page.evaluate(() => window.ready);
  while (next < times.length) {
    const from = next, to = (next = Math.min(times.length, next + 8));
    for (let i = from; i < to; i++) {
      const a = Date.now(); await page.evaluate((t) => window.renderAt(t), times[i]); const b = Date.now();
      await page.screenshot({ path: name(i), type: 'jpeg', quality: +o.quality });
      if (process.env.PROF) console.log(times[i], b - a, Date.now() - b);
      if (++done % 100 === 0 || done === times.length) console.log(`${o.lang} ${done}/${times.length} frames, ${((Date.now() - t0) / done).toFixed(0)} ms per frame`);
    }
  }
  await browser.close();
}));
server.close();

const ff = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
if (o.stills) times.length === 1 ? ff('-i', name(0), '-q:v', '3', o.out) : ff('-i', join(dir, '%05d.jpg'), '-vf', `scale=${Math.floor(1920 / o.columns)}:-2,tile=${o.columns}x${Math.ceil(times.length / o.columns)}:padding=4`, '-frames:v', '1', '-update', '1', '-q:v', '3', o.out);
else {
  const video = ['-framerate', o.fps, '-i', join(dir, '%05d.jpg')];
  const x264 = ['-c:v', 'libx264', '-preset', 'slower', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-x264-params', 'aq-mode=3:aq-strength=0.8:chroma-qp-offset=-3'];
  const log = ['-passlogfile', join(dir, 'pass')];
  // With --kbps two passes hit a file size; without it one quick pass at constant quality.
  if (o.kbps) ff(...video, ...x264, '-b:v', o.kbps + 'k', '-pass', '1', ...log, '-f', 'null', '-');
  ff(...video, ...(o.audio ? ['-i', o.audio, '-c:a', 'aac', '-b:a', '112k', '-shortest'] : []), ...x264, ...(o.kbps ? ['-b:v', o.kbps + 'k', '-pass', '2', ...log] : ['-crf', o.crf]), '-movflags', '+faststart', o.out);
}
rmSync(dir, { recursive: true });
console.log('wrote', o.out);
