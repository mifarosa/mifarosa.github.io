#!/usr/bin/env node
// Rosa terminal bridge: gives the mifarosa.com admin page a shell on this server over WebSocket.
//
// The admin page is public static code, so every check happens here:
//   1. the WebSocket Origin must be in ALLOWED_ORIGINS
//   2. the GitHub token must belong to ALLOWED_USER (same rule as the admin worker)
//   3. a fresh TOTP code from the owner's authenticator app (a used code can't be replayed)
//   4. too many failures from one IP lock it out for a while
// Listens on 127.0.0.1 only; Caddy in front terminates TLS.
//
// Usage:  node index.js              run the bridge (config from env, see .env.example)
//         node index.js --new-secret  print a new TOTP secret and the otpauth:// link

import http from 'node:http';
import os from 'node:os';
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { statfs } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// ---------- TOTP (RFC 6238, SHA-1, 6 digits, 30 s) ----------

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf) {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(str) {
  const clean = str.toUpperCase().replace(/[\s=-]/g, '');
  let bits = 0, value = 0;
  const out = [];
  for (const ch of clean) {
    const i = B32.indexOf(ch);
    if (i < 0) throw new Error('TOTP secret is not valid base32');
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

export function hotp(key, counter, digits = 6) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac('sha1', key).update(msg).digest();
  const off = h[h.length - 1] & 15;
  const bin = ((h[off] & 0x7f) << 24) | (h[off + 1] << 16) | (h[off + 2] << 8) | h[off + 3];
  return String(bin % 10 ** digits).padStart(digits, '0');
}

const STEP = 30;

// Returns the matching time step (±1 step of drift), or -1
export function totpMatch(key, code, nowMs = Date.now()) {
  if (!/^\d{6}$/.test(code)) return -1;
  const now = Math.floor(nowMs / 1000 / STEP);
  for (const c of [now, now - 1, now + 1]) {
    if (timingSafeEqual(Buffer.from(hotp(key, c)), Buffer.from(code))) return c;
  }
  return -1;
}

// ---------- Config ----------

function config(env = process.env) {
  const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
  const cfg = {
    port: Number(env.PORT) || 7681,
    host: env.HOST || '127.0.0.1',
    allowedUser: String(env.ALLOWED_USER || '').toLowerCase(),
    allowedOrigins: list(env.ALLOWED_ORIGINS || 'https://mifarosa.com'),
    totpKey: env.TOTP_SECRET ? base32Decode(env.TOTP_SECRET) : null,
    services: list(env.SERVICES),
    githubApi: (env.GITHUB_API || 'https://api.github.com').replace(/\/$/, ''),
    shell: env.TERMINAL_SHELL || env.SHELL || '/bin/bash',
    maxSessions: Number(env.MAX_SESSIONS) || 2,
    idleMs: (Number(env.IDLE_MINUTES) || 30) * 60_000,
    maxFails: 5,
    lockMs: 15 * 60_000,
  };
  if (!cfg.allowedUser) throw new Error('ALLOWED_USER is required');
  if (!cfg.totpKey || cfg.totpKey.length < 10) throw new Error('TOTP_SECRET is required (run: node index.js --new-secret)');
  return cfg;
}

const log = (...a) => console.log(new Date().toISOString(), ...a);

// ---------- Server ----------

export async function start(env = process.env) {
  const cfg = config(env);
  const { WebSocketServer } = await import('ws');
  const pty = await import('node-pty');

  let lastCounter = -1;          // highest TOTP step already used; older or equal codes are refused
  const fails = new Map();       // ip -> { count, until }
  const ghCache = new Map();     // sha256(token) -> expiry ms, for tokens already checked
  let sessions = 0;

  // Caddy runs on this machine and appends the real client IP to X-Forwarded-For
  const clientIp = (req) => {
    const remote = req.socket.remoteAddress || '';
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    const local = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
    return local && fwd.length ? fwd[fwd.length - 1] : remote;
  };

  const locked = (ip) => {
    const f = fails.get(ip);
    if (!f) return false;
    if (f.until && f.until > Date.now()) return true;
    if (f.until) fails.delete(ip);
    return false;
  };
  const fail = (ip, why) => {
    const f = fails.get(ip) || { count: 0, until: 0, first: Date.now() };
    // Failures older than the lock window don't add up
    if (Date.now() - f.first > cfg.lockMs) { f.count = 0; f.first = Date.now(); }
    f.count += 1;
    if (f.count >= cfg.maxFails) f.until = Date.now() + cfg.lockMs;
    fails.set(ip, f);
    log('auth-fail', ip, why, `(${f.count}/${cfg.maxFails})`);
  };

  async function githubOk(token) {
    if (typeof token !== 'string' || token.length < 10 || token.length > 400) return false;
    const key = createHash('sha256').update(token).digest('hex');
    const exp = ghCache.get(key);
    if (exp && exp > Date.now()) return true;
    try {
      const res = await fetch(`${cfg.githubApi}/user`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'rosa-terminal' },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return false;
      const user = await res.json();
      const ok = String(user.login || '').toLowerCase() === cfg.allowedUser;
      if (ok) ghCache.set(key, Date.now() + 5 * 60_000);
      return ok;
    } catch (e) {
      log('github-check-error', e.message);
      return false;
    }
  }

  function cors(req, res) {
    const origin = req.headers.origin;
    if (origin && cfg.allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    }
  }
  const json = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };

  async function stats() {
    const mem = { total: os.totalmem(), available: os.freemem() };
    try {
      const m = readFileSync('/proc/meminfo', 'utf8').match(/MemAvailable:\s+(\d+) kB/);
      if (m) mem.available = Number(m[1]) * 1024;
    } catch (e) { /* not Linux */ }
    let disk = null;
    try {
      const s = await statfs('/');
      disk = { total: s.blocks * s.bsize, available: s.bavail * s.bsize };
    } catch (e) { /* unsupported */ }
    let services = [];
    if (cfg.services.length) {
      const out = await new Promise((resolve) =>
        execFile('systemctl', ['is-active', ...cfg.services], { timeout: 5000 }, (_err, stdout) => resolve(String(stdout || ''))));
      const states = out.trim().split('\n');
      services = cfg.services.map((name, i) => ({ name, state: states[i] || 'unknown' }));
    }
    return {
      hostname: os.hostname(),
      uptime: os.uptime(),
      load: os.loadavg(),
      cpus: os.cpus().length,
      mem,
      disk,
      services,
      sessions,
    };
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    cors(req, res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (url.pathname === '/health') return json(res, 200, { ok: true });
    if (url.pathname === '/stats') {
      const ip = clientIp(req);
      if (locked(ip)) return json(res, 429, { error: 'locked' });
      const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!(await githubOk(token))) { fail(ip, 'stats-token'); return json(res, 401, { error: 'unauthorized' }); }
      return json(res, 200, await stats());
    }
    json(res, 404, { error: 'not found' });
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 1 << 20 });

  server.on('upgrade', (req, socket, head) => {
    const ip = clientIp(req);
    const url = new URL(req.url, 'http://x');
    const origin = req.headers.origin;
    const refuse = (code, text, why) => {
      log('ws-refused', ip, why);
      socket.end(`HTTP/1.1 ${code} ${text}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
    };
    if (url.pathname !== '/ws') return refuse(404, 'Not Found', 'path');
    if (!origin || !cfg.allowedOrigins.includes(origin)) return refuse(403, 'Forbidden', `origin ${origin || '-'}`);
    if (locked(ip)) return refuse(429, 'Too Many Requests', 'locked');
    wss.handleUpgrade(req, socket, head, (ws) => session(ws, ip));
  });

  function session(ws, ip) {
    const send = (msg) => { if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(msg)); };
    const close = (message) => { if (message) send({ type: 'error', message }); ws.close(); };
    let term = null;
    let idle = null;
    let alive = true;

    // Keep the connection open through proxies and notice dead clients
    const ping = setInterval(() => {
      if (!alive) return ws.terminate();
      alive = false;
      ws.ping();
    }, 30_000);
    ws.on('pong', () => { alive = true; });

    const authTimer = setTimeout(() => { fail(ip, 'auth-timeout'); close('Giriş zaman aşımına uğradı.'); }, 15_000);

    const resetIdle = () => {
      clearTimeout(idle);
      idle = setTimeout(() => close(`${cfg.idleMs / 60_000} dakika işlem yapılmadı, bağlantı kapatıldı.`), cfg.idleMs);
    };

    ws.on('message', async (raw) => {
      let msg;
      try { msg = JSON.parse(String(raw)); } catch (e) { return close('Geçersiz mesaj.'); }

      if (!term) {
        if (msg.type !== 'auth' || ws.authPending) return;
        ws.authPending = true;
        clearTimeout(authTimer);
        if (locked(ip)) return close('Çok fazla hatalı deneme. Biraz sonra tekrar dene.');
        const counter = totpMatch(cfg.totpKey, String(msg.code || ''));
        const ghOk = await githubOk(msg.token);
        if (!ghOk || counter < 0 || counter <= lastCounter) {
          fail(ip, !ghOk ? 'token' : counter < 0 ? 'code' : 'code-replay');
          return close(locked(ip) ? 'Çok fazla hatalı deneme. Biraz sonra tekrar dene.' : 'Giriş reddedildi.');
        }
        if (sessions >= cfg.maxSessions) return close('Açık oturum sınırına ulaşıldı.');
        lastCounter = counter;
        fails.delete(ip);
        if (ws.readyState !== ws.OPEN) return;

        const cols = Math.min(Math.max(Number(msg.cols) || 80, 10), 500);
        const rows = Math.min(Math.max(Number(msg.rows) || 24, 5), 200);
        term = pty.spawn(cfg.shell, ['-l'], {
          name: 'xterm-256color', cols, rows, cwd: os.homedir(),
          env: { ...process.env, TERM: 'xterm-256color', COLORTERM: 'truecolor', TOTP_SECRET: '' },
        });
        sessions += 1;
        log('session-open', ip, `pid ${term.pid}`, `(${sessions} open)`);
        term.onData((data) => send({ type: 'out', data }));
        term.onExit(() => { send({ type: 'exit' }); ws.close(); });
        send({ type: 'ready', host: os.hostname() });
        resetIdle();
        return;
      }

      if (msg.type === 'in' && typeof msg.data === 'string') { term.write(msg.data); resetIdle(); }
      else if (msg.type === 'resize') {
        const cols = Math.min(Math.max(Number(msg.cols) || 80, 10), 500);
        const rows = Math.min(Math.max(Number(msg.rows) || 24, 5), 200);
        term.resize(cols, rows);
      }
    });

    ws.on('close', () => {
      clearInterval(ping);
      clearTimeout(authTimer);
      clearTimeout(idle);
      if (term) {
        sessions -= 1;
        log('session-close', ip, `pid ${term.pid}`, `(${sessions} open)`);
        try { term.kill(); } catch (e) { /* already gone */ }
        term = null;
      }
    });
  }

  await new Promise((resolve) => server.listen(cfg.port, cfg.host, resolve));
  log(`rosa-terminal listening on ${cfg.host}:${cfg.port}, user ${cfg.allowedUser}, origins ${cfg.allowedOrigins.join(' ')}`);
  return server;
}

// ---------- CLI ----------

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  if (process.argv.includes('--new-secret')) {
    const secret = base32Encode(randomBytes(20));
    const uri = `otpauth://totp/mifarosa:terminal?secret=${secret}&issuer=mifarosa&algorithm=SHA1&digits=6&period=30`;
    console.log(`TOTP_SECRET=${secret}\n\nAuthenticator uygulamasına elle ekle (anahtar yukarıdaki değer) ya da bu bağlantıyı kullan:\n${uri}`);
  } else {
    start().catch((e) => { console.error(e.message); process.exit(1); });
  }
}
