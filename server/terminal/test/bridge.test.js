// Run with: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import WebSocket from 'ws';
import { hotp, totpMatch, base32Encode, base32Decode, start } from '../index.js';

// RFC 6238 appendix B (SHA-1), last 6 digits of the 8-digit values
test('TOTP matches the RFC 6238 test vectors', () => {
  const key = Buffer.from('12345678901234567890');
  for (const [t, code] of [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037']]) {
    assert.equal(hotp(key, Math.floor(t / 30)), code);
    assert.equal(totpMatch(key, code, t * 1000), Math.floor(t / 30));
  }
  assert.equal(totpMatch(key, '000000', 59_000), -1);
  assert.equal(totpMatch(key, 'abc', 59_000), -1);
});

test('base32 round trip', () => {
  const buf = Buffer.from('any random secret bytes!');
  assert.deepEqual(base32Decode(base32Encode(buf)), buf);
});

// ---------- End to end against a stub GitHub API ----------

const SECRET = base32Encode(Buffer.from('test-secret-bytes-1234'));
const KEY = base32Decode(SECRET);
const ORIGIN = 'http://localhost:4321';
const PORT = 17681;
let gh, bridge;

before(async () => {
  gh = http.createServer((req, res) => {
    const login = { 'Bearer good-token-123': 'mifarosa', 'Bearer other-token-123': 'someoneelse' }[req.headers.authorization];
    res.writeHead(login ? 200 : 401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(login ? { login } : { message: 'Bad credentials' }));
  });
  await new Promise((r) => gh.listen(17682, '127.0.0.1', r));
  bridge = await start({
    PORT: String(PORT), ALLOWED_USER: 'mifarosa', ALLOWED_ORIGINS: ORIGIN, TOTP_SECRET: SECRET,
    GITHUB_API: 'http://127.0.0.1:17682', SERVICES: 'ssh', TERMINAL_SHELL: '/bin/bash', PATH: process.env.PATH, HOME: process.env.HOME,
  });
});
after(() => { bridge.close(); gh.close(); });

const now = (offset = 0) => hotp(KEY, Math.floor(Date.now() / 30000) + offset);

// Opens a socket, sends auth, resolves with { ready, error, out, ws }
function connect({ token = 'good-token-123', code, origin = ORIGIN, ip = '10.0.0.1', commands = [] } = {}) {
  return new Promise((resolve) => {
    const result = { ready: false, error: null, out: '', refused: null };
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, { origin, headers: { 'X-Forwarded-For': ip } });
    ws.on('unexpected-response', (_req, res) => { result.refused = res.statusCode; resolve(result); });
    ws.on('error', () => resolve(result));
    ws.on('open', () => ws.send(JSON.stringify({ type: 'auth', token, code, cols: 100, rows: 30 })));
    ws.on('message', (raw) => {
      const m = JSON.parse(String(raw));
      if (m.type === 'ready') {
        result.ready = true;
        ws.send(JSON.stringify({ type: 'resize', cols: 120, rows: 40 }));
        for (const c of commands) ws.send(JSON.stringify({ type: 'in', data: c }));
        setTimeout(() => ws.close(), 1500);
      }
      if (m.type === 'out') result.out += m.data;
      if (m.type === 'error') result.error = m.message;
    });
    ws.on('close', () => resolve(result));
  });
}

test('wrong Origin is refused before any auth', async () => {
  const r = await connect({ code: now(), origin: 'https://evil.example' });
  assert.equal(r.refused, 403);
});

test('token of another GitHub user is refused', async () => {
  const r = await connect({ token: 'other-token-123', code: now(), ip: '10.0.0.2' });
  assert.equal(r.ready, false);
  assert.equal(r.error, 'Giriş reddedildi.');
});

test('wrong code is refused', async () => {
  const r = await connect({ code: '123456', ip: '10.0.0.3' });
  assert.equal(r.ready, false);
  assert.equal(r.error, 'Giriş reddedildi.');
});

test('right token and code open a real shell; the code cannot be reused', async () => {
  const code = now();
  const r = await connect({ code, ip: '10.0.0.4', commands: ['echo "hi-$((40+2))"; tput cols\r'] });
  assert.equal(r.ready, true);
  assert.match(r.out, /hi-42/);
  assert.match(r.out, /\b120\b/);   // resize reached the PTY
  const again = await connect({ code, ip: '10.0.0.4' });
  assert.equal(again.ready, false);
  assert.equal(again.error, 'Giriş reddedildi.');
});

test('/stats needs the owner token', async () => {
  const bad = await fetch(`http://127.0.0.1:${PORT}/stats`, { headers: { Authorization: 'Bearer other-token-123', 'X-Forwarded-For': '10.0.0.6' } });
  assert.equal(bad.status, 401);
  const ok = await fetch(`http://127.0.0.1:${PORT}/stats`, { headers: { Authorization: 'Bearer good-token-123', Origin: ORIGIN } });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('access-control-allow-origin'), ORIGIN);
  const s = await ok.json();
  assert.ok(s.uptime > 0 && s.mem.total > 0 && Array.isArray(s.services));
  const health = await fetch(`http://127.0.0.1:${PORT}/health`);
  assert.deepEqual(await health.json(), { ok: true });
});

test('five failures lock the IP out, even with the right code', async () => {
  const ip = '10.0.0.5';
  for (let i = 0; i < 4; i++) assert.equal((await connect({ code: '000001', ip })).error, 'Giriş reddedildi.');
  assert.match((await connect({ code: '000002', ip })).error, /Çok fazla/);
  const r = await connect({ code: now(1), ip });
  assert.equal(r.refused, 429);
});
