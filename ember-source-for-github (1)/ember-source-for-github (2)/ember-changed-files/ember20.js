// Ember 2.0: home page, Ask Aster from the address bar, top sites, tab loading states, accent colours.
(function () {
  'use strict';
  const q$ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (k, d) => { try { const v = localStorage.getItem('ember2.' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const save = (k, v) => { try { localStorage.setItem('ember2.' + k, JSON.stringify(v)); } catch (_) {} };
  const mac = /Mac/i.test(navigator.platform), K = mac ? '⌘' : 'Ctrl';

  // ── accent colours (Lareon app palettes)
  const ACCENTS = [['ember', '#ff7c1f', 'Ember'], ['aster', '#ffb21e', 'Aster'], ['rustle', '#ff5c9d', 'Rustle'], ['dusk', '#c46bff', 'Dusk'], ['ward', '#5b8cff', 'Ward'], ['cove', '#2fcfb8', 'Cove']];
  function applyAccent(id) {
    const a = ACCENTS.find(x => x[0] === id) || ACCENTS[0];
    document.documentElement.style.setProperty('--accent', a[1]);
    document.documentElement.dataset.accent = a[0];
  }
  applyAccent(store('accent', 'ember'));

  // ── Ask Aster: "? question" or "ask question" in any box, or the Ask switch on the home page
  function askAster(q) {
    q = String(q || '').replace(/^\s*(\?|ask\s+)/i, '').trim(); if (!q) return;
    const t = cur(); t.axAsk = q; search(q);
  }
  const origGo = go;
  window.go = go = function (v) {
    if (/^\s*(\?|ask\s+\S)/i.test(String(v || ''))) return askAster(v);
    return origGo.apply(this, arguments);
  };

  // ── top sites: counted on this device from the pages you open (never private tabs)
  let sites = store('sites', {});
  const lastSeen = new Map();
  function track() {
    (typeof tabs !== 'undefined' ? tabs : []).forEach(t => {
      if (t.priv || t.mode !== 'web' || !t.wv) return;
      let u = ''; try { u = t.wv.getURL(); } catch (_) { u = t.url; }
      if (!/^https?:/i.test(u || '') || lastSeen.get(t.id) === u) return;
      lastSeen.set(t.id, u);
      let h; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (_) { return; }
      const s = sites[h] || (sites[h] = { n: 0, url: new URL(u).origin + '/' });
      s.n++; s.last = Date.now(); if (t.fav) s.fav = t.fav;
      const ttl = (t.title || '').split(/ [-–|·] /)[0].trim(); if (ttl && ttl.length < 28 && ttl !== 'Loading…') s.name = ttl;
      const keys = Object.keys(sites); if (keys.length > 200) keys.sort((a, b) => sites[a].last - sites[b].last).slice(0, 50).forEach(k => delete sites[k]);
      save('sites', sites); if (q$('#start') && q$('#start').offsetParent) paintTiles();
    });
  }
  const hidden = () => store('hiddenSites', []);
  const DEFAULTS = [
    ['mail.lareon.org', 'https://mail.lareon.org/', 'Fledge', '#ff8a3d'], ['aster.lareon.org', 'https://aster.lareon.org/', 'Aster', '#ffc24a'],
    ['cove.lareon.org', 'https://cove.lareon.org/app', 'Cove', '#35d6c0'], ['verse.lareon.org', 'https://verse.lareon.org/app', 'Verse', '#ff7a6a'],
    ['rustle.lareon.org', 'https://rustle.lareon.org/app', 'Rustle', '#ff5c9d'], ['lareon.org', 'https://lareon.org/', 'lareon.org', '#a35cf5'],
    ['lareon.org/verify', 'https://lareon.org/verify', 'Verify', '#8c879c']
  ];
  function topSites() {
    const hid = new Set(hidden());
    const mine = Object.entries(sites).filter(([h, s]) => s.n >= 2 && !hid.has(h))
      .sort((a, b) => (b[1].n + (b[1].last > Date.now() - 6048e5 ? 4 : 0)) - (a[1].n + (a[1].last > Date.now() - 6048e5 ? 4 : 0)))
      .slice(0, 8).map(([h, s]) => ({ h, url: s.url, name: s.name || h.split('.').slice(-2, -1)[0] || h, fav: s.fav }));
    for (const [h, url, name, color] of DEFAULTS) { if (mine.length >= 8) break; if (!mine.some(m => m.h === h) && !hid.has(h)) mine.push({ h, url, name, color, lareon: true }); }
    return mine;
  }

  // ── home page
  const start = q$('#start');
  const home = document.createElement('div'); home.className = 'home2';
  home.innerHTML =
    '<div class="h2-top"><div class="h2-greet"></div><div class="h2-time"></div></div>' +
    '<form class="h2-box" autocomplete="off"><span class="h2-ico"></span><input id="h2q" spellcheck="false" placeholder="Search the web or type an address">' +
    '<div class="h2-mode" role="tablist"><button type="button" data-m="search" role="tab">Search</button><button type="button" data-m="ask" role="tab"><img src="assets/aster.svg" alt="">Ask Aster</button></div></form>' +
    '<div class="h2-tip"></div><div class="h2-tiles"></div>' +
    '<button class="h2-cust" type="button" title="Customize">' + '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="5.8"/><path d="M8 2.2v11.6M2.2 8h5.8"/></svg>Customize</button>' +
    '<div class="h2-pop" hidden><div class="h2-pop-t">Accent colour</div><div class="h2-sw"></div><label class="h2-row"><input type="checkbox" id="h2greet"> Show greeting and clock</label><label class="h2-row"><input type="checkbox" id="h2tiles"> Show top sites</label><button type="button" class="h2-link" id="h2reset">Bring back hidden sites</button></div>';
  if (start) start.prepend(home);
  const input = home.querySelector('#h2q'), form = home.querySelector('.h2-box'), tip = home.querySelector('.h2-tip');
  let mode = store('homeMode', 'search');
  function setMode(m) {
    mode = m; save('homeMode', m);
    home.classList.toggle('ask', m === 'ask');
    home.querySelectorAll('.h2-mode button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === m));
    input.placeholder = m === 'ask' ? 'Ask Aster anything' : 'Search the web or type an address';
    tip.innerHTML = m === 'ask' ? 'Aster answers using live search results, with sources. <kbd>Tab</kbd> to switch back.' : '<kbd>Tab</kbd> to ask Aster instead · or start with <kbd>?</kbd> in any address bar';
  }
  setMode(mode);
  home.querySelector('.h2-mode').onclick = e => { const b = e.target.closest('button'); if (b) { setMode(b.dataset.m); input.focus(); } };
  input.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); setMode(mode === 'ask' ? 'search' : 'ask'); } });
  form.onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; if (mode === 'ask' && !/^https?:\/\//i.test(v)) askAster(v); else go(v); };
  // the old search box stays in the page (other code focuses it); hand focus over to the new one
  const oldQ = q$('#q'); if (oldQ) { oldQ.tabIndex = -1; oldQ.addEventListener('focus', () => setTimeout(() => input.focus(), 0)); if (document.activeElement === oldQ || document.activeElement === document.body) input.focus(); }

  function paintClock() {
    const d = new Date(), h = d.getHours();
    const part = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    home.querySelector('.h2-greet').textContent = part + (home.dataset.name ? ', ' + home.dataset.name : '');
    home.querySelector('.h2-time').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' · ' + d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  async function loadName() {
    try { const s = await window.ember.acctState(); home.dataset.name = s && s.signedIn && s.name ? String(s.name).split(/\s+/)[0].slice(0, 24) : ''; } catch (_) {}
    paintClock();
  }
  function paintTiles() {
    const box = home.querySelector('.h2-tiles');
    box.innerHTML = topSites().map(s => {
      let icon;
      icon = '<b style="' + (s.color ? 'color:' + s.color : '') + '">' + esc((s.name[0] || '•').toUpperCase()) + '</b>' + (s.fav ? '<img src="' + esc(s.fav) + '" alt="" onerror="this.remove()">' : '');
      return '<a class="h2-tile' + (s.lareon ? ' lareon' : '') + '" href="#" data-u="' + esc(s.url) + '" data-h="' + esc(s.h) + '" title="' + esc(s.url) + '"><span class="h2-fi"' + (s.color ? ' style="--c:' + s.color + '"' : '') + '>' + icon + '</span><span class="h2-nm">' + esc(s.name) + '</span><i title="Remove" aria-label="Remove">×</i></a>';
    }).join('');
  }
  home.querySelector('.h2-tiles').addEventListener('click', e => {
    const a = e.target.closest('.h2-tile'); if (!a) return; e.preventDefault();
    if (e.target.tagName === 'I') { const h = hidden(); h.push(a.dataset.h); save('hiddenSites', h); paintTiles(); return; }
    go(a.dataset.u);
  });
  // customize
  const pop = home.querySelector('.h2-pop');
  home.querySelector('.h2-cust').onclick = e => { e.stopPropagation(); pop.hidden = !pop.hidden; };
  document.addEventListener('click', e => { if (!pop.hidden && !e.composedPath().includes(pop)) pop.hidden = true; });
  const sw = home.querySelector('.h2-sw');
  function paintSw() { const cur = store('accent', 'ember'); sw.innerHTML = ACCENTS.map(a => '<button type="button" data-a="' + a[0] + '" title="' + a[2] + '" style="--c:' + a[1] + '"' + (a[0] === cur ? ' aria-pressed="true"' : '') + '></button>').join(''); }
  sw.onclick = e => { const b = e.target.closest('button'); if (!b) return; save('accent', b.dataset.a); applyAccent(b.dataset.a); paintSw(); };
  const opt = (id, key) => { const c = home.querySelector(id); c.checked = store(key, true); home.classList.toggle('no-' + key, !c.checked); c.onchange = () => { save(key, c.checked); home.classList.toggle('no-' + key, !c.checked); }; };
  opt('#h2greet', 'greet'); opt('#h2tiles', 'tiles');
  home.querySelector('#h2reset').onclick = () => { save('hiddenSites', []); paintTiles(); };
  paintSw(); paintClock(); paintTiles(); loadName();
  setInterval(paintClock, 15000);
  if (window.ember && window.ember.onAcctLinked) try { window.ember.onAcctLinked(() => setTimeout(loadName, 500)); } catch (_) {}

  // ── tabs: a quiet spinner while a page loads, and track visits for top sites
  setInterval(() => {
    track();
    document.querySelectorAll('#tabs .tab').forEach(b => {
      const t = (typeof tabs !== 'undefined' ? tabs : []).find(x => String(x.id) === b.dataset.id);
      let l = false; try { l = !!(t && t.mode === 'web' && t.wv && t.wv.isLoading && t.wv.isLoading()); } catch (_) {}
      b.classList.toggle('loading', l);
    });
  }, 400);

  // focus the home search on a new tab
  if (typeof select === 'function') {
    const os = select;
    window.select = select = function () { const r = os.apply(this, arguments); try { const t = cur(); if (t && t.mode !== 'web' && t.mode !== 'search' && t.mode !== 'lib') { paintClock(); paintTiles(); setTimeout(() => input.focus(), 30); } } catch (_) {} return r; };
  }
})();
