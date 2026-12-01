#!/usr/bin/env node
/* Captura y evalúa una URL con Chrome headless (protocolo DevTools).
   node finiquito/tools/shot.mjs salida.png [ancho] [alto] [url] [--eval="js"] [--wait=ms] [--y=px|selector] [--dark] [--print]
   Ejemplos:
     node blendo/tools/shot.mjs /tmp/escritorio.png 1440 1400 "?lang=es"
     node blendo/tools/shot.mjs /tmp/movil.png 390 2000 "?lang=es#choco-cacahuete"
   Con ancho < 600 emula un móvil. Muestra los errores de JavaScript de la página. */
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const pos = args.filter(a => !a.startsWith('--'));
const opt = k => { const a = args.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : null; };
const [out = 'shot.png', w = '1440', h = '1400', url = 'http://127.0.0.1:4321/es/espana/'] = pos;
const mobile = +w < 600;
const port = 9300 + Math.floor(Math.random() * 600);
const profile = mkdtempSync(path.join(tmpdir(), 'blendo-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--disable-gpu', '--hide-scrollbars', '--lang=es-ES', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

try {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const pg = list.find(t => t.type === 'page');
      if (pg) ws = new WebSocket(pg.webSocketDebuggerUrl);
    } catch { /* Chrome aún arrancando */ }
    if (!ws) await sleep(200);
  }
  if (!ws) throw new Error('No se pudo conectar con Chrome');
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile });
  if (args.includes('--dark') || args.includes('--print')) {
    await send('Emulation.setEmulatedMedia', {
      ...(args.includes('--print') ? { media: 'print' } : {}),
      features: args.includes('--dark') ? [{ name: 'prefers-color-scheme', value: 'dark' }] : [],
    });
  }
  await send('Page.navigate', { url });
  await sleep(+(opt('wait') || 2500));

  const expr = opt('eval');
  if (expr) {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    const res = r.result || {};
    if (res.exceptionDetails) console.log('✗ eval:', res.exceptionDetails.exception ? res.exceptionDetails.exception.description : res.exceptionDetails.text);
    else console.log(JSON.stringify(res.result ? res.result.value : res, null, 1));
    await sleep(+(opt('after') || 1500));
  }
  // --y=N o --y=selector: captura la ventana a partir de esa posición vertical del documento (sin depender del scroll)
  let y = opt('y');
  if (y && Number.isNaN(+y)) {
    const r = await send('Runtime.evaluate', { expression: `(()=>{const e=document.querySelector(${JSON.stringify(y)});return e?e.getBoundingClientRect().top+scrollY-80:0})()`, returnByValue: true });
    y = r.result?.result?.value ?? 0;
  }
  const shot = await send('Page.captureScreenshot', y
    ? { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: Math.max(0, +y), width: +w, height: +h, scale: 1 } }
    : { format: 'png' });
  writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
  console.log(`${out} · ${errors.length ? 'Errores JS:\n  ' + errors.join('\n  ') : 'sin errores JS'}`);
  ws.close();
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
