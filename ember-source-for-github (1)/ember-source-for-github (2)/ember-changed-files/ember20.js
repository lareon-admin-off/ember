// Ember 2.0: the Ember scene home page, top sites, "?" asks Aster, accent colours, tab spinners,
// and the 2.0 release screen on first launch. Inspired by the Lareon app's wallpapers and 2.0 intro.
(function () {
  'use strict';
  const q$ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (k, d) => { try { const v = localStorage.getItem('ember2.' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const save = (k, v) => { try { localStorage.setItem('ember2.' + k, JSON.stringify(v)); } catch (_) {} };
  const mac = /Mac/i.test(navigator.platform), K = mac ? '⌘' : 'Ctrl';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── accent colours (Lareon app palettes)
  const ACCENTS = [['ember', '#ff7c1f', 'Ember'], ['aster', '#ffb21e', 'Aster'], ['rustle', '#ff5c9d', 'Rustle'], ['dusk', '#c46bff', 'Dusk'], ['ward', '#5b8cff', 'Ward'], ['cove', '#2fcfb8', 'Cove']];
  function applyAccent(id) {
    const a = ACCENTS.find(x => x[0] === id) || ACCENTS[0];
    document.documentElement.style.setProperty('--accent', a[1]);
    document.documentElement.dataset.accent = a[0];
  }
  applyAccent(store('accent', 'ember'));

  // ── "? question" or "ask question" in the address bar goes to Aster (answer above the results)
  function askAster(q) {
    q = String(q || '').replace(/^\s*(\?|ask\s+)/i, '').trim(); if (!q) return;
    const t = cur(); t.axAsk = q; search(q);
  }
  const origGo = go;
  window.go = go = function (v) {
    if (/^\s*(\?|ask\s+\S)/i.test(String(v || ''))) return askAster(v);
    return origGo.apply(this, arguments);
  };

  // ── the Ember scene: a warm ridge at the hour you're in, with sparks drifting up
  const PHASES = {
    dawn: { sky: ['#1b1330', '#5e2a52', '#e8794d'], glow: '#ffb070', ridge: ['#4a2340', '#331a33', '#1f1424'] },
    day: { sky: ['#24173a', '#6e3058', '#f08a52'], glow: '#ffc07a', ridge: ['#52284a', '#381c38', '#211527'] },
    dusk: { sky: ['#160f26', '#5a1f45', '#ff7c1f'], glow: '#ff8a3d', ridge: ['#45203d', '#2d162f', '#1a1120'] },
    night: { sky: ['#0d0a17', '#24122e', '#4a1a35'], glow: '#c2410c', ridge: ['#26152d', '#1b1022', '#140d19'] }
  };
  const phaseNow = () => { const h = new Date().getHours(); return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; };
  function ridge(seed, base, amp, n) { // a soft mountain line, the same every time for a seed
    let x = seed * 9301 + 49297; const pts = [];
    const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i <= n; i++) pts.push([i * (1600 / n), base - amp * (0.35 + r() * 0.65) * (0.6 + 0.4 * Math.sin(i * 0.7 + seed))]);
    let d = 'M-20 400 L' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [cx, cy] = pts[i]; d += ' Q' + px + ' ' + py + ' ' + ((px + cx) / 2) + ' ' + ((py + cy) / 2); }
    return d + ' L1620 ' + pts[pts.length - 1][1] + ' L1620 400 Z';
  }
  const BGS = [['ember', 'Ember ridge'], ['aurora', 'Aurora'], ['sea', 'Sea'], ['glow', 'Glow'], ['plain', 'Plain'], ['photo', 'Your photo']];
  const SKIES = { aurora: ['#06070f', '#0d1426', '#1b1638'], sea: ['#140f26', '#4b2148', '#e0704a'] };
  function wave(seed, y, amp) { let d = 'M-20 400 L-20 ' + y; for (let i = 0; i <= 8; i++) { const x = i * 200; d += ' Q' + (x + 100) + ' ' + (y + (i % 2 ? amp : -amp) * (0.7 + 0.3 * Math.sin(seed + i))) + ' ' + (x + 200) + ' ' + y; } return d + ' L1620 400 Z'; }
  const LW = () => (window.wallpapers && window.wallpapers.list) || [];
  // a Lareon app wallpaper, drawn by lareon-scene.js (the same file the Lareon app uses) and scaled to cover
  function mountLareon(box, name, ph) {
    if (!window.wallpapers) return;
    const d = window.wallpapers.preview(name, ph); box.innerHTML = ''; box.append(d);
    const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w) return; const k = Math.max(w / 1280, h / 800); d.style.transform = 'translate(' + ((w - 1280 * k) / 2) + 'px,' + ((h - 800 * k) / 2) + 'px) scale(' + k + ')'; };
    requestAnimationFrame(fit); if (window.ResizeObserver) { if (box._ro) box._ro.disconnect(); box._ro = new ResizeObserver(fit); box._ro.observe(box); }
  }
  function bgHTML(bg, ph) {
    if (bg === 'plain') return '';
    if (/^l:/.test(bg)) return '<div class="es-lw"></div><div class="es-veil"></div>';
    if (bg === 'photo') { const img = store('photo', ''); return img ? '<div class="es-photo" style="background-image:url(\'' + img.replace(/['"\\)]/g, '') + '\')"></div><div class="es-veil strong"></div>' : sceneHTML(ph); }
    if (bg === 'glow') return '<div class="es-blob b1"></div><div class="es-blob b2"></div><div class="es-blob b3"></div><canvas class="es-sparks"></canvas><div class="es-veil"></div>';
    if (bg === 'aurora') {
      const c = SKIES.aurora;
      return '<div class="es-sky" style="background:linear-gradient(180deg,' + c[0] + ',' + c[1] + ' 60%,' + c[2] + ')"></div>' +
        '<div class="es-rib r1"></div><div class="es-rib r2"></div><div class="es-rib r3"></div><canvas class="es-sparks" data-stars="1"></canvas>' +
        '<div class="es-ly d2" style="height:30%"><svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice"><path d="' + ridge(7, 280, 150, 10) + '" fill="#0c0f1c"/></svg></div><div class="es-veil"></div>';
    }
    if (bg === 'sea') {
      const c = SKIES.sea, P = PHASES[ph];
      return '<div class="es-sky" style="background:linear-gradient(180deg,' + P.sky[0] + ',' + P.sky[1] + ' 55%,' + P.sky[2] + ')"></div><div class="es-glow" style="background:radial-gradient(40% 30% at 50% 62%,' + P.glow + '66,transparent 70%)"></div>' +
        [['34%', 120, 10, '#3a1a3c', 'd1'], ['26%', 150, 14, '#28142e', 'd2'], ['17%', 180, 18, '#181020', 'd3']].map((w, i) => '<div class="es-ly ' + w[4] + '" style="height:' + w[0] + '"><svg viewBox="0 0 1600 400" preserveAspectRatio="none"><path d="' + wave(i + 1, w[1], w[2] * 3) + '" fill="' + w[3] + '"/></svg></div>').join('') +
        '<canvas class="es-sparks"></canvas><div class="es-veil"></div>';
    }
    return sceneHTML(ph);
  }
  function sceneHTML(ph) {
    const P = PHASES[ph];
    const lay = (i, h, base, amp, n, cls) => '<div class="es-ly ' + cls + '" style="height:' + h + '"><svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice"><path d="' + ridge(i + 3, base, amp, n) + '" fill="' + P.ridge[i] + '"/></svg></div>';
    return '<div class="es-sky" style="background:linear-gradient(180deg,' + P.sky[0] + ' 0%,' + P.sky[1] + ' 58%,' + P.sky[2] + ' 100%)"></div>' +
      '<div class="es-glow" style="background:radial-gradient(60% 55% at 50% 100%,' + P.glow + '55,transparent 70%)"></div>' +
      lay(0, '46%', 250, 170, 9, 'd1') + lay(1, '36%', 270, 130, 12, 'd2') + lay(2, '24%', 300, 90, 16, 'd3') +
      '<canvas class="es-sparks"></canvas><div class="es-veil"></div>';
  }

  // ── home page
  const start = q$('#start');
  const home = document.createElement('div'); home.className = 'home3';
  home.innerHTML =
    '<div class="es"></div>' +
    '<div class="h3-mid"><div class="h3-brand"><img src="assets/mark.svg" alt=""><span>ember<b>.</b></span></div>' +
    '<form class="h3-box" autocomplete="off"><span class="h3-ico"></span><input id="h3q" spellcheck="false" placeholder="Search or type an address"><kbd class="h3-k">?</kbd></form>' +
    '<div class="h3-tiles"></div></div>' +
    '<div class="h3-clock"></div>' +
    '<button class="h3-cust" type="button"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2.5 4.5h7M12.5 4.5h1M2.5 11.5h1M6.5 11.5h7"/><circle cx="11" cy="4.5" r="1.6"/><circle cx="5" cy="11.5" r="1.6"/></svg>Customize</button>' +
    '<div class="h3-pop" hidden><div class="h3-pt">Accent</div><div class="h3-sw"></div>' +
    '<div class="h3-pt">Background</div><div class="h3-bgs"></div><input type="file" accept="image/*" id="h3file" hidden>' +
    '<div class="h3-pt">Light</div><div class="h3-seg" id="h3time"><button data-t="auto">Auto</button><button data-t="dawn">Dawn</button><button data-t="day">Day</button><button data-t="dusk">Dusk</button><button data-t="night">Night</button></div>' +
    '<div class="h3-pt">Home</div><label class="h3-row"><input type="checkbox" id="h3scene"> Show background</label><label class="h3-row"><input type="checkbox" id="h3tiles"> Top sites</label><label class="h3-row"><input type="checkbox" id="h3clock"> Clock</label>' +
    '<button type="button" class="h3-link" id="h3reset">Show hidden sites again</button></div>';
  if (start) start.prepend(home);
  const input = home.querySelector('#h3q'), form = home.querySelector('.h3-box'), es = home.querySelector('.es');
  form.querySelector('.h3-k').title = 'Start with ? to ask Aster';
  form.onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; home.classList.remove('asking'); go(v); };
  input.addEventListener('input', () => home.classList.toggle('asking', /^\s*\?/.test(input.value)));
  const oldQ = q$('#q'); if (oldQ) { oldQ.tabIndex = -1; oldQ.addEventListener('focus', () => setTimeout(() => input.focus(), 0)); if (document.activeElement === oldQ || document.activeElement === document.body) input.focus(); }

  let curPhase = '';
  const phasePicked = () => { const t = store('time', 'auto'); return t === 'auto' ? phaseNow() : t; };
  function paintScene(force) {
    const bg = store('bg', 'ember'), ph = phasePicked(), key = bg + ph;
    if (key === curPhase && !force) return; curPhase = key;
    es.innerHTML = bgHTML(bg, ph); es.dataset.phase = ph; es.dataset.bg = bg;
    const lw = es.querySelector('.es-lw'); if (lw) mountLareon(lw, bg.slice(2), ph);
    startSparks();
  }

  // sparks: a few dozen embers drifting up, paused when the home page isn't showing
  let raf = 0;
  function startSparks() {
    cancelAnimationFrame(raf);
    const cv = es.querySelector('.es-sparks'); if (!cv || still) return;
    const ctx = cv.getContext('2d'); let W = 0, H = 0;
    const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const starry = cv.dataset.stars === '1';
    const spark = (y) => starry ? { x: Math.random() * W, y: y == null ? Math.random() * H * 0.7 : y * 0.7, r: 0.4 + Math.random() * 0.9, vy: 0, ph: Math.random() * 6.28, sw: 0, life: 1, hue: '235,240,255' } : ({ x: Math.random() * W, y: y == null ? H + 10 : y, r: 0.6 + Math.random() * 1.6, vy: 0.15 + Math.random() * 0.45, ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.7, life: 0.5 + Math.random() * 0.5, hue: Math.random() < 0.7 ? '255,150,70' : '255,95,140' });
    let ps = [], last = 0;
    const loop = (ts) => {
      raf = requestAnimationFrame(loop);
      if (!home.offsetParent || document.hidden || !home.classList.contains('scene-on')) return;
      if (ts - last < 32) return; last = ts; // ~30 fps is plenty
      if (cv.clientWidth !== W || cv.clientHeight !== H) { fit(); ps = Array.from({ length: Math.round(W / 34) }, () => spark(Math.random() * H)); }
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      for (const p of ps) {
        p.y -= p.vy; p.ph += 0.02; p.x += Math.sin(p.ph) * p.sw * 0.3;
        const k = starry ? 0.8 : Math.max(0, Math.min(1, p.y / H)) * p.life, a = k * (0.55 + 0.45 * Math.sin(p.ph * 3));
        if (p.y < -10) Object.assign(p, spark());
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, 'rgba(' + p.hue + ',' + Math.max(0, a * 0.9).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + p.hue + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.283); ctx.fill();
      }
    };
    raf = requestAnimationFrame(loop);
  }

  // top sites, counted on this device from the pages you open (never private tabs)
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
      save('sites', sites);
    });
  }
  const hidden = () => store('hiddenSites', []);
  const DEFAULTS = [
    ['mail.lareon.org', 'https://mail.lareon.org/', 'Fledge', '#ff8a3d'], ['aster.lareon.org', 'https://aster.lareon.org/', 'Aster', '#ffc24a'],
    ['cove.lareon.org', 'https://cove.lareon.org/app', 'Cove', '#35d6c0'], ['verse.lareon.org', 'https://verse.lareon.org/app', 'Verse', '#ff7a6a'],
    ['rustle.lareon.org', 'https://rustle.lareon.org/app', 'Rustle', '#ff5c9d'], ['lareon.org', 'https://lareon.org/', 'lareon.org', '#a35cf5'],
    ['lareon.org/verify', 'https://lareon.org/verify', 'Verify', '#8c879c'], ['en.wikipedia.org', 'https://en.wikipedia.org/', 'Wikipedia', '#cfcadc']
  ];
  function topSites() {
    const hid = new Set(hidden()), wk = Date.now() - 6048e5;
    const mine = Object.entries(sites).filter(([h, s]) => s.n >= 2 && !hid.has(h))
      .sort((a, b) => (b[1].n + (b[1].last > wk ? 4 : 0)) - (a[1].n + (a[1].last > wk ? 4 : 0)))
      .slice(0, 8).map(([h, s]) => ({ h, url: s.url, name: s.name || h.split('.').slice(-2, -1)[0] || h, fav: s.fav }));
    for (const [h, url, name, color] of DEFAULTS) { if (mine.length >= 8) break; if (!mine.some(m => m.h === h) && !hid.has(h)) mine.push({ h, url, name, color, lareon: true }); }
    return mine;
  }
  function paintTiles() {
    home.querySelector('.h3-tiles').innerHTML = topSites().map(s =>
      '<a class="h3-tile" href="#" data-u="' + esc(s.url) + '" data-h="' + esc(s.h) + '" title="' + esc(s.url) + '"><span class="h3-fi"' + (s.color ? ' style="--c:' + s.color + '"' : '') + '><b>' + esc((s.name[0] || '•').toUpperCase()) + '</b>' +
      (s.fav ? '<img src="' + esc(s.fav) + '" alt="" onerror="this.remove()">' : '') + '</span><span class="h3-nm">' + esc(s.name) + '</span><i title="Remove from top sites" aria-label="Remove">×</i></a>').join('');
  }
  home.querySelector('.h3-tiles').addEventListener('click', e => {
    const a = e.target.closest('.h3-tile'); if (!a) return; e.preventDefault();
    if (e.target.tagName === 'I') { const h = hidden(); h.push(a.dataset.h); save('hiddenSites', h); paintTiles(); return; }
    go(a.dataset.u);
  });
  function paintClock() {
    const d = new Date();
    home.querySelector('.h3-clock').innerHTML = '<b>' + esc(d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })) + '</b><span>' + esc(d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })) + '</span>';
    paintScene();
  }
  // customize
  const pop = home.querySelector('.h3-pop');
  home.querySelector('.h3-cust').onclick = e => { e.stopPropagation(); pop.hidden = !pop.hidden; };
  document.addEventListener('click', e => { if (!pop.hidden && !e.composedPath().includes(pop)) pop.hidden = true; });
  const sw = home.querySelector('.h3-sw');
  function paintSw() { const c = store('accent', 'ember'); sw.innerHTML = ACCENTS.map(a => '<button type="button" data-a="' + a[0] + '" title="' + a[2] + '" style="--c:' + a[1] + '"' + (a[0] === c ? ' aria-pressed="true"' : '') + '></button>').join(''); }
  sw.onclick = e => { const b = e.target.closest('button'); if (!b) return; save('accent', b.dataset.a); applyAccent(b.dataset.a); paintSw(); };
  const opt = (id, key) => { const c = home.querySelector(id); const on = () => home.classList.toggle(key + '-on', c.checked); c.checked = store(key, true); on(); c.onchange = () => { save(key, c.checked); on(); }; };
  opt('#h3scene', 'scene'); opt('#h3tiles', 'tiles'); opt('#h3clock', 'clock');
  home.querySelector('#h3reset').onclick = () => { save('hiddenSites', []); paintTiles(); };
  const bgs = home.querySelector('.h3-bgs'), file = home.querySelector('#h3file'), seg = home.querySelector('#h3time');
  function paintBgs() {
    const c = store('bg', 'ember'), ph = store('photo', '');
    bgs.innerHTML = '<div class="h3-sub">Ember</div>' + BGS.map(b => '<button type="button" data-b="' + b[0] + '" class="bg-' + b[0] + '"' + (b[0] === c ? ' aria-pressed="true"' : '') + (b[0] === 'photo' && ph ? ' style="background-image:url(\'' + esc(ph.replace(/['"\\)]/g, '')) + '\')"' : '') + '><span>' + b[1] + '</span></button>').join('') +
      (LW().length ? '<div class="h3-sub">Lareon</div>' + LW().map(w => '<button type="button" data-b="l:' + w.key + '" class="lw"' + ('l:' + w.key === c ? ' aria-pressed="true"' : '') + '><i></i><span>' + esc(w.name) + '</span></button>').join('') : '');
    bgs.querySelectorAll('button.lw').forEach(b => mountLareon(b.querySelector('i'), b.dataset.b.slice(2), phasePicked()));
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === store('time', 'auto')));
  }
  bgs.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.b === 'photo' && (!store('photo', '') || b.getAttribute('aria-pressed') === 'true')) { file.click(); return; }
    save('bg', b.dataset.b); paintBgs(); paintScene(true);
  };
  file.onchange = () => {
    const f = file.files && file.files[0]; file.value = ''; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { // shrink to 1920px wide JPEG so it fits in local storage
      const k = Math.min(1, 1920 / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      let data = c.toDataURL('image/jpeg', 0.82); if (data.length > 4e6) data = c.toDataURL('image/jpeg', 0.6);
      save('photo', data); if (store('photo', '') !== data) { alert('That picture is too big to keep. Try a smaller one.'); return; }
      save('bg', 'photo'); paintBgs(); paintScene(true);
    };
    img.onerror = () => URL.revokeObjectURL(url); img.src = url;
  };
  seg.onclick = e => { const b = e.target.closest('button'); if (!b) return; save('time', b.dataset.t); paintBgs(); paintScene(true); };
  paintBgs(); paintSw(); paintClock(); paintTiles();
  setInterval(paintClock, 20000);

  // tabs: a quiet spinner while a page loads; count visits for top sites
  setInterval(() => {
    track();
    document.querySelectorAll('#tabs .tab').forEach(b => {
      const t = (typeof tabs !== 'undefined' ? tabs : []).find(x => String(x.id) === b.dataset.id);
      let l = false; try { l = !!(t && t.mode === 'web' && t.wv && t.wv.isLoading && t.wv.isLoading()); } catch (_) {}
      b.classList.toggle('loading', l);
    });
  }, 400);
  if (typeof select === 'function') {
    const os = select;
    window.select = select = function () { const r = os.apply(this, arguments); try { const t = cur(); if (t && t.mode !== 'web' && t.mode !== 'search' && t.mode !== 'lib') { paintClock(); paintTiles(); setTimeout(() => input.focus(), 30); } } catch (_) {} return r; };
  }

  // ── Ember 2.0 release screen (first launch of 2.0 only)
  const ic = d => '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const FEATURES = [
    [ic('<path d="M2 16l5-7 3 4 2-3 6 6"/><circle cx="14" cy="5" r="2"/>'), 'A home with a view', 'The new Ember scene follows the time of day, with sparks drifting up. Your top sites sit right under the search.', 'New tab'],
    [ic('<rect x="2.5" y="3.5" width="15" height="13" rx="3"/><path d="M2.5 7.5h15"/>'), 'Rebuilt to match Lareon', 'Calmer colours, Geist type, glass, and pages in a rounded frame. Pick your own accent colour.', 'Customize'],
    [ic('<circle cx="8.5" cy="8.5" r="5"/><path d="M12.5 12.5 17 17"/>'), 'Answers above results', 'Every search gets an Aster answer at the top, with sources. Ask a follow-up and it opens into a full conversation.', 'Search'],
    [ic('<path d="M4 4h12v9H8l-4 3z"/>'), 'Ask about any page', 'Summarize what you’re reading, get the key points, or have a selection explained.', K + '+J'],
    [ic('<path d="M7 7.5a3 3 0 1 1 4 2.8c-.7.3-1 .8-1 1.5V13M10 16h.01"/>'), 'Start with ? to ask', 'Type ? before anything in the address bar and Aster answers it, with sources.', '? in the bar'],
    [ic('<path d="M10 2.5 3.5 5v5c0 4 2.8 6.6 6.5 7.5 3.7-.9 6.5-3.5 6.5-7.5V5z"/><path d="m7.2 10 2 2 3.6-4"/>'), 'Still private', 'Aster reads a page only when you ask. Private tabs never get overviews or count toward top sites.', 'Always']
  ];
  function showRelease(force) {
    if (!force && store('seen20', false)) return;
    save('seen20', true);
    const ov = document.createElement('div'); ov.id = 'e20'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'What’s new in Ember 2.0');
    ov.innerHTML = '<div class="e20-bg es">' + sceneHTML('dusk') + '</div><div class="e20-rays"></div>' +
      '<div class="e20-intro"><div class="e20-logo"><img src="assets/mark.svg" alt=""></div><div class="e20-big">ember<b>.</b> <span>2.0</span></div></div>' +
      '<div class="e20-main"><div class="e20-tag"><img src="assets/mark.svg" alt="">Ember <i>2.0</i></div>' +
      '<h1>The web, <span>warmer.</span></h1><p>The biggest Ember update yet. Here’s what’s new.</p>' +
      '<div class="e20-grid">' + FEATURES.map((f, i) => '<div class="e20-card" style="--d:' + (i * 60) + 'ms"><span class="e20-ic">' + f[0] + '</span><h3>' + f[1] + '</h3><p>' + f[2] + '</p><kbd>' + esc(f[3]) + '</kbd></div>').join('') + '</div>' +
      '<div class="e20-btns"><button class="e20-gho" data-x="look">Pick an accent</button><button class="e20-pri" data-x="go">Start browsing</button></div></div>';
    document.body.append(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
    const t1 = setTimeout(() => ov.classList.add('stage2'), still ? 0 : 2800);
    const key = e => { if (e.key === 'Escape' || (e.key === 'Enter' && ov.classList.contains('stage2'))) { e.preventDefault(); e.stopPropagation(); close(); } };
    const close = (then) => { clearTimeout(t1); document.removeEventListener('keydown', key, true); ov.classList.add('out'); setTimeout(() => { ov.remove(); if (then) then(); else input.focus(); }, 420); };
    document.addEventListener('keydown', key, true);
    ov.addEventListener('click', e => {
      if (!ov.classList.contains('stage2')) { clearTimeout(t1); ov.classList.add('stage2'); return; }
      const b = e.target.closest('[data-x]'); if (!b) return;
      close(b.dataset.x === 'look' ? () => { pop.hidden = false; } : null);
    });
  }
  window.EmberRelease = { show: () => showRelease(true) };

  // ── Settings, Lareon style: a full page with a section list, grouped cards, gradient switches
  const setOv = q$('#setpanel');
  const SICON = {
    'Appearance': '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 0 0 11z" fill="currentColor"/>',
    'When Ember starts': '<path d="M3 8h10M9 4l4 4-4 4"/>', 'Browsing': '<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c2 2 2 9 0 11M8 2.5c-2 2-2 9 0 11"/>',
    'Aster': '<path d="M8 2.5l1.4 3.6 3.6 1.4-3.6 1.4L8 12.5 6.6 8.9 3 7.5l3.6-1.4z"/>', 'Safety': '<path d="M8 2 3 4v4c0 3 2.2 5 5 6 2.8-1 5-3 5-6V4z"/>',
    'Downloads': '<path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10"/>', 'Lareon account': '<circle cx="8" cy="5.5" r="2.5"/><path d="M3 13.5c.8-2.6 2.7-4 5-4s4.2 1.4 5 4"/>',
    'Passwords': '<rect x="3" y="7" width="10" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>', 'Focus session': '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2"/>',
    'Snoozed tabs': '<path d="M8 4.5V8l2.5 1.5"/><circle cx="8" cy="8" r="5.5"/>', 'Bring your bookmarks': '<path d="M4.5 2.5h7v11L8 11l-3.5 2.5z"/>', 'About Ember': '<circle cx="8" cy="8" r="5.5"/><path d="M8 7.5v3.5M8 5h.01"/>'
  };
  const sicon = n => '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + (SICON[n] || SICON['About Ember']) + '</svg>';
  const sw2 = (on, id) => '<button class="sw2" role="switch" id="' + id + '" aria-checked="' + !!on + '"><i></i></button>';
  const row2 = (t, d, ctl) => '<div class="row1"><div>' + t + (d ? '<small>' + d + '</small>' : '') + '</div>' + ctl + '</div>';
  function lookGroup() {
    const bg = store('bg', 'ember'), acc = store('accent', 'ember'), tm = store('time', 'auto');
    const opts = BGS.map(b => '<option value="' + b[0] + '"' + (b[0] === bg ? ' selected' : '') + '>' + b[1] + '</option>').join('') +
      (LW().length ? '<optgroup label="Lareon">' + LW().map(w => '<option value="l:' + w.key + '"' + ('l:' + w.key === bg ? ' selected' : '') + '>' + esc(w.name) + '</option>').join('') + '</optgroup>' : '');
    return row2('Accent colour', 'Buttons, links and highlights', '<div class="s2-sw">' + ACCENTS.map(a => '<button data-acc="' + a[0] + '" title="' + a[2] + '" style="--c:' + a[1] + '"' + (a[0] === acc ? ' aria-pressed="true"' : '') + '></button>').join('') + '</div>') +
      row2('Home background', 'Ember scenes, Lareon wallpapers, or your own photo', '<div class="s2-pair"><select id="s2bg">' + opts + '</select><button class="btn1" id="s2photo">Photo…</button></div>') +
      row2('Light', 'Auto follows the time of day', '<div class="seg2" id="s2time">' + [['auto', 'Auto'], ['dawn', 'Dawn'], ['day', 'Day'], ['dusk', 'Dusk'], ['night', 'Night']].map(x => '<button data-t="' + x[0] + '" aria-checked="' + (x[0] === tm) + '">' + x[1] + '</button>').join('') + '</div>') +
      row2('Show background', '', sw2(store('scene', true), 's2scene')) + row2('Top sites', 'Your most visited sites, kept on this device', sw2(store('tiles', true), 's2tiles')) + row2('Clock', '', sw2(store('clock', true), 's2clock'));
  }
  function asterGroup() {
    let auto = 'on'; try { auto = localStorage.getItem('ax.auto') || 'on'; } catch (_) {}
    return row2('Answers on every search', 'Aster answers above your results. Each answer uses one of your daily Aster messages.', sw2(auto === 'on', 's2auto')) +
      row2('Ask about a page', 'Summarize, translate, compare tabs and more', '<kbd class="s2k">' + K + ' J</kbd>') +
      row2('Quick ask', 'Start anything in the address bar with ? and Aster answers it', '<kbd class="s2k">?</kbd>') +
      row2('Privacy', 'Aster reads a page only when you ask. Private tabs never get answers.', '');
  }
  let s2scroll = 0, s2built = 0, s2q = '';
  function buildSettings() {
    const card = setOv.querySelector(':scope > .card1'); if (!card) return;
    const page = document.createElement('div'); page.className = 's2' + (s2built++ ? ' again' : '');
    page.innerHTML = '<nav class="s2-nav"><div class="s2-brand"><img src="assets/mark.svg" alt=""><span>ember<b>.</b></span></div><label class="s2-find"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input type="search" placeholder="Search settings" aria-label="Search settings" spellcheck="false"></label><div class="s2-links"></div><div class="s2-ver"></div></nav>' +
      '<main class="s2-main"><div class="s2-wrap"><div class="s2-hd"><h1>Settings</h1></div><div class="s2-body"></div></div></main>';
    const body = page.querySelector('.s2-body'), hd = page.querySelector('.s2-hd');
    const done = card.querySelector('#setX'); if (done) { done.className = 'btn1 pri'; hd.append(done); }
    const groups = []; let g = null;
    const mkGroup = (title, html) => { const el = document.createElement('section'); el.className = 'sg2'; el.innerHTML = '<h3>' + esc(title) + '</h3><div class="card2"></div>'; if (html) el.lastChild.innerHTML = html; groups.push([title, el]); return el; };
    [...card.children].forEach(n => {
      if (n.tagName === 'H3') { g = mkGroup(n.textContent.trim()); return; }
      if (!g) return; // the old title row
      g.lastChild.append(n);
    });
    const look = mkGroup('Appearance', lookGroup()), ai = mkGroup('Aster', asterGroup());
    const order = ['Appearance', 'When Ember starts', 'Browsing', 'Aster', 'Safety', 'Downloads', 'Lareon account', 'Passwords', 'Focus session', 'Snoozed tabs', 'Bring your bookmarks', 'About Ember'];
    groups.sort((a, b) => (order.indexOf(a[0]) + 1 || 50) - (order.indexOf(b[0]) + 1 || 50));
    groups.forEach(([, el], i) => { el.id = 's2g' + i; el.style.setProperty('--i', i); body.append(el); });
    const links = page.querySelector('.s2-links');
    links.innerHTML = groups.map(([t], i) => '<button data-g="' + i + '">' + sicon(t) + '<span>' + esc(t) + '</span></button>').join('');
    const ab = groups.find(x => x[0] === 'About Ember'); if (ab) ab[1].lastChild.insertAdjacentHTML('beforeend', row2('What’s new in 2.0', 'See the 2.0 welcome screen again', '<button class="btn1" id="s2new">Show</button>'));
    const ver = (/Ember\/(\d[\d.]*)/i.exec(navigator.userAgent) || [])[1]; page.querySelector('.s2-ver').textContent = 'Ember ' + (ver || '2.0');
    card.replaceWith(page);
    const main = page.querySelector('.s2-main');
    main.scrollTop = s2scroll;
    const spy = () => { s2scroll = main.scrollTop; let on = 0; groups.forEach(([, el], i) => { if (el.offsetTop - main.scrollTop < 140) on = i; }); if (main.scrollTop + main.clientHeight >= main.scrollHeight - 4) on = groups.length - 1; links.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === on)); };
    main.addEventListener('scroll', spy, { passive: true }); spy();
    links.onclick = e => { const b = e.target.closest('button'); if (!b) return; const el = groups[+b.dataset.g][1]; main.scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' }); el.querySelector('.card2').animate([{ boxShadow: '0 0 0 2px var(--accent)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1100, delay: 250, easing: 'ease-out' }); };
    // appearance + aster controls
    page.querySelector('.s2-sw').onclick = e => { const b = e.target.closest('button'); if (!b) return; save('accent', b.dataset.acc); applyAccent(b.dataset.acc); paintSw(); page.querySelectorAll('.s2-sw button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    page.querySelector('#s2bg').onchange = e => { const v = e.target.value; if (v === 'photo' && !store('photo', '')) { file.click(); return; } save('bg', v); paintBgs(); paintScene(true); };
    page.querySelector('#s2photo').onclick = () => file.click();
    page.querySelector('#s2time').onclick = e => { const b = e.target.closest('button'); if (!b) return; save('time', b.dataset.t); paintBgs(); paintScene(true); page.querySelectorAll('#s2time button').forEach(x => x.setAttribute('aria-checked', x === b)); };
    const flip = (id, fn) => { const b = page.querySelector('#' + id); b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); fn(v); }; };
    [['s2scene', 'scene', '#h3scene'], ['s2tiles', 'tiles', '#h3tiles'], ['s2clock', 'clock', '#h3clock']].forEach(([id, key, cb]) => flip(id, v => { save(key, v); const c = home.querySelector(cb); c.checked = v; home.classList.toggle(key + '-on', v); }));
    flip('s2auto', v => { try { localStorage.setItem('ax.auto', v ? 'on' : 'off'); } catch (_) {} });
    const nw = page.querySelector('#s2new'); if (nw) nw.onclick = () => { setOv.classList.remove('show'); showRelease(true); };
    // search: keep only the settings that match, and their sections
    const fi = page.querySelector('.s2-find input');
    const filter = () => {
      const q = s2q.trim().toLowerCase(); let any = false;
      groups.forEach(([title, el], i) => {
        const tHit = !q || title.toLowerCase().includes(q); let hit = tHit;
        el.querySelectorAll('.card2 > *').forEach(r => { const ok = tHit || r.textContent.toLowerCase().includes(q); r.style.display = ok ? '' : 'none'; if (ok) hit = true; });
        el.style.display = hit ? '' : 'none'; links.children[i].style.display = hit ? '' : 'none'; if (hit) any = true;
      });
      let none = body.querySelector('.s2-none'); if (!none) { none = document.createElement('p'); none.className = 's2-none'; body.append(none); }
      none.textContent = any ? '' : 'No settings match “' + s2q.trim() + '”.'; none.style.display = any ? 'none' : '';
    };
    fi.value = s2q; fi.oninput = () => { s2q = fi.value; main.scrollTop = 0; filter(); };
    fi.onkeydown = e => { if (e.key === 'Escape' && fi.value) { e.stopPropagation(); fi.value = ''; s2q = ''; filter(); } };
    if (s2q) filter();
    if (!s2built || s2built === 1) setTimeout(() => { if (document.activeElement === document.body || !document.activeElement) fi.focus(); }, 80);
  }
  // open Settings at one section (used by "Passwords" in the menu and ember://passwords)
  window.emberSettingsJump = name => {
    const b = [...document.querySelectorAll('.s2-links button')].find(x => x.textContent.trim() === name);
    if (b) b.click();
  };
  if (setOv) new MutationObserver(() => { if (setOv.querySelector(':scope > .card1')) buildSettings(); }).observe(setOv, { childList: true });
  if (setOv) new MutationObserver(() => { const on = setOv.classList.contains('show'); if (on === setOv.classList.contains('s2-on')) return; if (on) setOv.classList.add('s2-on'); else { setOv.classList.remove('s2-on'); s2scroll = 0; s2built = 0; s2q = ''; } }).observe(setOv, { attributes: true, attributeFilter: ['class'] });
  setTimeout(() => showRelease(false), 350);
})();
