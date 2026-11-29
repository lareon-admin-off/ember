// Aster site check: after a page loads, Ember scores it on this device. Only pages that look suspicious
// (fake sign-ins, card or wallet forms on odd addresses, fake virus alerts, prize scams…) are sent to Lareon,
// where Aster decides whether to block them and which warning to show. Private tabs are never checked.
// Verdicts are kept on this device, so a site Aster blocked is stopped before it loads next time.
const fs = require('fs'), path = require('path');
const { isLocalHost, isKnownGood, brandsOnPage, hostFlags } = require('./safety');
let app = null, file = null, data = { on: true, v: {} }, saveT = null;
const BASE = process.env.LAREON_BASE || 'https://lareon.org';
const HOSTING = ['sites.google.com', 'github.io', 'weebly.com', 'wixsite.com', 'blogspot.com', 'netlify.app', 'pages.dev', 'vercel.app', 'glitch.me', 'repl.co', 'webflow.io', 'carrd.co', 'notion.site', 'web.app', 'firebaseapp.com', 'workers.dev', 'r2.dev', 'ngrok-free.app', 'ngrok.io', 'herokuapp.com', 'onrender.com', 'framer.website', 'square.site', 'godaddysites.com', 'mystrikingly.com', 'jimdosite.com', 'yolasite.com', '000webhostapp.com', 'surge.sh', 'replit.app', 'ipfs.io', 'dweb.link'];
const isLareon = h => h === 'lareon.org' || h.endsWith('.lareon.org');
// same key as the server: the site, plus the first folder on shared website builders
function keyOf(u) {
  let x; try { x = new URL(u); } catch (_) { return ''; }
  const h = x.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  const shared = HOSTING.some(d => h === d || h.endsWith('.' + d));
  const seg = shared ? (x.pathname.split('/').filter(Boolean)[0] || '').toLowerCase().slice(0, 80) : '';
  return seg ? h + '/' + seg : h;
}
function load() { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); data = { on: j.on !== false, v: j.v || {} }; } catch (_) {} }
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { fs.writeFileSync(file, JSON.stringify(data)); } catch (_) {} }, 400); }
const fresh = r => r && Date.now() - r.at < (r.verdict === 'safe' ? 7 : 3) * 864e5;
// called for every page load in main.js: a site Aster already blocked is stopped before it loads
function blocked(url) {
  if (!data.on) return null;
  const k = keyOf(url), r = k && data.v[k];
  if (!fresh(r) || r.verdict !== 'block') return null;
  let host = ''; try { host = new URL(url).hostname.toLowerCase(); } catch (_) {}
  return { kind: r.kind, brand: r.brand, reason: r.reason, host, source: 'Aster', remembered: true };
}
// how suspicious the page looks, judged on this device. 4 or more and Aster takes a look.
function score(host, sig, brands, flags) {
  let n = Math.min(4, flags.length * 2);
  const asks = sig.pw || sig.card || sig.seed;
  if (brands.length) n += asks ? 4 : 1;
  if (sig.pw) n += flags.length ? 2 : 1;
  if (sig.card) n += 2;
  if (sig.seed) n += 4;
  if (sig.formTo) n += 2;
  n += Math.min(4, (sig.urgent || []).length * 2);
  if ((sig.dl || []).length) n += 2;
  return n;
}
function setup({ app: a, ipcMain }) {
  app = a; file = path.join(app.getPath('userData'), 'aster-guard.json'); load();
  const { net } = require('electron');
  const xfetch = (u, o) => (net && typeof net.fetch === 'function' ? net.fetch(u, o) : fetch(u, o));
  const busy = new Map(); // one check per site at a time
  ipcMain.handle('guard:check', async (_, p) => {
    p = p || {}; if (!data.on || p.priv) return null;
    let u; try { u = new URL(String(p.url || '')); } catch (_) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.toLowerCase().replace(/\.$/, '');
    if (!host || isLareon(host) || isLocalHost(host) || isKnownGood(host)) return null;
    const k = keyOf(u.href), have = data.v[k];
    if (fresh(have)) return have.verdict === 'safe' ? null : { ...have, host, source: 'Aster' };
    const sig = p.signals && typeof p.signals === 'object' ? p.signals : {};
    const text = String(p.text || '').slice(0, 2500), flags = hostFlags(host), brands = brandsOnPage(host, String(p.title || '') + ' ' + text);
    if (score(host, sig, brands, flags) < 4) return null; // nothing suspicious: nothing leaves this computer
    if (busy.has(k)) return busy.get(k);
    const job = (async () => {
      try {
        const r = await xfetch(BASE + '/api/ember/guard', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'Ember/' + app.getVersion() }, signal: AbortSignal.timeout(20000),
          body: JSON.stringify({ host, path: u.pathname.slice(0, 200), title: String(p.title || '').slice(0, 200), text,
            signals: { pw: !!sig.pw, card: !!sig.card, seed: !!sig.seed, formTo: String(sig.formTo || '').slice(0, 120), urgent: (sig.urgent || []).slice(0, 8), dl: (sig.dl || []).slice(0, 5), brands, flags } }) });
        if (!r.ok) return null;
        const d = await r.json();
        const v = { verdict: ['block', 'warn', 'safe'].includes(d.verdict) ? d.verdict : 'safe', kind: String(d.kind || ''), brand: String(d.brand || '').slice(0, 40), reason: String(d.reason || '').slice(0, 220), at: Date.now() };
        data.v[k] = v;
        const keys = Object.keys(data.v); if (keys.length > 3000) keys.sort((x, y) => data.v[x].at - data.v[y].at).slice(0, keys.length - 3000).forEach(x => delete data.v[x]);
        save();
        return v.verdict === 'safe' ? null : { ...v, host, source: 'Aster' };
      } catch (_) { return null; } finally { busy.delete(k); }
    })();
    busy.set(k, job); return job;
  });
  // "Aster got this wrong": forget the verdict here and ask Lareon to forget it too
  ipcMain.handle('guard:wrong', async (_, url) => {
    let u; try { u = new URL(String(url || '')); } catch (_) { return false; }
    const k = keyOf(u.href); if (data.v[k]) { data.v[k] = { verdict: 'safe', kind: '', brand: '', reason: '', at: Date.now() }; save(); }
    try { await xfetch(BASE + '/api/ember/guard/wrong', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ host: u.hostname, path: u.pathname.slice(0, 200) }) }); } catch (_) {}
    return true;
  });
  ipcMain.handle('guard:get', () => ({ on: data.on }));
  ipcMain.handle('guard:set', (_, on) => { data.on = !!on; save(); return { on: data.on }; });
}
module.exports = { setup, blocked, keyOf, score };
