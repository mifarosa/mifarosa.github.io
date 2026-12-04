// Admin "Durum" and "Terminal" tabs: talk to the terminal bridge on the owner's VPS (server/terminal/).
// The bridge does all access checks (origin, GitHub user, TOTP code); this page only passes them on.

const TOKEN_KEY = 'admin-gh-token';

const $ = (id: string) => document.getElementById(id)!;
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

// A local override (set by hand in devtools) points the tabs at a test bridge
function serverUrl(el: HTMLElement) {
  return (read('admin-server-url') || el.dataset.server || '').replace(/\/$/, '');
}

// ---------- Durum ----------

const gb = (n: number) => `${(n / 1024 ** 3).toFixed(n < 10 * 1024 ** 3 ? 1 : 0)} GB`;
function uptime(s: number) {
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
}

function meter(label: string, used: number, total: number, text: string) {
  const pct = total ? Math.round((used / total) * 100) : 0;
  const row = document.createElement('div');
  row.className = 'meter';
  row.dataset.level = pct >= 90 ? 'bad' : pct >= 75 ? 'warn' : 'ok';
  row.innerHTML = '<span class="meter-label"></span><span class="meter-bar"><span></span></span><span class="meter-text"></span>';
  row.querySelector<HTMLElement>('.meter-label')!.textContent = label;
  row.querySelector<HTMLElement>('.meter-bar span')!.style.width = `${Math.min(pct, 100)}%`;
  row.querySelector<HTMLElement>('.meter-text')!.textContent = text;
  return row;
}

async function loadServer(panel: HTMLElement) {
  const card = $('server-card');
  const base = serverUrl(panel);
  const note = (text: string, cls = 'muted') => {
    card.replaceChildren(Object.assign(document.createElement('p'), { className: cls, textContent: text }));
  };
  if (!base) return note('Terminal servisi henüz ayarlanmadı (src/data/analytics.ts → terminalServerUrl).');
  note('Yükleniyor…');
  try {
    const res = await fetch(`${base}/stats`, {
      headers: { Authorization: `Bearer ${read(TOKEN_KEY) || ''}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 401) return note('Sunucu girişi kabul etmedi; çıkış yapıp tekrar giriş yap.', 'error');
    if (res.status === 429) return note('Çok fazla hatalı deneme; 15 dakika sonra tekrar dene.', 'error');
    if (!res.ok) return note(`Sunucu yanıt verdi ama bilgi alınamadı (${res.status}).`, 'error');
    const s = await res.json();

    const head = document.createElement('div');
    head.className = 'server-head';
    head.innerHTML = '<span class="dot ok" aria-hidden="true"></span><strong></strong><span class="muted"></span>';
    head.querySelector('strong')!.textContent = s.hostname;
    head.querySelector('.muted')!.textContent =
      `açık: ${uptime(s.uptime)} · yük ${s.load.map((l: number) => l.toFixed(2)).join(' / ')} (${s.cpus} çekirdek)` +
      (s.sessions ? ` · ${s.sessions} terminal açık` : '');

    const meters = document.createElement('div');
    meters.className = 'meters';
    const memUsed = s.mem.total - s.mem.available;
    meters.append(meter('RAM', memUsed, s.mem.total, `${gb(memUsed)} / ${gb(s.mem.total)}`));
    if (s.disk) {
      const diskUsed = s.disk.total - s.disk.available;
      meters.append(meter('Disk', diskUsed, s.disk.total, `${gb(diskUsed)} / ${gb(s.disk.total)}`));
    }
    meters.append(meter('Yük', s.load[0], s.cpus, `${Math.round((s.load[0] / s.cpus) * 100)}%`));

    card.replaceChildren(head, meters);
    if (s.services.length) {
      const ul = document.createElement('ul');
      ul.className = 'services';
      for (const sv of s.services) {
        const li = document.createElement('li');
        li.innerHTML = '<span class="dot" aria-hidden="true"></span><code></code><span class="muted"></span>';
        li.querySelector('.dot')!.classList.add(sv.state === 'active' ? 'ok' : 'bad');
        li.querySelector('code')!.textContent = sv.name;
        li.querySelector('.muted')!.textContent = sv.state === 'active' ? 'çalışıyor' : sv.state;
        ul.append(li);
      }
      card.append(ul);
    } else {
      card.append(Object.assign(document.createElement('p'), {
        className: 'hint',
        textContent: 'Servisleri burada görmek için sunucuda /etc/rosa-terminal.env içindeki SERVICES satırına ekle.',
      }));
    }
  } catch {
    note(`Sunucuya ulaşılamadı (${new URL(base).host}). Servis kapalı ya da henüz kurulmadı.`, 'error');
  }
}

async function checkSite(li: HTMLElement) {
  const dot = li.querySelector('.dot')!;
  const out = li.querySelector('.check-result')!;
  dot.className = 'dot';
  out.textContent = '…';
  const t0 = performance.now();
  try {
    // Cross-origin, so the response is opaque: reaching the site at all counts as up
    await fetch(li.dataset.url!, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const ms = Math.round(performance.now() - t0);
    dot.classList.add(ms > 2500 ? 'warn' : 'ok');
    out.textContent = `${ms} ms`;
  } catch {
    dot.classList.add('bad');
    out.textContent = 'ulaşılamadı';
  }
}

function loadHealth() {
  const panel = $('tab-health');
  loadServer(panel);
  panel.querySelectorAll<HTMLElement>('#checks li').forEach(checkSite);
}

// ---------- Terminal ----------

let termReady: Promise<void> | null = null;
let term: import('@xterm/xterm').Terminal | null = null;
let fit: import('@xterm/addon-fit').FitAddon | null = null;
let ws: WebSocket | null = null;

function setStatus(text: string, state = '') {
  const el = $('term-status');
  el.textContent = text;
  el.dataset.state = state;
}

function connected(on: boolean) {
  ($('term-code') as HTMLInputElement).disabled = on;
  $('term-login').querySelector<HTMLButtonElement>('button[type=submit]')!.hidden = on;
  $('term-close').hidden = !on;
}

async function setupTerminal() {
  const [{ Terminal }, { FitAddon }, { default: css }] = await Promise.all([
    import('@xterm/xterm'),
    import('@xterm/addon-fit'),
    // Inlined as text: a lazily imported CSS chunk isn't emitted reliably in the static build
    import('@xterm/xterm/css/xterm.css?inline'),
  ]);
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
  term = new Terminal({
    cursorBlink: true,
    fontFamily: '"Atkinson Hyperlegible Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: window.innerWidth < 600 ? 12 : 14,
    scrollback: 5000,
    theme: {
      background: '#14161b', foreground: '#eceef2', cursor: '#f28aa8', cursorAccent: '#14161b',
      selectionBackground: 'rgba(242, 138, 168, 0.3)',
      black: '#1b1e25', red: '#ff6b81', green: '#7ee2a8', yellow: '#f5d76e', blue: '#7aa7ff',
      magenta: '#f28aa8', cyan: '#6fd3e6', white: '#c3c8d1',
      brightBlack: '#646b78', brightRed: '#ff8fa0', brightGreen: '#a3f0c4', brightYellow: '#ffe79a',
      brightBlue: '#a2c1ff', brightMagenta: '#ffb3c8', brightCyan: '#9ae6f2', brightWhite: '#ffffff',
    },
  });
  fit = new FitAddon();
  term.loadAddon(fit);
  term.onData((data) => {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'in', data }));
  });
  term.onResize(({ cols, rows }) => {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'resize', cols, rows }));
  });
  new ResizeObserver(() => { if (!$('term-screen').hidden) fit!.fit(); }).observe($('term-screen'));
}

async function connect(code: string) {
  const panel = $('tab-term');
  const base = serverUrl(panel);
  if (!base) return setStatus('Terminal servisi henüz ayarlanmadı.', 'bad');
  termReady ??= setupTerminal();
  setStatus('Bağlanıyor…');
  await termReady;

  const screen = $('term-screen');
  if (!term!.element) term!.open(screen);
  screen.hidden = false;
  fit!.fit();
  term!.reset();

  let opened = false;
  let reason = '';
  const socket = new WebSocket(`${base.replace(/^http/, 'ws')}/ws`);
  ws = socket;
  socket.onopen = () => socket.send(JSON.stringify({
    type: 'auth', token: read(TOKEN_KEY) || '', code, cols: term!.cols, rows: term!.rows,
  }));
  socket.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.type === 'ready') {
      opened = true;
      connected(true);
      setStatus(`Bağlı: ${m.host}`, 'ok');
      term!.focus();
    } else if (m.type === 'out') term!.write(m.data);
    else if (m.type === 'error') reason = m.message;
    else if (m.type === 'exit') reason = 'Oturum kapandı.';
  };
  socket.onclose = () => {
    if (ws !== socket) return;
    ws = null;
    connected(false);
    ($('term-code') as HTMLInputElement).value = '';
    if (!opened) screen.hidden = true;
    setStatus(reason || (opened ? 'Bağlantı kapandı.' : `Sunucuya ulaşılamadı (${new URL(base).host}).`), reason || !opened ? 'bad' : '');
    if (opened) term!.write('\r\n\x1b[90m— bağlantı kapandı —\x1b[0m\r\n');
  };
}

// ---------- Wiring ----------

export function initAdminServer() {
  let healthLoaded = false;
  const onTab = (name: string) => {
    if (name === 'health' && !healthLoaded) { healthLoaded = true; loadHealth(); }
    if (name === 'term') {
      if (ws) term?.focus(); else ($('term-code') as HTMLInputElement).focus();
      if (term && !$('term-screen').hidden) requestAnimationFrame(() => fit!.fit());
    }
  };
  document.addEventListener('admin:tab', (e) => onTab((e as CustomEvent<string>).detail));
  // The inline admin script may have shown a tab before this module ran
  const current = document.querySelector<HTMLElement>('.tab[data-tab][aria-current]')?.dataset.tab;
  if (current) onTab(current);

  $('health-refresh').addEventListener('click', loadHealth);

  const input = $('term-code') as HTMLInputElement;
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 6);
    if (input.value.length === 6) $('term-login').querySelector<HTMLButtonElement>('button[type=submit]')!.click();
  });
  $('term-login').addEventListener('submit', (e) => {
    e.preventDefault();
    if (ws || !/^\d{6}$/.test(input.value)) return;
    connect(input.value);
  });
  $('term-close').addEventListener('click', () => ws?.close());
}
