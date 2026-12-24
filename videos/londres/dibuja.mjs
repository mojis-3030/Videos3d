// Dibuja el video en partes, en paralelo.  node dibuja.mjs video | node dibuja.mjs foto <salida.png> t1,t2,...  [archivo]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
const D = import.meta.dirname, req = createRequire(path.join(D, '../../styles/flat2d/x.js')); const { transformSync } = req('esbuild'); const { chromium } = createRequire('/')('playwright');
const [mode, out, times] = process.argv.slice(2), E = JSON.parse(fs.readFileSync(path.join(D, 'scenes.json'))), WD = JSON.parse(fs.readFileSync(path.join(D, 'words.json'))).words;
const js = ['world.ts', 'visuals.ts'].map((f) => transformSync(fs.readFileSync(path.join(D, f), 'utf8'), { loader: 'ts' }).code).join('\n');
const html = `<body style="margin:0"><canvas id="k" width="1080" height="1920"></canvas><script>const SCENES=${JSON.stringify(E)},WORDS=${JSON.stringify(WD)};\n${js}\nconst K=document.getElementById('k'),X=K.getContext('2d',{willReadFrequently:true});function shot(t,ty,q){X.setTransform(1,0,0,1,0,0);LDN_DRAW(X,t);return K.toDataURL(ty,q).split(',')[1]}</script>`;
const FPS = E.fps, N = Math.round(E.duration * FPS), RD = path.join(D, 'render'); fs.mkdirSync(RD, { recursive: true });
const page = async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.error('ERROR', e.message)); await p.setContent(html); return [b, p]; };
if (mode === 'foto') {
  const T = times.split(',').map(Number), dir = path.join(RD, 'f'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); let i = 0; const t0 = Date.now();
  await Promise.all([0, 1, 2, 3].map(async () => { const [b, p] = await page(); while (i < T.length) { const k = i++; fs.writeFileSync(`${dir}/${String(k).padStart(3, '0')}.png`, Buffer.from(await p.evaluate((t) => shot(t, 'image/png'), T[k]), 'base64')); } await b.close(); }));
  const n = T.length, cols = Math.min(n, Number(process.argv[5] || 5)); spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '1', '-i', `${dir}/%03d.png`, '-vf', `scale=${Math.floor(1900 / cols)}:-1,tile=${cols}x${Math.ceil(n / cols)}:padding=4`, '-frames:v', '1', out], { stdio: 'inherit' }); console.log(n, 'fotos', (Date.now() - t0) / 1000, 's');
} else {
  const PART = 180, parts = []; for (let a = 0; a < N; a += PART) parts.push([a, Math.min(N, a + PART)]); let i = 0, bad = 0; const t0 = Date.now();
  await Promise.all([0, 1, 2, 3].map(async () => { const [b, p] = await page(); p.on('pageerror', () => bad++); while (i < parts.length) { const k = i++, [a, z] = parts[k], f = path.join(RD, `p${String(k).padStart(3, '0')}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=in_range=full:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), end = new Promise((r) => ff.on('close', r));
    for (let n = a; n < z; n++) if (!ff.stdin.write(Buffer.from(await p.evaluate((t) => shot(t, 'image/jpeg', 0.96), n / FPS), 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    ff.stdin.end(); if (await end) bad++; console.log(`parte ${k + 1}/${parts.length}  ${((Date.now() - t0) / 1000).toFixed(0)} s`); } await b.close(); }));
  if (bad) process.exit(1); fs.writeFileSync(path.join(RD, 'l.txt'), parts.map((_, k) => `file 'p${String(k).padStart(3, '0')}.mp4'`).join('\n')); process.exit(spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(RD, 'l.txt'), '-c', 'copy', path.join(RD, 'silent.mp4')], { stdio: 'inherit' }).status);
}
