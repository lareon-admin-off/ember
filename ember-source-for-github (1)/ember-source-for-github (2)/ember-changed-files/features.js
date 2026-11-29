/* Ember 1.0 features. Loaded after the main browser script, so everything here builds on top of it. */
(function () {
  'use strict';
  const E = window.ember || {};
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch (_) { return ''; } };
  const isWebTab = t => !!(t && t.mode === 'web' && t.wv && /^https?:/i.test(t.url || ''));
  const X = s => esc(String(s));

  /* ---------- preferences ---------- */
  const P = Object.assign({ calm: false, clean: true, bar: true, startup: 'resume' }, lsGet('ember.prefs', {}));
  const savePrefs = () => { lsSet('ember.prefs', P); pushMain(); };
  let focus = lsGet('ember.focus', { until: 0, sites: ['youtube.com', 'facebook.com', 'instagram.com', 'x.com', 'tiktok.com', 'reddit.com'] });
  const pushMain = () => { try { E.prefsSet && E.prefsSet({ cleanLinks: P.clean, calm: P.calm, focusUntil: focus.until, focusSites: focus.sites }); } catch (_) {} };
  pushMain();

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
.tab.pinned{border-left-color:var(--accent2)}
.tab.pinned>i{display:none}
.tab .pin-ic,.tab .tmp-ic{font-size:11px;font-style:normal;opacity:.85}
#morebtn{font-size:18px;line-height:1}
#focuspill,#calmpill{display:none;align-items:center;gap:6px;padding:0 12px;border-radius:999px;border:1px solid var(--border);font-size:12px;font-weight:600;white-space:nowrap;-webkit-app-region:no-drag;cursor:pointer;background:none;color:var(--text)}
#focuspill.on{display:flex;border-color:var(--accent);color:var(--accent)}
#calmpill.on{display:flex;height:30px;color:#9fdcff;border-color:#35506a;background:linear-gradient(180deg,rgba(143,211,255,.14),rgba(143,211,255,.05))}#top #calmpill,#top #focuspill{width:auto;color:inherit}#top #calmpill.on{color:#9fdcff}#calmpill svg{flex:none}#calmpill:hover{border-color:#5a86a8}
#bmbar{display:none;gap:4px;padding:5px 10px;background:var(--surface);border-bottom:1px solid var(--border);overflow:hidden;white-space:nowrap}
#bmbar.show{display:flex}
#bmbar button{flex:none;max-width:170px;overflow:hidden;text-overflow:ellipsis;padding:4px 10px;border-radius:8px;font-size:12.5px;color:var(--text);background:none;border:0;cursor:pointer}
#bmbar button:hover{background:var(--surface2)}
#calc{position:fixed;z-index:60;display:none;padding:9px 14px;border-radius:12px;background:var(--surface2);border:1px solid var(--border);box-shadow:0 14px 40px rgba(0,0,0,.45);font-size:14px;color:var(--text)}
#calc b{color:var(--accent);font-size:16px}#calc small{display:block;color:var(--muted);font-size:11.5px;margin-top:2px}
.menu1{position:fixed;z-index:80;min-width:210px;padding:6px;border-radius:14px;background:var(--surface2);border:1px solid var(--border);box-shadow:0 18px 50px rgba(0,0,0,.55);display:none}
.menu1.show{display:block}
.menu1 button{display:flex;width:100%;justify-content:space-between;gap:16px;text-align:left;padding:8px 12px;border:0;border-radius:9px;background:none;color:var(--text);font-size:13.5px;cursor:pointer}
.menu1 button:hover{background:var(--surface)}
.menu1 hr{border:0;border-top:1px solid var(--border);margin:5px 4px}
.menu1 small{color:var(--muted)}
.ovl{position:fixed;inset:0;z-index:75;display:none;align-items:center;justify-content:center;background:rgba(10,8,16,.6);-webkit-app-region:no-drag}
.ovl.show{display:flex}
.card1{width:min(560px,92vw);max-height:86vh;overflow:auto;padding:22px 24px;border-radius:20px;background:var(--surface);border:1px solid var(--border);box-shadow:0 30px 90px rgba(0,0,0,.6);color:var(--text)}
.card1 h2{margin:0 0 4px;font-size:20px}.card1 h3{margin:20px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.card1 p{margin:4px 0;color:var(--muted);font-size:13.5px;line-height:1.5}
.row1{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid var(--border);font-size:14px}
.row1:last-child{border-bottom:0}.row1 small{display:block;color:var(--muted);font-size:12px;margin-top:2px;max-width:340px;overflow:hidden;text-overflow:ellipsis}
.btn1{padding:7px 14px;border-radius:10px;border:1px solid var(--border);background:var(--surface2);color:var(--text);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.btn1:hover{border-color:var(--accent)}.btn1.pri{background:var(--accent);border-color:var(--accent);color:#1a1008}
.btn1.danger{color:#ff8a9a}
.sw{position:relative;width:40px;height:23px;flex:none;border-radius:99px;background:var(--border);border:0;cursor:pointer;padding:0}
.sw::after{content:"";position:absolute;top:3px;left:3px;width:17px;height:17px;border-radius:50%;background:#fff;transition:transform .15s}
.sw.on{background:var(--accent)}.sw.on::after{transform:translateX(17px)}
.card1 textarea,.card1 select,.card1 input[type=text],.card1 input[type=password],.card1 input[type=email],.card1 input:not([type]){width:100%;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font:13px inherit;outline:none}
.sp-more{margin-top:14px;text-align:left;padding:12px 14px;border-radius:14px;background:var(--surface2);border:1px solid var(--border);font-size:13px}
.sp-more h4{margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted)}
.sp-more li{margin:3px 0;color:var(--text)}.sp-more ul{margin:0;padding-left:18px}
.sp-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
`;
  document.head.appendChild(css);

  /* ---------- pinned tabs ---------- */
  let pinned = lsGet('ember.pinned', []);
  const sortPins = () => { const a = tabs.filter(t => t.pinned), b = tabs.filter(t => !t.pinned); const m = a.concat(b); if (m.some((t, i) => t !== tabs[i])) { tabs.length = 0; m.forEach(t => tabs.push(t)); } };
  const savePins = () => { pinned = tabs.filter(t => t.pinned && !t.priv && /^https?:/i.test(t.url || '')).map(t => t.url); lsSet('ember.pinned', pinned); };
  function togglePin(t) { if (t.priv) return toast('Private tabs can’t be pinned'); t.pinned = !t.pinned; savePins(); render(); toast(t.pinned ? 'Pinned' : 'Unpinned'); }

  /* ---------- tab snooze + temporary tabs ---------- */
  const snoozed = () => lsGet('ember.snoozed', []);
  function snooze(t, ms) {
    if (!isWebTab(t) || t.priv) return toast('Only normal web pages can be snoozed');
    const l = snoozed(); l.push({ u: t.url, t: t.title, wake: Date.now() + ms }); lsSet('ember.snoozed', l);
    toast('Snoozed. It will come back ' + whenTxt(Date.now() + ms)); closeTab(t.id);
  }
  const whenTxt = ts => { const d = new Date(ts), n = new Date(); return (d.toDateString() === n.toDateString() ? 'today at ' : 'on ' + d.toLocaleDateString([], { weekday: 'short' }) + ' at ') + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  function wakeDue() {
    const l = snoozed(), now = Date.now(), due = l.filter(x => x.wake <= now);
    if (due.length) { lsSet('ember.snoozed', l.filter(x => x.wake > now)); const keep = active; due.forEach(x => newTab(x.u)); toast(due.length === 1 ? 'A snoozed tab is back: ' + (due[0].t || due[0].u) : due.length + ' snoozed tabs are back'); }
  }
  function tmpTick() { const now = Date.now(); tabs.slice().forEach(t => { if (t.temp && t.temp <= now) { toast('Closed a temporary tab'); closeTab(t.id); } }); }
  setInterval(() => { wakeDue(); tmpTick(); }, 15000); setTimeout(wakeDue, 2500);

  /* ---------- render hook (pins, temp marks, bookmarks bar) ---------- */
  const _render = render;
  render = function () {
    sortPins(); _render();
    document.querySelectorAll('#tabs .tab').forEach(el => {
      const t = tabs.find(x => String(x.id) === el.dataset.id); if (!t) return;
      el.classList.toggle('pinned', !!t.pinned);
      if (t.pinned) { const i = document.createElement('i'); i.className = 'pin-ic'; i.textContent = '📌'; el.insertBefore(i, el.firstChild); }
      if (t.temp) { const i = document.createElement('i'); i.className = 'tmp-ic'; i.textContent = '⏳'; i.title = 'Temporary: closes ' + whenTxt(t.temp); el.appendChild(i); }
    });
    drawBar();
  };

  /* ---------- small menu helper ---------- */
  function menu(id) { let m = document.getElementById(id); if (!m) { m = document.createElement('div'); m.id = id; m.className = 'menu1'; document.body.appendChild(m); } return m; }
  function showMenu(m, items, x, y) {
    m.innerHTML = ''; items.forEach(it => {
      if (it === '-') return m.appendChild(document.createElement('hr'));
      const b = document.createElement('button'); b.innerHTML = '<span>' + X(it[0]) + '</span>' + (it[2] ? '<small>' + X(it[2]) + '</small>' : '');
      b.onclick = () => { m.classList.remove('show'); it[1](); }; m.appendChild(b);
    });
    m.classList.add('show'); const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px';
  }
  document.addEventListener('mousedown', e => { document.querySelectorAll('.menu1.show').forEach(m => { if (!m.contains(e.target) && e.target.id !== 'morebtn') m.classList.remove('show'); }); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.menu1.show').forEach(m => m.classList.remove('show')); });

  const hrs = h => h * 3600e3;
  const tomorrow9 = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d - Date.now(); };
  const tonight6 = () => { const d = new Date(); d.setHours(18, 0, 0, 0); if (d <= Date.now() + 36e5) d.setDate(d.getDate() + 1); return d - Date.now(); };
  document.addEventListener('contextmenu', e => {
    const el = e.target.closest && e.target.closest('#tabs .tab'); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    const t = tabs.find(x => String(x.id) === el.dataset.id); if (!t) return;
    const web = isWebTab(t), m = menu('tabmenu');
    showMenu(m, [
      [t.pinned ? 'Unpin tab' : 'Pin tab', () => togglePin(t)],
      ['Snooze for 1 hour', () => snooze(t, hrs(1))], ['Snooze until this evening', () => snooze(t, tonight6())], ['Snooze until tomorrow morning', () => snooze(t, tomorrow9())],
      '-',
      [t.temp ? 'Keep this tab' : 'Make temporary (30 min)', () => { t.temp = t.temp ? 0 : Date.now() + 30 * 60e3; render(); toast(t.temp ? 'This tab will close itself in 30 minutes' : 'This tab will stay'); }],
      ...(t.temp ? [['Make temporary (2 hours)', () => { t.temp = Date.now() + hrs(2); render(); }]] : []),
      '-',
      ...(web ? [['Reader view', () => { select(t.id); readerView(t); }], ['Duplicate tab', () => newTab(t.url)]] : []),
      ...(web && !t.priv && acct.signedIn ? ['-', ['Send to another device…', () => clSendMenu(t, e.clientX, e.clientY)], ['Save to reading list', () => clRead(t)], ['Email this page to me', () => clMailPage(t)], ['Add a note about this site…', () => clNoteFor(t)], ['Save open tabs as a collection…', () => openCloud('collections')]] : []),
      ['Close tab', () => closeTab(t.id)]
    ], e.clientX, e.clientY);
  }, true);

  /* ---------- reader view ---------- */
  async function readerView(t) {
    if (!isWebTab(t)) return toast('Open a web page first');
    const js = `(function(){try{
      var cands=[].slice.call(document.querySelectorAll('article,main,[role=main],#content,.content,.post,body')),best=null,bs=0;
      cands.forEach(function(c){var n=c.querySelectorAll('p').length,l=(c.innerText||'').length;var s=n*80+Math.min(l,20000)/10; if(c===document.body)s*=.7; if(s>bs){bs=s;best=c;}});
      if(!best)return false;var out=[],words=0;
      best.querySelectorAll('h1,h2,h3,p,li,blockquote,pre,img').forEach(function(n){
        if(n.closest('nav,header,footer,aside,form,[aria-hidden=true]'))return;
        if(n.tagName==='IMG'){if(n.naturalWidth>300&&n.src)out.push(['img',n.src,n.alt||'']);return;}
        var tx=(n.innerText||'').replace(/\\s+/g,' ').trim();if(!tx)return;
        if(n.tagName==='LI'&&tx.length<25)return;
        words+=tx.split(' ').length;out.push([n.tagName.toLowerCase(),tx]);});
      if(words<120)return false;
      var title=document.title;
      document.querySelectorAll('link[rel=stylesheet],style,script,noscript').forEach(function(n){n.remove();});
      document.head.innerHTML='<meta charset="utf-8"><title>'+title.replace(/</g,'')+'</title>';
      var st=document.createElement('style');st.textContent='html{background:#16141f}body{max-width:700px;margin:0 auto;padding:44px 24px 90px;font:19px/1.75 Georgia,serif;color:#e2e0ee}h1,h2,h3{font-family:system-ui,sans-serif;line-height:1.25;color:#fff}h1{font-size:34px}h2{font-size:25px;margin-top:1.6em}h3{font-size:20px}img{max-width:100%;border-radius:12px;margin:18px 0}blockquote{margin:1em 0;padding-left:18px;border-left:3px solid #ff7c1f;color:#b9b6cc}pre{overflow:auto;background:#1e1c2a;padding:14px;border-radius:10px;font-size:14px}li{margin:.3em 0}.rv{color:#7a7890;font:13px system-ui;margin-bottom:26px}';document.head.appendChild(st);
      document.body.removeAttribute('class');document.body.removeAttribute('style');document.body.innerHTML='';
      var rv=document.createElement('div');rv.className='rv';rv.textContent='Reader view \\u00b7 reload the page to go back';document.body.appendChild(rv);
      var inList=null;
      out.forEach(function(o){var el;
        if(o[0]==='img'){el=document.createElement('img');el.src=o[1];el.alt=o[2];}
        else if(o[0]==='li'){el=document.createElement('p');el.textContent='\\u2022 '+o[1];}
        else{el=document.createElement(o[0]);el.textContent=o[1];}
        document.body.appendChild(el);});
      return true;}catch(e){return false;}})()`;
    try { const ok = await t.wv.executeJavaScript(js); toast(ok ? 'Reader view. Reload the page to go back.' : 'This page doesn’t look like an article'); } catch (_) { toast('Reader view isn’t available on this page'); }
  }

  /* ---------- calm mode ---------- */
  const CALM_JS = `(function(){try{if(window.__emberCalm)return;window.__emberCalm=1;
    var stop=function(v){try{if(!(navigator.userActivation&&navigator.userActivation.isActive)){v.autoplay=false;v.pause();}}catch(e){}};
    document.addEventListener('play',function(e){if(e.target&&e.target.pause)stop(e.target);},true);
    document.querySelectorAll('video[autoplay],audio[autoplay]').forEach(stop);}catch(e){}})()`;
  function calmApply(w) { if (!P.calm) return; try { w.executeJavaScript(CALM_JS); } catch (_) {} }
  const CALM_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M6.6 10.6c1.8-1.7 3.6-1.7 5.4 0s3.6 1.7 5.4 0"/><path d="M6.6 14.6c1.8-1.7 3.6-1.7 5.4 0s3.6 1.7 5.4 0" opacity=".55"/></svg>';
  const pill = document.createElement('button'); pill.id = 'calmpill'; pill.innerHTML = CALM_SVG + '<span>Calm</span>'; pill.title = 'Calm mode is on. Click to turn it off.';
  pill.onclick = () => setCalm(false);
  function setCalm(v) { P.calm = !!v; savePrefs(); pill.classList.toggle('on', P.calm); toast(P.calm ? 'Calm mode on' : 'Calm mode off'); if (P.calm) tabs.forEach(t => t.wv && calmApply(t.wv)); drawSettings(); }

  /* ---------- per-site zoom + hooks on new pages ---------- */
  const zooms = lsGet('ember.zoom', {});
  const _mk = mkWv;
  mkWv = function (t) {
    _mk(t); const w = t.wv; if (!w) return;
    const apply = () => { try { const h = hostOf(w.getURL()); const z = zooms[h] || 1; if (z !== (t.zoom || 1) || z !== 1) { t.zoom = z; w.setZoomFactor(z); } } catch (_) {} };
    w.addEventListener('dom-ready', () => { apply(); calmApply(w); });
    w.addEventListener('did-navigate', () => { apply(); });
    w.addEventListener('did-finish-load', () => calmApply(w));
  };
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || !['=', '+', '-', '0'].includes(e.key)) return;
    const t = cur(); if (!isWebTab(t)) return; const h = hostOf(t.url); if (!h) return;
    if (!t.zoom || t.zoom === 1) delete zooms[h]; else zooms[h] = t.zoom;
    lsSet('ember.zoom', zooms); toast('Zoom ' + Math.round((t.zoom || 1) * 100) + '% for ' + h);
  });

  /* ---------- address bar calculator + unit converter ---------- */
  const UN = {
    len: { mm: .001, millimeter: .001, millimeters: .001, cm: .01, centimeter: .01, centimeters: .01, m: 1, meter: 1, meters: 1, km: 1000, kilometer: 1000, kilometers: 1000, in: .0254, inch: .0254, inches: .0254, ft: .3048, foot: .3048, feet: .3048, yd: .9144, yard: .9144, yards: .9144, mi: 1609.344, mile: 1609.344, miles: 1609.344 },
    mass: { g: 1, gram: 1, grams: 1, kg: 1000, kilogram: 1000, kilograms: 1000, oz: 28.3495, ounce: 28.3495, ounces: 28.3495, lb: 453.592, lbs: 453.592, pound: 453.592, pounds: 453.592 },
    vol: { ml: 1, l: 1000, liter: 1000, liters: 1000, litre: 1000, litres: 1000, tsp: 4.92892, tbsp: 14.7868, cup: 236.588, cups: 236.588, pt: 473.176, pint: 473.176, pints: 473.176, qt: 946.353, quart: 946.353, quarts: 946.353, gal: 3785.41, gallon: 3785.41, gallons: 3785.41 },
    spd: { mph: .44704, kph: .277778, kmh: .277778, 'm/s': 1, knots: .514444 },
    tmp: { c: 1, f: 1, k: 1, celsius: 1, fahrenheit: 1, kelvin: 1 }
  };
  function fmt(n) { if (!isFinite(n)) return null; const a = Math.abs(n); return a !== 0 && (a >= 1e12 || a < 1e-6) ? n.toExponential(4) : String(+n.toPrecision(8)).replace(/(\.\d*?[1-9])0+$/, '$1'); }
  function arith(src) {
    const s = src.replace(/×|x(?=\s*[\d(])/g, '*').replace(/÷/g, '/').replace(/,/g, ''); if (!/^[\d\s+\-*/().^%]+$/.test(s) || !/[+\-*/^]/.test(s.replace(/^\s*-/, ''))) return null;
    const tok = s.match(/\d+\.?\d*|\.\d+|[-+*/^()%]/g); if (!tok) return null; let i = 0;
    const num = () => { let t = tok[i++]; if (t === undefined) throw 0; if (t === '-') return -pw(); if (t === '+') return pw(); if (t === '(') { const v = ex(); if (tok[i++] !== ')') throw 0; return pct(v); } const v = parseFloat(t); if (isNaN(v)) throw 0; return pct(v); };
    const pct = v => { while (tok[i] === '%') { i++; v /= 100; } return v; };
    const pw = () => { const b = num(); if (tok[i] === '^') { i++; return Math.pow(b, pw()); } return b; };
    const tm = () => { let v = pw(); while (tok[i] === '*' || tok[i] === '/') { const o = tok[i++], r = pw(); v = o === '*' ? v * r : v / r; } return v; };
    const ex = () => { let v = tm(); while (tok[i] === '+' || tok[i] === '-') { const o = tok[i++], r = tm(); v = o === '+' ? v + r : v - r; } return v; };
    try { const v = ex(); return i === tok.length ? v : null; } catch (_) { return null; }
  }
  function calc(q) {
    q = q.trim().toLowerCase(); if (!q || q.length > 80 || /^[a-z]+:\/\//.test(q)) return null;
    let m = q.match(/^([\d.,]+)\s*%\s*of\s*([\d.,]+)$/);
    if (m) { const v = parseFloat(m[1].replace(/,/g, '')) / 100 * parseFloat(m[2].replace(/,/g, '')); const f = fmt(v); return f && { r: f, d: q }; }
    m = q.match(/^(-?[\d.,]+)\s*°?\s*([a-z/]+)\s+(?:to|in|into|as)\s+°?\s*([a-z/]+)$/);
    if (m) {
      const v = parseFloat(m[1].replace(/,/g, '')), a = m[2], b = m[3]; if (isNaN(v)) return null;
      if (UN.tmp[a] && UN.tmp[b]) { const k = { c: 'c', celsius: 'c', f: 'f', fahrenheit: 'f', k: 'k', kelvin: 'k' }; const A = k[a], B = k[b]; const c = A === 'c' ? v : A === 'f' ? (v - 32) * 5 / 9 : v - 273.15; const out = B === 'c' ? c : B === 'f' ? c * 9 / 5 + 32 : c + 273.15; return { r: fmt(out) + ' °' + B.toUpperCase(), d: q }; }
      for (const g of ['len', 'mass', 'vol', 'spd']) if (UN[g][a] && UN[g][b]) return { r: fmt(v * UN[g][a] / UN[g][b]) + ' ' + b, d: q };
      return null;
    }
    if (/^\d+(-\d+)+$/.test(q)) return null;
    const v = arith(q); if (v == null) return null; const f = fmt(v); return f && { r: f, d: q };
  }
  const calcBox = document.createElement('div'); calcBox.id = 'calc'; document.body.appendChild(calcBox);
  const barEl = $('#bar');
  barEl.addEventListener('input', () => {
    const c = calc(barEl.value); if (!c) { calcBox.style.display = 'none'; return; }
    const r = barEl.getBoundingClientRect(); calcBox.style.left = r.left + 'px'; calcBox.style.top = (r.bottom + 6) + 'px';
    calcBox.innerHTML = '= <b>' + X(c.r) + '</b><small>Press Enter to copy</small>'; calcBox.style.display = 'block';
  });
  barEl.addEventListener('blur', () => { calcBox.style.display = 'none'; });
  // ember:// pages, and plain words that open them (only words nobody would search for on their own)
  const EMBER_PAGES = {
    settings: { word: true, go: () => openSettings() },
    passwords: { word: false, go: () => jumpSettings('Passwords') },
    history: { word: false, go: () => openLib('history') },
    downloads: { word: false, go: () => openLib('downloads') },
    bookmarks: { word: false, go: () => openLib('bookmarks') },
    reading: { word: false, go: () => openCloud('reading') },
    account: { word: false, go: () => window.emberAccountClick && window.emberAccountClick() }
  };
  const _go = go;
  go = function (v) {
    const c = calc(String(v));
    if (c) { calcBox.style.display = 'none'; try { navigator.clipboard.writeText(c.r.replace(/[^\d.\-e+]/g, '') || c.r); } catch (_) {} toast(c.d + ' = ' + c.r + ' (copied)'); return; }
    { const k = String(v).trim().toLowerCase().replace(/^ember:\/\//, '').replace(/\/$/, ''); const J = EMBER_PAGES[k];
      if (J && (/^ember:\/\//i.test(String(v).trim()) || J.word)) { barEl.value = ''; J.go(); return; } }
    return _go(v);
  };

  /* ---------- bookmarks bar + import ---------- */
  const bms = () => lsGet('ember.bookmarks', []);
  const bar = document.createElement('div'); bar.id = 'bmbar'; $('#top').insertAdjacentElement('afterend', bar);
  let barKey = '';
  function drawBar() {
    const l = bms(), key = P.bar + '|' + JSON.stringify(l.map(b => b.u + b.t)); if (key === barKey) return; barKey = key;
    bar.classList.toggle('show', !!(P.bar && l.length)); bar.innerHTML = '';
    l.slice(0, 30).forEach(b => {
      const x = document.createElement('button'); x.textContent = (b.t || b.u).slice(0, 40); x.title = b.u;
      x.onclick = e => { if (e.ctrlKey || e.metaKey) newTab(b.u); else openUrl(b.u); };
      x.onauxclick = e => { if (e.button === 1) newTab(b.u); };
      x.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); showMenu(menu('bmmenu'), [['Open in new tab', () => newTab(b.u)], ['Remove bookmark', () => { lsSet('ember.bookmarks', bms().filter(y => y.u !== b.u)); barKey = ''; drawBar(); }]], e.clientX, e.clientY); };
      bar.appendChild(x);
    });
  }
  function addBookmarks(items) {
    const l = bms(), have = new Set(l.map(b => b.u)); let n = 0;
    items.forEach(b => { if (b.u && !have.has(b.u)) { have.add(b.u); l.push({ u: b.u, t: b.t || b.u, ts: Date.now() }); n++; } });
    lsSet('ember.bookmarks', l); barKey = ''; drawBar(); return n;
  }
  function importFile() {
    const f = document.createElement('input'); f.type = 'file'; f.accept = '.html,.htm';
    f.onchange = async () => { const file = f.files[0]; if (!file) return; const txt = await file.text(); const d = new DOMParser().parseFromString(txt, 'text/html'); const items = [...d.querySelectorAll('a[href]')].filter(a => /^https?:/i.test(a.getAttribute('href'))).map(a => ({ u: a.getAttribute('href'), t: a.textContent.trim() })); toast('Imported ' + addBookmarks(items) + ' bookmarks'); drawSettings(); };
    f.click();
  }
  async function importBrowsers() {
    if (!E.importBrowser) return toast('Not available here');
    const r = await E.importBrowser();
    if (!r || !r.found.length) return toast('No Chrome, Edge or Brave bookmarks found. Try importing a bookmarks file instead.');
    toast('Imported ' + addBookmarks(r.items) + ' bookmarks from ' + r.found.join(', ')); drawSettings();
  }

  /* ---------- focus timer ---------- */
  const fp = document.createElement('button'); fp.id = 'focuspill'; fp.title = 'Focus session. Click for details.'; fp.onclick = () => openSettings();
  function focusTick() {
    const left = focus.until - Date.now();
    if (left > 0) { const m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000); fp.textContent = '🎯 ' + m + ':' + String(s).padStart(2, '0'); fp.classList.add('on'); }
    else if (focus.until) { focus.until = 0; lsSet('ember.focus', focus); pushMain(); fp.classList.remove('on'); toast('Focus session finished. Nice work.'); drawSettings(); }
    else fp.classList.remove('on');
  }
  setInterval(focusTick, 1000);
  function startFocus(min) {
    const sites = ($('#fsites') ? $('#fsites').value : focus.sites.join(', ')).split(/[\s,]+/).map(s => hostOf('https://' + s.replace(/^https?:\/\//, ''))).filter(Boolean);
    if (!sites.length) return toast('Add at least one site to block');
    focus = { until: Date.now() + min * 60000, sites }; lsSet('ember.focus', focus); pushMain(); focusTick(); toast('Focus session started for ' + min + ' minutes'); drawSettings();
  }
  function endFocus() { focus.until = 0; lsSet('ember.focus', focus); pushMain(); focusTick(); toast('Focus session ended'); drawSettings(); }
  if (E.onFocusBlocked) E.onFocusBlocked(b => {
  if (b.main) {
    try {
      const t = tabs.find(x => { try { return x.wv && x.wv.getWebContentsId() === b.wc; } catch (_) { return false; } });
      if (t && typeof showWebError === 'function') { t.error = { code: -20, desc: 'net::ERR_BLOCKED_BY_CLIENT', url: b.url || ('https://' + b.host) }; t.loading = false; showWebError(t); render(); return; }
    } catch (_) {}
  }
  toast(b.host + ' is blocked until ' + new Date(b.until).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
});
  errorMessages['-20'] = ['This site is paused.', 'Focus mode is blocking it right now. You can end the session in Settings.', 'Blocked by focus session'];
  window.emberFocus = { info: () => ({ until: focus.until, sites: focus.sites.slice() }) };
  focusTick();

  /* ---------- more menu + pills ---------- */
  const more = document.createElement('button'); more.id = 'morebtn'; more.title = 'More'; more.textContent = '⋯'; more.setAttribute('aria-label', 'More');
  const mailBtn = $('#mailbtn'); mailBtn.insertAdjacentElement('beforebegin', more); more.insertAdjacentElement('beforebegin', pill); more.insertAdjacentElement('beforebegin', fp);
  const gear = document.createElement('button'); gear.id = 'setbtn'; gear.title = 'Settings'; gear.setAttribute('aria-label', 'Settings');
  gear.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  gear.onclick = () => openSettings();
  more.insertAdjacentElement('afterend', gear);
  // Settings in the sidebar too, right under Library
  { const lb = $('#libbtn'); if (lb) { lb.insertAdjacentHTML('afterend', '<button id="sidesetbtn">Settings</button>'); $('#sidesetbtn').onclick = () => openSettings(); } }
  pill.classList.toggle('on', P.calm);
  more.onclick = () => {
    const r = more.getBoundingClientRect(), t = cur();
    const mod = /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl+';
    showMenu(menu('moremenu'), [
      ['New tab', () => newTab(), mod + 'T'],
      ['New private tab', () => newTab('', true)],
      '-',
      ['Bookmarks', () => openLib('bookmarks')],
      ['Search history', () => openLib('history')],
      ['Downloads', () => openLib('downloads')],
      ['Reading list and collections', () => openCloud('reading'), mod + 'Shift+L'],
      ['Passwords', () => jumpSettings('Passwords')],
      '-',
      ['Settings', openSettings, mod + ','],
      ['Lareon account', () => window.emberAccountClick && window.emberAccountClick()],
      ['Clear browsing data', () => openLib('privacy')],
      ['Check for updates', () => checkUpdates()],
      ['Reader view', () => readerView(t)],
      [P.calm ? 'Turn calm mode off' : 'Turn calm mode on', () => setCalm(!P.calm)],
      [focus.until > Date.now() ? 'Focus session…' : 'Start a focus session…', openSettings],
      [P.bar ? 'Hide bookmarks bar' : 'Show bookmarks bar', () => { P.bar = !P.bar; savePrefs(); drawBar(); drawSettings(); }],
      '-',
      ['Pin this tab', () => t && togglePin(t)],
      ['Snooze this tab for 1 hour', () => t && snooze(t, hrs(1))],
      '-',
      ['Help', () => newTab('https://lareon.org/help.html')]
    ], r.left - 150, r.bottom + 6);
  };

  /* ---------- settings window ---------- */
  const ov = document.createElement('div'); ov.className = 'ovl'; ov.id = 'setpanel'; document.body.appendChild(ov);
  ov.addEventListener('mousedown', e => { if (e.target === ov) ov.classList.remove('show'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('show')) ov.classList.remove('show'); if ((e.ctrlKey || e.metaKey) && e.key === ',') { e.preventDefault(); openSettings(); } });
  /* ---------- Lareon account + sync ---------- */
  let acct = { signedIn: false, email: '', stage: 'form', msg: '', contact: '', user: '', last: lsGet('ember.sync.at', 0) };
  const SYNC_KEYS = ['ember.bookmarks', 'ember.pinned', 'ember.prefs', 'ember.dock', 'ember.zoom'];
  const collect = () => { const o = {}; SYNC_KEYS.forEach(k => { const v = lsGet(k, null); if (v != null) o[k] = v; }); o['ember.focussites'] = focus.sites.slice(0, 40); if (!histOff()) { o['ember.history'] = hist.slice(0, 150); o['ember.histClr'] = lsGet('ember.histClr', 0); o['ember.histDel'] = lsGet('ember.histDel', []); } return o; };
  const agoTxt = t => { const s = (Date.now() - t) / 1000; return s < 90 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };
  function mergeData(local, remote, rv, lv) {
    const out = Object.assign({}, local);
    const uniq = (a, b, key) => { const seen = new Set(), res = []; a.concat(b).forEach(x => { const k = key ? x && x[key] : x; if (k && !seen.has(k)) { seen.add(k); res.push(x); } }); return res; };
    out['ember.bookmarks'] = uniq(local['ember.bookmarks'] || [], remote['ember.bookmarks'] || [], 'u');
    out['ember.pinned'] = uniq(local['ember.pinned'] || [], remote['ember.pinned'] || [], null);
    if (rv !== lv) ['ember.prefs', 'ember.dock', 'ember.zoom'].forEach(k => { if (remote[k] != null) out[k] = Object.assign({}, local[k] || {}, remote[k]); }); // another device changed these since we last synced
    if (rv !== lv && Array.isArray(remote['ember.focussites'])) out['ember.focussites'] = remote['ember.focussites'];
    if (!histOff()) {
      const clr = Math.max(+local['ember.histClr'] || 0, +remote['ember.histClr'] || 0), dm = {}, hm = {};
      [].concat(local['ember.histDel'] || [], remote['ember.histDel'] || []).forEach(d => { if (d && d.q && d.t > Date.now() - 60 * 864e5) { const k = String(d.q).toLowerCase(); if (!dm[k] || d.t > dm[k].t) dm[k] = { q: String(d.q), t: d.t }; } });
      [].concat(local['ember.history'] || [], remote['ember.history'] || []).forEach(e => { if (!e || !e.q || !(e.t > clr)) return; const k = String(e.q).toLowerCase(); if (dm[k] && dm[k].t >= e.t) return; if (!hm[k] || e.t > hm[k].t) hm[k] = { q: String(e.q).slice(0, 300), t: e.t }; });
      out['ember.history'] = Object.values(hm).sort((a, b) => b.t - a.t).slice(0, 150); out['ember.histClr'] = clr; out['ember.histDel'] = Object.values(dm).slice(0, 60);
    } else ['ember.history', 'ember.histClr', 'ember.histDel'].forEach(k => { if (remote[k] != null) out[k] = remote[k]; });
    return out;
  }
  function applyData(d) { SYNC_KEYS.forEach(k => { if (d[k] != null) lsSet(k, d[k]); }); if (d['ember.prefs']) Object.assign(P, d['ember.prefs']); if (Array.isArray(d['ember.focussites']) && focus.until <= Date.now()) { focus.sites = d['ember.focussites'].map(String).slice(0, 40); lsSet('ember.focus', focus); } if (!histOff() && Array.isArray(d['ember.history'])) { hist = d['ember.history'].slice(0, 200); saveHist(); lsSet('ember.histClr', +d['ember.histClr'] || 0); lsSet('ember.histDel', d['ember.histDel'] || []); } barKey = ''; drawBar(); }
  async function refreshAcct() { try { const s = E.acctState && await E.acctState(); if (s) { acct.signedIn = !!s.signedIn; acct.email = s.email || ''; acct.name = s.name || ''; } } catch (_) {} }
  async function doSync(manual) {
    if (!E.syncPull || !acct.signedIn) return;
    acct.msg = 'Syncing…'; if (manual) drawSettings();
    let r = await E.syncPull();
    if (r.error) { if (r.error === 'signed-out') { acct.signedIn = false; acct.msg = 'You were signed out. Sign in again.'; } else acct.msg = r.error; drawSettings(); return; }
    for (let i = 0; i < 2; i++) {
      let remote = {}; try { remote = r.data ? JSON.parse(r.data) : {}; } catch (_) {}
      const merged = mergeData(collect(), remote, r.version, lsGet('ember.sync.ver', 0));
      const p = await E.syncPush(JSON.stringify(merged), r.version);
      if (p.ok) { applyData(merged); lsSet('ember.sync.ver', p.version); lsSet('ember.sync.at', Date.now()); acct.last = Date.now(); acct.msg = 'Synced.'; break; }
      if (p.status === 409) { r = { version: p.version, data: p.data }; continue; }
      if (p.error === 'signed-out') { acct.signedIn = false; acct.email = ''; acct.name = ''; acct.msg = 'You were signed out of Lareon. Sign in again.'; } else acct.msg = p.error || 'Could not sync'; break;
    }
    drawSettings();
  }
  function acctHtml() {
    const inp = 'style="width:100%;margin:6px 0"';
    if (acct.signedIn) return '<div class="row1"><div>' + X(acct.email) + '<small>' + (acct.last ? 'Last synced ' + agoTxt(acct.last) + '. ' : 'Not synced yet. ') + X(acct.msg || '') + '</small></div><button class="btn1 pri" id="acSync">Sync now</button></div><div class="row1"><div>Bookmarks, pinned tabs and settings follow you<small>Some settings apply the next time Ember starts. Manage your account at lareon.org/account.</small></div><button class="btn1" id="acOut">Sign out</button></div><div class="row1"><div>Your Ember settings<small>Startup, clean links, calm mode, bookmarks bar and focus sites. Edit them on lareon.org.</small></div><button class="btn1" id="acWeb">Open</button></div><div class="row1"><div>Lareon cloud<small>Send tabs to other devices, reading list, collections, and notes.</small></div><button class="btn1" id="acCloud">Open</button></div><div class="row1"><div>Share my open tabs<small>Lets your other devices see which pages are open here. Off by default, never includes private tabs.</small></div>' + swc(shareOn()) + '</div>';
    if (acct.stage === 'code') return '<p>' + (acct.app ? 'Enter the 6-digit code from your authenticator app (like Ward)' + (acct.contact ? ', or the code we sent to ' + X(acct.contact) : '') + '. A backup code works too.' : 'We sent a code to ' + X(acct.contact || 'your recovery email') + '.') + '</p><input id="acCode" ' + inp + ' placeholder="Code" maxlength="12" autocomplete="one-time-code" spellcheck="false"><div class="sp-acts"><button class="btn1 pri" id="acCodeGo">Confirm</button><button class="btn1" id="acCodeBack">Back</button></div><p>' + X(acct.msg) + '</p>';
    return '<p>Sign in with your Lareon account to sync bookmarks, pinned tabs and settings across your devices.</p><input id="acU" ' + inp + ' placeholder="Username" autocomplete="username" spellcheck="false"><input id="acP" ' + inp + ' type="password" placeholder="Password" autocomplete="current-password"><div class="sp-acts"><button class="btn1 pri" id="acGo">Sign in</button><button class="btn1" id="acNew">Create a Lareon account</button></div><p>' + X(acct.msg) + '</p>';
  }
  function acctWire() {
    const g = id => $('#' + id);
    if (g('acSync')) g('acSync').onclick = () => doSync(true);
    if (g('acWeb')) g('acWeb').onclick = () => { ov.classList.remove('show'); window.emberAccountClick('ember'); };
    if (g('acCloud')) g('acCloud').onclick = () => { ov.classList.remove('show'); openCloud(); };
    ov.querySelectorAll('[data-cs]').forEach(b => b.onclick = async () => { lsSet('ember.shareTabs', !shareOn()); await clDevice(); drawSettings(); });
    if (g('acOut')) g('acOut').onclick = async () => { try { await E.acctLogout(); } catch (_) {} acct = Object.assign(acct, { signedIn: false, email: '', name: '', pending: null, stage: 'form', msg: '' }); drawSettings(); toast('Signed out of Lareon'); };
    if (g('acNew')) g('acNew').onclick = () => { ov.classList.remove('show'); newTab('https://lareon.org/account#register'); };
    const login = async () => { acct.msg = 'Signing in…'; const r = await E.acctLogin(g('acU').value.trim(), g('acP').value); if (r.ok) { acct.signedIn = true; acct.email = r.email; acct.name = r.name || ''; acct.msg = ''; acct.stage = 'form'; drawSettings(); doSync(true); return; } if (r.needCode) { acct.stage = 'code'; acct.contact = r.contact; acct.app = !!r.app; acct.user = r.username; acct.msg = ''; } else acct.msg = r.error || 'Could not sign in'; drawSettings(); };
    if (g('acGo')) { g('acGo').onclick = login; g('acP').onkeydown = e => { if (e.key === 'Enter') login(); }; }
    const code = async () => { const r = await E.acctCode(acct.user, g('acCode').value.trim()); if (r.ok) { acct.signedIn = true; acct.email = r.email; acct.name = r.name || ''; acct.msg = ''; acct.stage = 'form'; drawSettings(); doSync(true); } else { if (r.relogin) acct.stage = 'form'; acct.msg = r.error || 'That code did not work'; drawSettings(); } };
    if (g('acCodeBack')) g('acCodeBack').onclick = () => { acct.stage = 'form'; acct.msg = ''; drawSettings(); };
    if (g('acCodeGo')) { g('acCodeGo').onclick = code; g('acCode').onkeydown = e => { if (e.key === 'Enter') code(); }; }
  }
  setTimeout(() => refreshAcct().then(() => doSync(false)), 20000);
  setInterval(() => doSync(false), 300000);

  let dlDir = '';
  const sw = (k, on) => '<button class="sw' + (on ? ' on' : '') + '" data-sw="' + k + '" role="switch" aria-checked="' + !!on + '"></button>';
  /* ---------- saved passwords ---------- */
  const PTOK = '__ep' + Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b => b.toString(16).padStart(2, '0')).join('') + ':';
  const PW_JS = '(function(){try{if(window.__emberPw)return;window.__emberPw=1;var T=' + JSON.stringify(PTOK) + ';' +
    'function vis(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0}' +
    'function who(p){var f=p.form||document,l=[].slice.call(f.querySelectorAll("input")),i=l.indexOf(p);for(var k=i-1;k>=0;k--){var t=(l[k].type||"text").toLowerCase();if(/^(text|email|tel|)$/.test(t)&&l[k].value&&vis(l[k]))return l[k].value}return ""}' +
    'function grab(r){var q=(r&&r.querySelectorAll?r:document).querySelectorAll("input[type=password]"),a=[].filter.call(q,function(e){return e.value&&vis(e)});if(!a.length)return;var p=a[a.length-1];console.log(T+JSON.stringify({u:who(p),p:p.value}))}' +
    'document.addEventListener("submit",function(e){grab(e.target)},true);' +
    'document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("button:not([type=button]),input[type=submit]");if(b)grab(b.form||document)},true);' +
    'document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.type==="password")grab(e.target.form||document)},true);' +
    '}catch(e){}})()';
  const PW_PROBE = '[].some.call(document.querySelectorAll("input[type=password]"),function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0})';
  const pwFillJs = (o, u, p) => '(function(o,u,p){if(location.origin!==o)return false;function vis(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0}' +
    'function set(el,v){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,v);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}' +
    'var ps=[].filter.call(document.querySelectorAll("input[type=password]"),vis);if(!ps.length)return false;var pw=ps[0];set(pw,p);' +
    'var l=[].slice.call((pw.form||document).querySelectorAll("input")),i=l.indexOf(pw);for(var k=i-1;k>=0;k--){var t=(l[k].type||"text").toLowerCase();if(/^(text|email|tel|)$/.test(t)&&vis(l[k])){if(u)set(l[k],u);break}}return true})(' + JSON.stringify(o) + ',' + JSON.stringify(u) + ',' + JSON.stringify(p) + ')';
  const pwOk = o => /^https:/i.test(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:|$)/i.test(o);
  const pwOrigin = w => { try { const o = new URL(w.getURL()).origin; return pwOk(o) ? o : ''; } catch (_) { return ''; } };
  const pwCss = document.createElement('style');
  pwCss.textContent = '#pwbar{display:none;align-items:center;gap:10px;padding:7px 12px;background:var(--surface);border-bottom:1px solid var(--border);font-size:13px;color:var(--text);-webkit-app-region:no-drag;flex-wrap:wrap}#pwbar.show{display:flex}#pwbar svg{flex:none;color:var(--accent)}#pwbar span{flex:1;min-width:160px;overflow:hidden;text-overflow:ellipsis}#pwbar .btn1{padding:5px 12px;font-size:12.5px}';
  document.head.appendChild(pwCss);
  const pwbar = document.createElement('div'); pwbar.id = 'pwbar'; bar.insertAdjacentElement('afterend', pwbar);
  const KEY_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/></svg>';
  let pwState = null, pwShownFor = null;
  function pwHide() { pwState = null; pwbar.classList.remove('show'); pwbar.innerHTML = ''; }
  function drawPwBar() {
    const s = pwState, a = tabs.find(t => t.id === active);
    if (!s || !a || a !== s.t || a.priv) { pwbar.classList.remove('show'); pwShownFor = null; return; }
    if (pwShownFor === s) { pwbar.classList.add('show'); return; }
    pwShownFor = s; pwbar.classList.add('show');
    const host = (() => { try { return new URL(s.origin).host; } catch (_) { return s.origin; } })();
    if (s.kind === 'fill') {
      pwbar.innerHTML = KEY_SVG + '<span>Saved login for ' + X(host) + '</span>' + s.items.map((it, i) => '<button class="btn1 pri" data-fill="' + i + '">Fill ' + X(it.username || 'login') + '</button>').join('') + '<button class="btn1" data-no="1">Not now</button>';
    } else {
      pwbar.innerHTML = KEY_SVG + '<span>' + (s.kind === 'update' ? 'Update the saved password' : 'Save the password') + (s.u ? ' for ' + X(s.u) : '') + ' on ' + X(host) + '?</span><button class="btn1 pri" data-save="1">' + (s.kind === 'update' ? 'Update' : 'Save') + '</button><button class="btn1" data-no="1">Not now</button>' + (s.kind === 'save' ? '<button class="btn1" data-never="1">Never for this site</button>' : '');
    }
    pwbar.querySelectorAll('[data-fill]').forEach(b => b.onclick = async () => {
      const it = s.items[+b.dataset.fill]; const r = await E.pwGet(it.id);
      if (!r || r.error) { toast('Could not read that password'); return; }
      try { await s.t.wv.executeJavaScript(pwFillJs(s.origin, r.username, r.password)); } catch (_) { toast('Could not fill this page'); }
      pwHide();
    });
    const no = pwbar.querySelector('[data-no]'); if (no) no.onclick = () => { s.t.pwDismiss = s.t.pwDismiss || {}; s.t.pwDismiss[s.origin] = 1; pwHide(); };
    const nv = pwbar.querySelector('[data-never]'); if (nv) nv.onclick = async () => { await E.pwNever(s.origin); toast('Ember won’t ask for ' + host); pwHide(); };
    const sv = pwbar.querySelector('[data-save]'); if (sv) sv.onclick = async () => { const r = await E.pwSave({ origin: s.origin, username: s.u, password: s.p }); s.p = ''; pwHide(); toast(r && r.ok ? 'Password saved' : 'Could not save the password'); if (r && r.ok) loadPw().then(drawSettings); };
  }
  setInterval(drawPwBar, 400);
  async function pwProbe(w) { try { return !!(await w.executeJavaScript(PW_PROBE)); } catch (_) { return false; } }
  async function pwOffer(t) {
    const p = t.pwPending; if (!p || !t.wv) return;
    if (Date.now() - p.at > 9000) { t.pwPending = null; return; }
    if (await pwProbe(t.wv)) return;            // still on the login form: probably a wrong password, ask nothing
    t.pwPending = null;
    const r = await E.pwCheck({ origin: p.origin, username: p.u, password: p.p });
    if (!r || (r.result !== 'new' && r.result !== 'update')) return;
    pwShownFor = null; pwState = { t, kind: r.result, origin: p.origin, u: p.u, p: p.p };
  }
  async function pwFillOffer(t) {
    if (!t || t.priv || !t.wv || !E.pwFind) return;
    const o = pwOrigin(t.wv); if (!o || (t.pwDismiss && t.pwDismiss[o])) return;
    if (pwState && pwState.t === t && pwState.kind !== 'fill') return;
    const r = await E.pwFind(o); if (!r || !r.items || !r.items.length) return;
    if (!(await pwProbe(t.wv))) { if (pwState && pwState.t === t && pwState.kind === 'fill') pwHide(); return; }
    if (pwState && pwState.t === t && pwState.kind === 'fill') return;
    pwShownFor = null; pwState = { t, kind: 'fill', origin: o, items: r.items };
  }
  const _mk2 = mkWv;
  mkWv = function (t) {
    _mk2(t); const w = t.wv; if (!w || t.priv || !E.pwCheck) return;
    w.addEventListener('dom-ready', () => { try { w.executeJavaScript(PW_JS); } catch (_) {} });
    w.addEventListener('console-message', e => {
      const m = String(e.message || ''); if (m.indexOf(PTOK) !== 0) return;
      let d; try { d = JSON.parse(m.slice(PTOK.length)); } catch (_) { return; }
      const o = pwOrigin(w); if (!o || typeof d.p !== 'string' || !d.p || d.p.length > 1000) return;
      t.pwPending = { origin: o, u: String(d.u || '').slice(0, 300), p: d.p, at: Date.now() };
      setTimeout(() => pwOffer(t), 1200); setTimeout(() => pwOffer(t), 3500);
    });
    const after = () => { setTimeout(() => { pwOffer(t); pwFillOffer(t); }, 700); };
    w.addEventListener('did-finish-load', after); w.addEventListener('did-navigate-in-page', after);
    w.addEventListener('did-navigate', () => { if (pwState && pwState.t === t && pwState.kind === 'fill') pwHide(); });
  };
  let pw = { st: null, items: [], adding: false, msg: '', sure: '' };
  async function loadPw() { try { pw.st = E.pwStatus ? await E.pwStatus() : null; const r = pw.st && pw.st.available && E.pwList ? await E.pwList() : null; pw.items = r && r.items ? r.items.slice().sort((a, b) => a.origin.localeCompare(b.origin)) : []; } catch (_) { pw.st = null; } }
  function pwHtml() {
    if (!E.pwStatus) return '';
    let h = '<h3>Passwords</h3>';
    if (!pw.st || !pw.st.available) return h + '<p>Saved passwords need your system’s secure storage (Keychain on Mac, Windows login, or the Linux keyring), and it isn’t available right now. Ember won’t save passwords without it.</p>';
    h += '<p>Kept on this computer only, locked with your system’s secure storage. They are never synced or sent anywhere.</p>';
    h += pw.items.length ? pw.items.map(i => { let host = i.origin; try { host = new URL(i.origin).host; } catch (_) {} return '<div class="row1"><div>' + X(host) + '<small>' + X(i.username || '(no username)') + '</small></div><div class="sp-acts" style="margin:0"><button class="btn1" data-pcopy="' + X(i.id) + '">Copy</button><button class="btn1 danger" data-pdel="' + X(i.id) + '">' + (pw.sure === i.id ? 'Sure?' : 'Delete') + '</button></div></div>'; }).join('') : '<p>No saved passwords yet. When you sign in somewhere, Ember will offer to save it.</p>';
    h += pw.adding
      ? '<div style="margin-top:10px;display:grid;gap:8px"><input id="pwSite" placeholder="Website, like github.com" spellcheck="false"><input id="pwUser" placeholder="Username or email" spellcheck="false" autocomplete="off"><input id="pwPass" type="password" placeholder="Password" autocomplete="new-password"><div class="sp-acts"><button class="btn1 pri" id="pwSaveBtn">Save</button><button class="btn1" id="pwCancel">Cancel</button></div></div>'
      : '<div class="sp-acts"><button class="btn1" id="pwAdd">Add a password</button></div>';
    return h + (pw.msg ? '<p>' + X(pw.msg) + '</p>' : '');
  }
  function pwWire() {
    const g = id => document.getElementById(id);
    if (g('pwAdd')) g('pwAdd').onclick = () => { pw.adding = true; pw.msg = ''; drawSettings(); };
    if (g('pwCancel')) g('pwCancel').onclick = () => { pw.adding = false; drawSettings(); };
    if (g('pwSaveBtn')) g('pwSaveBtn').onclick = async () => {
      let site = g('pwSite').value.trim(); if (site && !/^https?:\/\//i.test(site)) site = 'https://' + site;
      const r = await E.pwSave({ origin: site, username: g('pwUser').value.trim(), password: g('pwPass').value });
      if (r && r.ok) { pw.adding = false; pw.msg = 'Saved.'; await loadPw(); } else pw.msg = 'Enter a website and a password.';
      drawSettings();
    };
    ov.querySelectorAll('[data-pcopy]').forEach(b => b.onclick = async () => {
      const r = await E.pwGet(b.dataset.pcopy); if (!r || r.error) return toast('Could not read that password');
      try { await navigator.clipboard.writeText(r.password); toast('Copied. Clears in 30 seconds'); const v = r.password; setTimeout(async () => { try { if ((await navigator.clipboard.readText()) === v) await navigator.clipboard.writeText(''); } catch (_) {} }, 30000); } catch (_) { toast('Could not copy'); }
    });
    ov.querySelectorAll('[data-pdel]').forEach(b => b.onclick = async () => {
      const id = b.dataset.pdel; if (pw.sure !== id) { pw.sure = id; drawSettings(); return; }
      pw.sure = ''; await E.pwDelete(id); await loadPw(); drawSettings();
    });
  }
  function paintSignin() {
    const b = document.getElementById('signin'); if (!b) return;
    if (!b.dataset.star) b.dataset.star = (b.querySelector('svg') || { outerHTML: '' }).outerHTML;
    if (acct.signedIn) {
      const nm = acct.name || String(acct.email || '').split('@')[0] || 'Lareon account';
      const hue = Array.from(nm).reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
      b.classList.add('me');
      b.innerHTML = '<i class="avt" style="background:linear-gradient(135deg,hsl(' + hue + ' 90% 60%),hsl(' + ((hue + 50) % 360) + ' 85% 55%))">' + X(Array.from(nm)[0].toUpperCase()) + '</i><span class="nm"><b>' + X(nm) + '</b><small>Lareon account</small></span>';
      b.title = 'Signed in as ' + acct.email + '. Open your Lareon account.';
    } else {
      b.classList.remove('me');
      if (acct.pending && Date.now() < acct.pending.until) {
        b.classList.add('me'); b.innerHTML = b.dataset.star + (acct.pending.show ? '<span class="nm"><b>Code ' + X(acct.pending.short) + '</b><small>Check it matches on the page</small></span>' : '<span class="nm"><b>Signing in…</b><small>Finish in your browser tab</small></span>'); b.title = 'Waiting for you to approve in your browser tab. Click to start again.';
      } else { acct.pending = null; b.innerHTML = b.dataset.star + 'Sign in with Lareon'; b.title = 'Sign in to Lareon'; }
    }
  }
  const meCss = document.createElement('style');
  meCss.textContent = '#signin.me{padding:7px 12px 7px 8px;gap:10px}#signin .avt{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 14px/1 inherit;font-style:normal;color:#1a1008}#signin .nm{display:flex;flex-direction:column;min-width:0;text-align:left;line-height:1.15}#signin .nm b{color:var(--text);font-weight:600;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#signin .nm small{font-size:11px;font-weight:500;color:var(--muted)}';
  document.head.appendChild(meCss);
  window.emberAccountClick = async (go) => {
    if (!acct.signedIn) {
      let r = null; try { r = E.acctLink && await E.acctLink(); } catch (_) {}
      if (!r || !r.url) {
        // Couldn't start "Sign in with Lareon": say so, and offer the sign-in form in Settings instead of a page that can't finish it.
        acct.pending = null; acct.stage = 'form';
        acct.msg = r && r.error === 'offline' ? 'Ember couldn’t reach Lareon. Check your connection, or sign in here.' : r && r.error === 'busy' ? 'Too many sign-in attempts. Wait a few minutes, or sign in here.' : 'Sign in with Lareon couldn’t start' + (r && r.status ? ' (error ' + r.status + ')' : '') + '. Sign in here instead.';
        paintSignin(); await openSettings(); setTimeout(() => { if (window.emberSettingsJump) window.emberSettingsJump('Lareon account'); const u = document.getElementById('acU'); if (u) u.focus(); }, 80);
        return;
      }
      newTab(r.url);
      if (r && r.short) { acct.pending = { short: r.short, until: Date.now() + 600000, show: false }; paintSignin(); setTimeout(() => { if (acct.pending && !acct.pending.show) { acct.pending.show = true; paintSignin(); } }, 45000); setTimeout(paintSignin, 600500); }
      return;
    }
    let url = 'https://lareon.org/account';
    try { const r = E.acctOpen && await E.acctOpen(); if (r && r.url) url = r.url; if (r && r.signedOut) { acct.signedIn = false; paintSignin(); } } catch (_) {}
    if (typeof go === 'string' && /^[a-z]+$/.test(go)) url += (url.indexOf('#') < 0 ? '#' : '&') + 'go=' + go;
    newTab(url);
  };
  try { E.onAcctLinked && E.onAcctLinked(d => { acct.pending = null; acct.signedIn = true; acct.email = d.email || ''; acct.name = d.name || ''; acct.msg = ''; paintSignin(); toast('Signed in as ' + (d.name || d.email)); drawSettings(); doSync(false); }); } catch (_) {}
  try { E.onAcctLinkFail && E.onAcctLinkFail(d => { if (!acct.pending || acct.signedIn) return; acct.pending = null; paintSignin(); toast(d && d.why === 'expired' ? 'The sign-in link ran out. Click Sign in with Lareon to try again.' : 'Ember couldn’t finish signing in. Try again, or sign in from Settings.'); }); } catch (_) {}
  try { E.onAcctViewing && E.onAcctViewing(() => { if (acct.pending) { acct.pending.show = true; paintSignin(); } }); } catch (_) {}
  refreshAcct().then(paintSignin);
  // Signing out on lareon.org (or ending this session elsewhere) must show here too, so ask whether the session is still good.
  let chkBusy = false;
  async function checkAcct() {
    if (chkBusy || !acct.signedIn || !E.acctCheck) return; chkBusy = true;
    try {
      const r = await E.acctCheck();
      if (r && r.signedOut && acct.signedIn) { acct.signedIn = false; acct.email = ''; acct.name = ''; acct.pending = null; acct.stage = 'form'; acct.msg = 'You were signed out of Lareon.'; paintSignin(); drawSettings(); toast('You were signed out of Lareon'); }
    } catch (_) {} chkBusy = false;
  }
  setInterval(checkAcct, 45000);
  window.addEventListener('focus', checkAcct);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkAcct(); });
  /* ---------- address bar suggestions (1.1) ---------- */
  const sgBar = $('#bar');
  const sgBox = document.createElement('div'); sgBox.id = 'sgbox'; document.body.appendChild(sgBox);
  const sgCss = document.createElement('style');
  sgCss.textContent = '#sgbox{display:none;position:fixed;z-index:9000;background:var(--surface);border:1px solid var(--border);border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.45);padding:6px;max-height:340px;overflow:auto;-webkit-app-region:no-drag}#sgbox.show{display:block}#sgbox div{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;font-size:13.5px;color:var(--text);cursor:pointer}#sgbox div.on,#sgbox div:hover{background:rgba(255,255,255,.08)}#sgbox i{font-style:normal;opacity:.55;width:16px;text-align:center;flex:none}#sgbox span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#sgbox em{font-style:normal;font-size:11.5px;opacity:.5}#sgbox h6{margin:6px 10px 2px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.5;font-weight:600}';
  document.head.appendChild(sgCss);
  let sgItems = [], sgSel = -1, sgSeq = 0, sgTimer = 0;
  const sgHide = () => { sgSeq++; clearTimeout(sgTimer); sgBox.classList.remove('show'); sgItems = []; sgSel = -1; };
  function sgDraw() {
    if (!sgItems.length) { sgBox.classList.remove('show'); return; }
    let h = '', last = '';
    sgItems.forEach((it, i) => { if (it.g !== last) { last = it.g; h += '<h6>' + X(it.g) + '</h6>'; } h += '<div data-i="' + i + '" class="' + (i === sgSel ? 'on' : '') + '"><i>' + (it.k === 'h' ? '↺' : '⌕') + '</i><span>' + X(it.q) + '</span>' + (it.t ? '<em>' + X(agoTxt(it.t)) + '</em>' : '') + '</div>'; });
    sgBox.innerHTML = h;
    const r = sgBar.getBoundingClientRect();
    sgBox.style.left = r.left + 'px'; sgBox.style.top = (r.bottom + 6) + 'px'; sgBox.style.width = Math.max(r.width, 320) + 'px';
    sgBox.classList.add('show');
  }
  function sgPast(low) {
    const t = cur();
    if ((t && t.priv) || histOff()) return [];
    return hist.filter(e => e && e.q && e.q.toLowerCase() !== low && (!low || e.q.toLowerCase().indexOf(low) >= 0)).slice(0, low ? 4 : 6).map(e => ({ k: 'h', q: e.q, t: e.t, g: 'Your searches' }));
  }
  function sgOnInput() {
    const v = sgBar.value.trim(), seq = ++sgSeq; clearTimeout(sgTimer);
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v) || /^(ember|about|chrome):/i.test(v)) return sgHide();
    const past = sgPast(v.toLowerCase());
    sgItems = past; sgSel = -1; sgDraw();
    if (v.length < 2 || P.noSuggest || !E.search || !E.search.suggest) return;
    if (!/\s/.test(v) && /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(v)) return;
    sgTimer = setTimeout(async () => {
      let r = []; try { r = await E.search.suggest(v); } catch (_) {}
      if (seq !== sgSeq) return;
      const have = new Set(past.map(x => x.q.toLowerCase()).concat([v.toLowerCase()]));
      const live = (r || []).filter(x => !have.has(String(x).toLowerCase())).slice(0, 5).map(x => ({ k: 's', q: String(x), g: 'Suggestions' }));
      sgItems = past.concat(live); sgSel = -1; sgDraw();
    }, 180);
  }
  const sgPick = i => { const it = sgItems[i]; if (!it) return; sgBar.value = it.q; sgHide(); go(it.q); sgBar.blur(); };
  sgBar.addEventListener('input', sgOnInput);
  sgBar.addEventListener('focus', () => { const t = cur(); if (!sgBar.value.trim() || (t && t.mode !== 'web')) { sgItems = sgPast(''); sgSel = -1; sgDraw(); } });
  sgBar.addEventListener('blur', () => setTimeout(sgHide, 120));
  sgBox.addEventListener('mousedown', e => { e.preventDefault(); const d = e.target.closest('[data-i]'); if (d) sgPick(+d.dataset.i); });
  document.addEventListener('keydown', e => {
    if (e.target !== sgBar || !sgBox.classList.contains('show')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const n = sgItems.length; sgSel = e.key === 'ArrowDown' ? (sgSel + 1) % n : (sgSel <= 0 ? n - 1 : sgSel - 1); sgDraw(); }
    else if (e.key === 'Enter' && sgSel >= 0) { e.preventDefault(); e.stopPropagation(); sgPick(sgSel); }
    else if (e.key === 'Escape') { sgHide(); }
  }, true);
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('#histClear, #library [data-del]'); if (!c) return;
    if (c.id === 'histClear') { lsSet('ember.histClr', Date.now()); lsSet('ember.histDel', []); }
    else { const h = hist[+c.dataset.del]; if (h && h.q) { const d = lsGet('ember.histDel', []).filter(x => x && x.q && x.q.toLowerCase() !== h.q.toLowerCase()); d.unshift({ q: h.q, t: Date.now() }); lsSet('ember.histDel', d.slice(0, 60)); } }
    setTimeout(() => { if (acct.signedIn) doSync(false); }, 1500);
  }, true);
  /* ---------- Lareon cloud (1.1) ---------- */
  const XA = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const CL = { dev: null, tab: 'devices', d: {}, err: '', shown: {}, noteHost: null, edit: null, ans: '' };
  const shareOn = () => !!lsGet('ember.shareTabs', false);
  const swc = on => '<button class="sw' + (on ? ' on' : '') + '" data-cs="share" role="switch" aria-checked="' + !!on + '"></button>';
  const cl = async (method, path, body) => {
    if (!E.emCall || !acct.signedIn) return { error: 'signed-out' };
    let r; try { r = await E.emCall(method, path, body); } catch (_) { return { error: 'offline' }; }
    r = r || { error: 'offline' };
    if (r.error === 'signed-out' && acct.signedIn) { acct.signedIn = false; acct.msg = 'You were signed out. Sign in again.'; paintSignin(); drawSettings(); }
    return r;
  };
  const clOk = r => !!(r && r.ok && r.d);
  const clMsg = r => (r && r.d && r.d.error) || (r && r.error === 'offline' ? 'Could not reach Lareon. Check your connection.' : (r && r.error === 'signed-out' ? 'Sign in with your Lareon account first.' : 'Something went wrong. Try again.'));
  const clAgo = s => { const n = Date.parse(s); return n ? agoTxt(n) : ''; };
  const clWebTabs = () => tabs.filter(t => isWebTab(t) && !t.priv).map(t => ({ u: t.url, t: t.title || hostOf(t.url) }));
  async function clDevice() {
    if (!acct.signedIn || !E.emCall) return;
    if (!CL.dev) { try { CL.dev = await E.emDevice(); } catch (_) {} }
    if (!CL.dev || !CL.dev.id) return;
    await cl('PUT', '/api/ember/device', { id: CL.dev.id, name: CL.dev.name, platform: CL.dev.platform, tabs: shareOn() ? clWebTabs() : [] });
  }
  const clCss = document.createElement('style');
  clCss.textContent = '#lpbtn{display:none}#lpbtn.show{display:inline-flex;align-items:center;justify-content:center}#mailbtn{position:relative}.mbadge{position:absolute;top:-3px;right:-4px;min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:#e5484d;color:#fff;font-size:10px;font-weight:700;line-height:15px;font-style:normal;text-align:center;box-sizing:border-box;pointer-events:none}'
    + '#clbar{display:none;align-items:center;gap:10px;padding:7px 12px;background:var(--surface);border-bottom:1px solid var(--border);font-size:13px;color:var(--text);-webkit-app-region:no-drag}#clbar.show{display:flex}#clbar span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#clbar .btn1{padding:5px 12px;font-size:12.5px}'
    + '.lpts{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.lpt{padding:6px 12px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font-size:12.5px;cursor:pointer}.lpt.on{background:var(--accent);color:#fff;border-color:transparent}'
    + '#lpanel .card1{max-height:82vh;overflow:auto;width:min(620px,92vw)}#lpanel input[type=text],#lpanel textarea{width:100%;box-sizing:border-box;margin:6px 0;padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-size:13px}#lpanel textarea{min-height:90px;resize:vertical}'
    + '.lperr{color:#e5484d}.lpl{display:block;margin:2px 0 0;font-size:12px;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:380px;cursor:pointer;background:none;border:0;padding:0;text-align:left;color:inherit}.lpl:hover{opacity:1;text-decoration:underline}#lpAns{white-space:pre-wrap;font-size:13.5px;line-height:1.5;margin-top:10px}';
  document.head.appendChild(clCss);
  const lpbtn = document.createElement('button'); lpbtn.id = 'lpbtn'; lpbtn.className = mailBtn.className; lpbtn.title = 'Lareon cloud (Ctrl+Shift+L)'; lpbtn.setAttribute('aria-label', 'Lareon cloud');
  lpbtn.innerHTML = '<svg width="18" height="18" viewBox="20 22 110 110"><defs><linearGradient id="lpg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7c1f"/><stop offset="1" stop-color="#c84bff"/></linearGradient></defs><path d="M75 28 Q55 45 55 70 Q40 65 25 75 Q42 80 53 90 Q45 105 48 122 Q60 110 68 95 Q70 112 75 128 Q80 112 82 95 Q90 110 102 122 Q105 105 97 90 Q108 80 125 75 Q110 65 95 70 Q95 45 75 28Z" fill="url(#lpg)"/></svg>';
  more.insertAdjacentElement('beforebegin', lpbtn);
  const clbar = document.createElement('div'); clbar.id = 'clbar'; pwbar.insertAdjacentElement('afterend', clbar);
  let clQueue = [];
  function clBarDraw() {
    const it = clQueue[0];
    if (!it) { clbar.classList.remove('show'); clbar.innerHTML = ''; return; }
    clbar.innerHTML = '<span><b>' + X(it.from_name || 'Another device') + '</b> sent you ' + X(it.title || hostOf(it.url) || 'a page') + (clQueue.length > 1 ? ' (+' + (clQueue.length - 1) + ' more)' : '') + '</span><button class="btn1 pri" id="clOpen">Open</button><button class="btn1" id="clNo">Dismiss</button>';
    clbar.classList.add('show');
    $('#clOpen').onclick = () => { const i = clQueue.shift(); newTab(i.url); cl('POST', '/api/ember/inbox/seen', { ids: [i.id] }); clBarDraw(); };
    $('#clNo').onclick = () => { const ids = clQueue.map(x => x.id); clQueue = []; cl('POST', '/api/ember/inbox/seen', { ids }); clBarDraw(); };
  }
  async function clInbox() {
    if (!acct.signedIn || !CL.dev) return;
    const r = await cl('GET', '/api/ember/inbox?device=' + encodeURIComponent(CL.dev.id));
    if (!clOk(r) || !Array.isArray(r.d.items)) return;
    r.d.items.forEach(i => { if (!CL.shown[i.id]) { CL.shown[i.id] = 1; clQueue.push(i); } });
    clBarDraw();
  }
  async function clMail() {
    const b = $('#mailbtn'); if (!b) return;
    let n = 0;
    if (acct.signedIn) { const r = await cl('GET', '/api/account/summary'); if (clOk(r)) { n = +r.d.unread || 0; if (clLastMail != null && n > clLastMail) toast('New mail in Fledge'); clLastMail = n; } }
    let i = b.querySelector('.mbadge');
    if (!n) { if (i) i.remove(); return; }
    if (!i) { i = document.createElement('i'); i.className = 'mbadge'; b.appendChild(i); }
    i.textContent = n > 99 ? '99+' : String(n);
  }
  let clLastMail = null;
  async function clSendTab(t, to) {
    if (!isWebTab(t)) return toast('Open a web page first');
    await clDevice();
    const r = await cl('POST', '/api/ember/send', { from: CL.dev && CL.dev.id, to: to || 'all', url: t.url, title: t.title || '' });
    toast(clOk(r) ? 'Sent. It will show up on your other device within a minute.' : clMsg(r));
  }
  async function clSendMenu(t, x, y) {
    await clDevice();
    const r = await cl('GET', '/api/ember/devices');
    const list = clOk(r) ? (r.d.devices || []).filter(d => !CL.dev || d.id !== CL.dev.id) : [];
    if (!list.length) return toast(clOk(r) ? 'No other devices yet. Sign in to Ember on another computer first.' : clMsg(r));
    showMenu(menu('sendmenu'), list.map(d => [d.name, () => clSendTab(t, d.id)]).concat(list.length > 1 ? ['-', ['All devices', () => clSendTab(t, 'all')]] : []), x, y);
  }
  async function clRead(t) {
    if (!isWebTab(t)) return toast('Open a web page first');
    const r = await cl('POST', '/api/ember/reading', { url: t.url, title: t.title || '' });
    toast(clOk(r) ? 'Saved to your reading list' : clMsg(r));
  }
  async function clMailPage(t) {
    if (!isWebTab(t)) return toast('Open a web page first');
    const r = await cl('POST', '/api/ember/mail', { url: t.url, title: t.title || '' });
    toast(clOk(r) ? 'Emailed to your Fledge inbox' : clMsg(r));
  }
  function clNoteFor(t) { CL.noteHost = isWebTab(t) ? hostOf(t.url) : ''; openCloud('notes', true); }
  const lp = document.createElement('div'); lp.className = 'ovl'; lp.id = 'lpanel'; document.body.appendChild(lp);
  lp.addEventListener('mousedown', e => { if (e.target === lp) lp.classList.remove('show'); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lp.classList.contains('show')) lp.classList.remove('show');
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'L' || e.key === 'l')) { e.preventDefault(); openCloud(); }
  });
  lpbtn.onclick = () => openCloud();
  const CL_PATH = { devices: '/api/ember/devices', reading: '/api/ember/reading', collections: '/api/ember/collections', notes: '/api/ember/notes' };
  const CL_TABS = [['devices', 'Devices'], ['reading', 'Reading list'], ['collections', 'Collections'], ['notes', 'Notes']];
  async function clLoad(tab) {
    CL.err = '';
    if (tab === 'devices') { await clDevice(); const q = await cl('GET', '/api/ember/inbox/recent'); if (clOk(q)) CL.recent = (q.d.items || []).slice(0, 8); }
    const r = await cl('GET', CL_PATH[tab]);
    if (clOk(r)) CL.d[tab] = (tab === 'devices' ? r.d.devices : r.d.items) || []; else CL.err = clMsg(r);
    if (CL.tab === tab) drawCloud();
  }
  function openCloud(tab, keepHost) {
    if (!acct.signedIn) { toast('Sign in with your Lareon account first'); openSettings(); return; }
    if (!keepHost) CL.noteHost = null;
    if (tab) CL.tab = tab;
    lp.classList.add('show'); drawCloud(); clLoad(CL.tab);
  }
  function clBody(tab) {
    const L = CL.d[tab], me = CL.dev && CL.dev.id, t = cur(), web = isWebTab(t);
    const empty = m => '<p style="opacity:.7">' + m + '</p>';
    if (!L) return CL.err ? '' : empty('Loading…');
    let h = '';
    if (tab === 'devices') {
      const others = L.filter(d => d.id !== me);
      h += '<div class="row1"><div>Share my open tabs<small>Lets your other devices see which pages are open here. Off unless you turn it on. Private tabs are never shared.</small></div>' + swc(shareOn()) + '</div>';
      h += '<div class="row1"><div>Send this page<small>' + (web ? X(t.title || hostOf(t.url)) : 'Open a web page first') + '</small></div>' + (web && others.length ? '<button class="btn1 pri" data-a="send" data-id="all">To all devices</button>' : '') + '</div>';
      h += L.map(d => { const mine = d.id === me, ago = clAgo(d.updated_at); return '<div class="row1"><div>' + X(d.name) + (mine ? ' (this device)' : '') + '<small>' + X(d.platform || '') + (ago ? ' · active ' + X(ago) : '') + '</small>' + (d.tabs || []).slice(0, 8).map(x => '<button class="lpl" data-a="open" data-u="' + XA(x.u) + '">' + X(x.t || x.u) + '</button>').join('') + '</div>' + (mine ? '' : (web ? '<button class="btn1" data-a="send" data-id="' + XA(d.id) + '">Send page</button>' : '') + '<button class="btn1 danger" data-a="forget" data-id="' + XA(d.id) + '">Forget</button>') + '</div>'; }).join('');
      if (!others.length) h += empty('Sign in to Ember on another computer with this account and it will show up here.');
      if ((CL.recent || []).length) h += '<div style="margin:14px 0 4px;font-weight:600">Recently sent</div>' + CL.recent.map(i => '<div class="row1"><div>' + X(i.title || hostOf(i.url)) + '<small>' + X((i.from_name || 'A device') + ' → ' + (i.to_name || 'a device')) + ' · ' + X(clAgo(i.created_at)) + '</small></div><button class="btn1" data-a="open" data-u="' + XA(i.url) + '">Open</button></div>').join('');
    } else if (tab === 'reading') {
      h += '<div class="row1"><div>Save this page for later<small>' + (web ? X(t.title || hostOf(t.url)) : 'Open a web page first') + '</small></div>' + (web ? '<button class="btn1 pri" data-a="radd">Save</button>' : '') + '</div><div class="row1"><div>Save all open tabs<small>Up to 20 pages, private tabs left out</small></div><button class="btn1" data-a="raddall">Save all</button></div>';
      const items = L.slice().sort((a, b) => (a.read ? 1 : 0) - (b.read ? 1 : 0));
      h += items.map(i => '<div class="row1"><div style="opacity:' + (i.read ? '.6' : '1') + '">' + X(i.title || i.url) + '<button class="lpl" data-a="ropen" data-id="' + XA(i.id) + '" data-u="' + XA(i.url) + '">' + X(hostOf(i.url)) + '</button></div><button class="btn1" data-a="rread" data-id="' + XA(i.id) + '" data-r="' + (i.read ? '0' : '1') + '">' + (i.read ? 'Mark unread' : 'Mark read') + '</button><button class="btn1 danger" data-a="rdel" data-id="' + XA(i.id) + '">Remove</button></div>').join('');
      if (!items.length) h += empty('Nothing saved yet. Right-click a tab and choose Save to reading list.');
    } else if (tab === 'collections') {
      const n = clWebTabs().length;
      h += '<div class="row1" style="flex-wrap:wrap"><div style="flex:1;min-width:200px">Save your open tabs<small>' + n + ' page' + (n === 1 ? '' : 's') + ' open (private tabs left out)</small><input type="text" id="lpCn" maxlength="60" placeholder="Name, for example Trip planning"></div><button class="btn1 pri" data-a="cadd">Save</button></div>';
      h += L.map(c => '<div class="row1"><div>' + X(c.name) + '<small>' + (c.tabs || []).length + ' pages · ' + X(clAgo(c.updated_at)) + '</small></div><button class="btn1 pri" data-a="copen" data-id="' + XA(c.id) + '">Open all</button>' + (c.share ? '<button class="btn1" data-a="ccopy" data-id="' + XA(c.id) + '">Copy link</button><button class="btn1" data-a="cunshare" data-id="' + XA(c.id) + '">Stop sharing</button>' : '<button class="btn1" data-a="cshare" data-id="' + XA(c.id) + '">Share link</button>') + '<button class="btn1 danger" data-a="cdel" data-id="' + XA(c.id) + '">Delete</button></div>').join('');
      if (!L.length) h += empty('Group the pages for a project, a trip or a topic, then open them all again on any device.');
    } else if (tab === 'notes') {
      const host = CL.noteHost != null ? CL.noteHost : (web ? hostOf(t.url) : '');
      h += '<div style="margin:8px 0"><input type="text" id="lpNt" maxlength="100" placeholder="Title (optional)"><textarea id="lpNb" maxlength="20000" placeholder="Write a note…"></textarea><label style="font-size:12.5px;display:flex;gap:6px;align-items:center"><input type="checkbox" id="lpNh" data-host="' + XA(host) + '"' + (host ? ' checked' : ' disabled') + '> Attach to ' + X(host || 'a site (open one first)') + '</label><div class="sp-acts"><button class="btn1 pri" data-a="nadd">Save note</button></div></div>';
      const items = L.slice().sort((a, b) => ((b.host && b.host === host) ? 1 : 0) - ((a.host && a.host === host) ? 1 : 0));
      h += items.map(n => '<div class="row1"><div>' + X(n.title || 'Note') + (n.host ? ' <small style="display:inline">· ' + X(n.host) + '</small>' : '') + '<small style="white-space:pre-wrap">' + X(String(n.body || '').slice(0, 300)) + '</small></div><button class="btn1" data-a="ncopy" data-id="' + XA(n.id) + '">Copy</button><button class="btn1" data-a="nedit" data-id="' + XA(n.id) + '">Edit</button><button class="btn1 danger" data-a="ndel" data-id="' + XA(n.id) + '">Delete</button></div>').join('');
      if (!items.length) h += empty('Notes you write here follow you to every device.');
    }
    return h;
  }
  function drawCloud() {
    if (!lp.classList.contains('show')) return;
    lp.innerHTML = '<div class="card1"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Lareon cloud</b><button class="btn1" data-a="x">Close</button></div><div class="lpts">' + CL_TABS.map(([k, n]) => '<button class="lpt' + (k === CL.tab ? ' on' : '') + '" data-lt="' + k + '">' + n + '</button>').join('') + '</div>' + (CL.err ? '<p class="lperr">' + X(CL.err) + '</p>' : '') + clBody(CL.tab) + '</div>';
  }
  lp.addEventListener('click', async e => {
    if (e.target.closest('[data-cs]')) { lsSet('ember.shareTabs', !shareOn()); await clDevice(); drawCloud(); clLoad('devices'); return; }
    const t0 = e.target.closest('[data-lt]'); if (t0) { CL.tab = t0.dataset.lt; CL.err = ''; drawCloud(); clLoad(CL.tab); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, id = b.dataset.id, t = cur(), enc = encodeURIComponent(id || '');
    const done = async (r, ok, tab) => { if (clOk(r)) { if (ok) toast(ok); } else toast(clMsg(r)); if (tab) clLoad(tab); };
    if (a === 'x') return lp.classList.remove('show');
    if (a === 'open') { newTab(b.dataset.u); return lp.classList.remove('show'); }
    if (a === 'send') return clSendTab(t, id);
    if (a === 'forget') return done(await cl('DELETE', '/api/ember/devices/' + enc), 'Device forgotten', 'devices');
    if (a === 'radd') { await clRead(t); return clLoad('reading'); }
    if (a === 'ropen') { newTab(b.dataset.u); cl('POST', '/api/ember/reading/' + enc + '/read', { read: true }); return lp.classList.remove('show'); }
    if (a === 'rread') return done(await cl('POST', '/api/ember/reading/' + enc + '/read', { read: b.dataset.r === '1' }), '', 'reading');
    if (a === 'rdel') return done(await cl('DELETE', '/api/ember/reading/' + enc), '', 'reading');
    if (a === 'cadd') { const name = ($('#lpCn').value || '').trim(), list = clWebTabs(); if (!name) return toast('Give the collection a name'); if (!list.length) return toast('Open some web pages first'); return done(await cl('POST', '/api/ember/collections', { name, tabs: list }), 'Collection saved', 'collections'); }
    if (a === 'copen') { const c = (CL.d.collections || []).find(x => x.id === id); if (!c) return; (c.tabs || []).slice(0, 30).forEach(x => newTab(x.u)); toast('Opened ' + Math.min(30, (c.tabs || []).length) + ' pages'); return lp.classList.remove('show'); }
    if (a === 'cshare' || a === 'ccopy') { let c = (CL.d.collections || []).find(x => x.id === id), tk = c && c.share; if (!c) return; if (!tk) { const r = await cl('POST', '/api/ember/collections/' + enc + '/share', {}); if (!clOk(r) || !r.d.token) return toast(clMsg(r)); tk = r.d.token; c.share = tk; } try { await navigator.clipboard.writeText('https://lareon.org/c/' + tk); toast('Link copied. Anyone with it can see this list of pages.'); } catch (_) { toast('https://lareon.org/c/' + tk); } return clLoad('collections'); }
    if (a === 'cunshare') return done(await cl('DELETE', '/api/ember/collections/' + enc + '/share'), 'Link turned off', 'collections');
    if (a === 'cdel') return done(await cl('DELETE', '/api/ember/collections/' + enc), '', 'collections');
    if (a === 'nadd') { const body = ($('#lpNb').value || '').trim(), title = ($('#lpNt').value || '').trim(), hb = $('#lpNh'); if (!body && !title) return toast('Write something first'); const r = await cl('POST', '/api/ember/notes', { id: CL.edit || undefined, title, body, host: hb && hb.checked ? hb.dataset.host : '' }); CL.edit = null; return done(r, 'Note saved', 'notes'); }
    if (a === 'nedit') { const n = (CL.d.notes || []).find(x => x.id === id); if (!n) return; CL.edit = id; $('#lpNt').value = n.title || ''; $('#lpNb').value = n.body || ''; $('#lpNb').focus(); return; }
    if (a === 'ndel') return done(await cl('DELETE', '/api/ember/notes/' + enc), '', 'notes');
    if (a === 'raddall') { const l = clWebTabs().slice(0, 20); let k = 0; for (const x of l) { const r = await cl('POST', '/api/ember/reading', { url: x.u, title: x.t }); if (clOk(r)) k++; } toast('Saved ' + k + ' page' + (k === 1 ? '' : 's') + ' to your reading list'); return clLoad('reading'); }
    if (a === 'ncopy') { const n = (CL.d.notes || []).find(x => x.id === id); if (n) { try { await navigator.clipboard.writeText((n.title ? n.title + '\n' : '') + (n.body || '')); toast('Note copied'); } catch (_) { toast('Could not copy'); } } return; }
  });
  let clOn = false, clTimers = [];
  function clSync() {
    lpbtn.classList.toggle('show', !!acct.signedIn);
    if (acct.signedIn && !clOn) {
      clOn = true;
      setTimeout(async () => { await clDevice(); clInbox(); clMail(); }, 1500);
      clTimers = [setInterval(clDevice, 60000), setInterval(clInbox, 30000), setInterval(clMail, 120000)];
    } else if (!acct.signedIn && clOn) {
      clOn = false; clTimers.forEach(clearInterval); clTimers = []; clQueue = []; clBarDraw(); lp.classList.remove('show'); CL.d = {}; CL.dev = null; CL.nc = null; clLastMail = null; clMail();
    }
  }
  const _ps = paintSignin; paintSignin = function () { _ps(); clSync(); };
  setTimeout(clSync, 9000);
  let clHost = '', clNoted = {};
  setInterval(async () => {
    if (!acct.signedIn) return;
    const t = cur(), h = isWebTab(t) ? hostOf(t.url) : '';
    if (!h || h === clHost) return; clHost = h;
    if (!CL.nc || Date.now() - CL.nct > 300000) { const r = await cl('GET', '/api/ember/notes'); if (clOk(r)) { CL.nc = r.d.items || []; CL.nct = Date.now(); CL.d.notes = CL.nc; } }
    const n = (CL.nc || []).filter(x => x.host === h).length;
    if (n && !clNoted[h]) { clNoted[h] = 1; toast('You have ' + (n === 1 ? 'a note' : n + ' notes') + ' about ' + h + '. Press Ctrl+Shift+L, then Notes.'); }
  }, 3000);
  let updBusy = false;
  async function checkUpdates(btn) {
    if (updBusy) return; updBusy = true;
    if (btn) { btn.disabled = true; btn.textContent = 'Checking…'; } else toast('Checking for updates…');
    let r; try { r = await window.ember.updCheck(); } catch (_) { r = { state: 'error' }; }
    updBusy = false; r = r || { state: 'error' };
    const msg = r.state === 'latest' ? 'Ember is up to date (' + r.version + ')'
      : r.state === 'available' ? 'Ember ' + r.latest + ' is available'
      : r.state === 'downloading' ? 'Downloading Ember ' + r.latest + '… Ember will ask to restart when it’s ready'
      : r.state === 'ready' ? 'Ember ' + r.latest + ' is ready. Restart to finish'
      : r.state === 'dev' ? 'Updates only work in the installed app'
      : 'Couldn’t check for updates. Try again later';
    toast(msg);
    const st = document.getElementById('updState'); if (st) st.textContent = msg;
    if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = 'Check for updates'; }
  }
  function drawSettings() {
    paintSignin();
    if (!ov.classList.contains('show')) return;
    const sn = snoozed(), active = focus.until > Date.now(), left = Math.ceil((focus.until - Date.now()) / 60000);
    ov.innerHTML = '<div class="card1"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Settings</h2><button class="btn1" id="setX">Done</button></div>' +
      '<h3>Downloads</h3><div class="row1"><div>Save downloads to<small>' + X(dlDir || '') + '</small></div><button class="btn1" id="setDir">Change…</button></div>' +
      '<h3>When Ember starts</h3><div class="row1"><div>Open<small>Choose what you see first.</small></div><select id="setStart" style="width:auto"><option value="resume"' + (P.startup === 'resume' ? ' selected' : '') + '>Where I left off</option><option value="new"' + (P.startup === 'new' ? ' selected' : '') + '>A fresh start page</option></select></div>' +
      '<h3>Browsing</h3>' +
      '<div class="row1"><div>Clean links<small>Removes tracking bits like utm_ and fbclid from addresses.</small></div>' + sw('clean', P.clean) + '</div>' +
      '<div class="row1"><div>Calm mode<small>Stops videos from starting on their own and hides notification and location requests.</small></div>' + sw('calm', P.calm) + '</div>' +
      '<div class="row1"><div>Bookmarks bar<small>Shows your bookmarks under the address bar.</small></div>' + sw('bar', P.bar) + '</div>' +
      '<div class="row1"><div>Search suggestions<small>Shows ideas while you type in the address bar. What you type is sent to DuckDuckGo to get them. Your own past searches always show.</small></div>' + sw('noSuggest', !P.noSuggest) + '</div>' +
      '<h3>About Ember</h3><div class="row1"><div>Ember ' + X((/Ember\/(\d[\d.]*)/i.exec(navigator.userAgent) || [])[1] || '') + '<small id="updState">Ember checks for updates by itself every few hours.</small></div><button class="btn1" id="setUpd">Check for updates</button></div>' +
      '<h3>Lareon account</h3>' + acctHtml() + pwHtml() +
      '<h3>Bring your bookmarks</h3><div class="row1"><div>From Chrome, Edge or Brave<small>Ember reads the bookmarks already on this computer.</small></div><button class="btn1" id="setImp">Import</button></div>' +
      '<div class="row1"><div>From a file<small>Any browser can export bookmarks as an .html file.</small></div><button class="btn1" id="setImpF">Choose file…</button></div>' +
      '<h3>Focus session</h3>' + (active
        ? '<div class="row1"><div>Focus is on<small>' + left + ' min left. ' + X(focus.sites.join(', ')) + ' are paused.</small></div><button class="btn1 danger" id="fEnd">End early</button></div>'
        : '<p>Pause distracting sites for a while. They come back when the time is up.</p><textarea id="fsites" rows="2">' + X(focus.sites.join(', ')) + '</textarea><div class="sp-acts"><button class="btn1 pri" data-f="25">25 min</button><button class="btn1 pri" data-f="45">45 min</button><button class="btn1 pri" data-f="60">1 hour</button></div>') +
      '<h3>Snoozed tabs</h3>' + (sn.length ? sn.map((x, i) => '<div class="row1"><div>' + X(x.t || x.u) + '<small>Back ' + whenTxt(x.wake) + '</small></div><button class="btn1" data-wake="' + i + '">Open now</button></div>').join('') : '<p>Nothing snoozed. Right-click a tab to snooze it.</p>') +
      '<h3>Safety</h3><div class="row1"><div>Aster site checks<small>When a page shows warning signs (a fake sign-in, a card or wallet form on an odd address, a fake virus alert), Ember asks Aster whether to block it. Only those pages are sent to Lareon: the address without anything after the ?, the title and the start of the text. Never private tabs. Lareon keeps the verdict for the site, not who asked.</small></div>' + sw('guard', guardOn) + '</div><p>Safe downloads, lookalike checks and threat protection are always on. Click the lock beside the address to see the check for a site.</p></div>';
    $('#setX').onclick = () => ov.classList.remove('show');
    { const u = $('#setUpd'); if (u) u.onclick = () => checkUpdates(u); }
    acctWire(); pwWire();
    $('#setDir').onclick = async () => { const d = E.pickFolder && await E.pickFolder(); if (d) { dlDir = d; drawSettings(); toast('Downloads will go to ' + d); } };
    $('#setStart').onchange = e => { P.startup = e.target.value; savePrefs(); };
    ov.querySelectorAll('[data-sw]').forEach(b => b.onclick = async () => { const k = b.dataset.sw; if (k === 'calm') return setCalm(!P.calm);
      if (k === 'guard') { try { const r = E.guardSet && await E.guardSet(!guardOn); guardOn = r ? !!r.on : !guardOn; } catch (_) {} toast(guardOn ? 'Aster site checks are on' : 'Aster site checks are off'); return drawSettings(); } P[k] = !P[k]; savePrefs(); barKey = ''; drawBar(); drawSettings(); });
    $('#setImp').onclick = importBrowsers; $('#setImpF').onclick = importFile;
    ov.querySelectorAll('[data-f]').forEach(b => b.onclick = () => startFocus(+b.dataset.f));
    const fe = $('#fEnd'); if (fe) fe.onclick = endFocus;
    ov.querySelectorAll('[data-wake]').forEach(b => b.onclick = () => { const l = snoozed(), x = l.splice(+b.dataset.wake, 1)[0]; lsSet('ember.snoozed', l); if (x) newTab(x.u); drawSettings(); });
  }
  let guardOn = true;
  async function openSettings() { try { const g = E.guardGet && await E.guardGet(); if (g) guardOn = !!g.on; } catch (_) {} await refreshAcct(); await loadPw(); pw.adding = false; pw.msg = ''; pw.sure = ''; try { const s = E.settingsGet && await E.settingsGet(); if (s) dlDir = s.downloadDir; } catch (_) {} ov.classList.add('show'); drawSettings(); }
  window.openEmberSettings = openSettings;
  async function jumpSettings(name) { await openSettings(); setTimeout(() => { if (window.emberSettingsJump) window.emberSettingsJump(name); }, 60); }

  /* ---------- site check panel extras ---------- */
  const _sp = secPanel;
  secPanel = async function (open) {
    await _sp(open);
    const p = $('#secpanel'), t = cur(); if (!open || !p || p.style.display !== 'flex' || !isWebTab(t)) return;
    const host = hostOf(t.url), box = p.querySelector('.sp'); if (!box || box.querySelector('.sp-more')) return;
    const notes = []; let u; try { u = new URL(t.url); } catch (_) { u = null; }
    if (u) {
      if (/^xn--|\.xn--/.test(u.hostname)) notes.push('The address uses unusual letters. Scammers use these to copy other sites.');
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname)) notes.push('This address is just numbers, not a normal website name.');
      if (u.hostname.split('.').length > 4) notes.push('The address has a lot of parts. Check the end of it is the site you expect.');
      if (u.username) notes.push('The address has a name in front of the @ sign. That is a common trick to hide the real site.');
    }
    let pw = false; try { pw = await t.wv.executeJavaScript('!!document.querySelector("input[type=password]")'); } catch (_) {}
    if (pw) notes.push(u && u.protocol === 'http:' ? 'This page asks for a password and isn’t private. Don’t type it here.' : 'This page asks for a password. Only type it if you trust this site.');
    const z = zooms[host] ? Math.round(zooms[host] * 100) + '% zoom is remembered for this site.' : '';
    const more = document.createElement('div'); more.className = 'sp-more';
    more.innerHTML = '<h4>What to watch for</h4><ul>' + (notes.length ? notes.map(n => '<li>' + X(n) + '</li>').join('') : '<li>Nothing unusual spotted on this page.</li>') + '</ul>' +
      '<h4 style="margin-top:12px">What this site can use</h4><ul><li>Camera, microphone, location and notifications: only if you say yes, each time.</li><li>Cookies: small notes the site saves on your device. “Forget this site” clears them.</li>' + (z ? '<li>' + X(z) + '</li>' : '') + '</ul>' +
      '<div class="sp-acts"><button class="btn1 danger" id="spForget">Forget this site</button><button class="btn1" id="spReader">Reader view</button><button class="btn1" id="spCalm">' + (P.calm ? 'Calm mode: on' : 'Calm mode: off') + '</button></div>';
    box.insertBefore(more, $('#spClose'));
    let armed = false; const fb = more.querySelector('#spForget');
    fb.onclick = async () => {
      if (!armed) { armed = true; fb.textContent = 'Tap again to forget ' + host; return; }
      try { await E.forgetSite(host); } catch (_) {}
      lsSet('ember.bookmarks', bms().filter(b => hostOf(b.u) !== host)); barKey = ''; drawBar(); delete zooms[host]; lsSet('ember.zoom', zooms);
      secPanel(false); toast('Ember forgot ' + host); try { t.wv.reload(); } catch (_) {}
    };
    more.querySelector('#spReader').onclick = () => { secPanel(false); readerView(t); };
    more.querySelector('#spCalm').onclick = e => { setCalm(!P.calm); e.target.textContent = P.calm ? 'Calm mode: on' : 'Calm mode: off'; };
  };

  /* ---------- startup: pinned tabs and the start-page choice ---------- */
  (function boot() {
    if (P.startup === 'new') { tabs.slice().forEach(t => { try { t.wv && t.wv.remove(); } catch (_) {} }); tabs.length = 0; newTab(); }
    const first = active;
    pinned.forEach(u => { let t = tabs.find(x => x.url === u && !x.pinned); if (!t) { newTab(u); t = tabs[tabs.length - 1]; } t.pinned = true; });
    if (tabs.some(t => !t.pinned) === false) newTab();
    const keep = tabs.find(t => t.id === first && !t.pinned) || tabs.find(t => !t.pinned) || tabs[0];
    sortPins(); select(keep.id); drawBar();
  })();
})();
