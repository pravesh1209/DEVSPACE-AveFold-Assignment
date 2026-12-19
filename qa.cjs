// Optional browser checks. Requires Node.js and an installed Chrome or Edge.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const candidates = [
  process.env.BROWSER_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].filter(Boolean);
const browser = candidates.find(file => fs.existsSync(file));
if (!browser) throw new Error('Set BROWSER_PATH to a Chrome or Edge executable.');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'devspace-qa-'));
const processHandle = spawn(browser, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', '--user-data-dir=' + temporary, 'about:blank'
], { stdio: 'ignore' });
let sequence = 0;
const pending = new Map();
let socket;
async function connect() {
  const portFile = path.join(temporary, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !fs.existsSync(portFile); i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const [port, endpoint] = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
  socket = new WebSocket('ws://127.0.0.1:' + port + endpoint);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    }
  };
}
processHandle.on('exit', () => {
  for (const item of pending.values()) item.reject(new Error('Browser exited'));
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
}
const timeout = setTimeout(() => { console.error('Browser checks timed out'); processHandle.kill(); process.exitCode = 1; }, 25000);
(async () => {
  await connect();
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  const evaluate = async expression => {
    const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await call('Page.navigate', { url: pathToFileURL(path.join(__dirname, 'index.html')).href });
  for (let i = 0; i < 80 && !(await evaluate("document.readyState === 'complete' && !!document.getElementById('year')?.textContent")); i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'light');
  await evaluate("document.getElementById('theme-toggle').click()");
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  assert.equal(await evaluate("localStorage.getItem('devspace-theme')"), 'dark');
  await call('Page.reload');
  for (let i = 0; i < 80 && !(await evaluate("document.readyState === 'complete' && !!document.getElementById('year')?.textContent")); i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  console.log('PASS system theme, toggle and persistence');
  for (const width of [360, 375, 390, 430, 768, 1024, 1366, 1920]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    const sizes = await evaluate('({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth })');
    assert.ok(sizes.page <= sizes.viewport, JSON.stringify({ width, ...sizes }));
    console.log('PASS no horizontal overflow at ' + width);
  }
  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: false });
  assert.equal(await evaluate("document.getElementById('menu-toggle').click(); document.getElementById('menu-toggle').getAttribute('aria-expanded')"), 'true');
  assert.equal(await evaluate("document.querySelector('#navigation a[href=\"#skills\"]').click(); document.getElementById('menu-toggle').getAttribute('aria-expanded')"), 'false');
  console.log('PASS mobile menu open and close on navigation');
  for (const [command, expected] of [['whoami','Pravesh Sharma'],['skills','PostgreSQL'],['status','Open to Opportunities'],['contact','sharmapravesh793@gmail.com'],['help','clear']]) {
    await evaluate("document.getElementById('clear-terminal').click(); document.querySelector('[data-command=" + command + "]').click()");
    assert.ok((await evaluate("document.getElementById('terminal-output').textContent")).includes(expected));
  }
  assert.equal(await evaluate("document.querySelector('.terminal-copy') === null"), true);
  assert.equal(await evaluate("document.getElementById('terminal-input').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true})); document.getElementById('terminal-input').value"), 'help');
  await evaluate("document.getElementById('terminal-input').value='clear'; document.getElementById('terminal-form').requestSubmit()");
  assert.equal(await evaluate("document.getElementById('terminal-output').textContent"), '');
  await evaluate("document.getElementById('terminal-input').value='<img src=x onerror=alert(1)>'; document.getElementById('terminal-form').requestSubmit()");
  assert.equal(await evaluate("document.querySelector('#terminal-output img') === null"), true);
  console.log('PASS terminal commands, history, clear and text escaping');
  assert.ok(await evaluate("Boolean(document.getElementById('local-time').textContent && document.getElementById('local-date').textContent)"));
  assert.ok(await evaluate("[...document.images].every(image => image.complete && image.naturalWidth > 0)"));
  console.log('PASS clock and image loading');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  clearTimeout(timeout);
  if (socket) socket.close();
  processHandle.kill();
});
