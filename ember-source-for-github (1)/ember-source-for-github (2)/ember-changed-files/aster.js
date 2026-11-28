// Ember 1.2: Aster in the browser (search overviews + a side panel for any page) and small UI touches.
// Talks to Aster through window.ember.emAster (sync-main.js → /api/aster/chat), so it needs a Lareon sign-in.
(function () {
  'use strict';
  const E = window.ember || {};
  const q$ = s => document.querySelector(s);
  const LOGO = 'assets/aster.svg';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pref = (k, d) => { try { const v = localStorage.getItem('ax.' + k); return v == null ? d : v; } catch (_) { return d; } };
  const setPref = (k, v) => { try { localStorage.setItem('ax.' + k, v); } catch (_) {} };
  const curTab = () => { try { return cur(); } catch (_) { return null; } };

  // ── tiny, safe markdown: paragraphs, bullet/numbered lists, **bold**, `code`, [n] citations
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[(\d{1,2})\]/g, '<span class="ax-cite" data-n="$1" role="link" tabindex="0">$1</span>');
  }
  function md(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    let html = '', list = null, para = [];
    const flushP = () => { if (para.length) { html += '<p>' + inline(para.join(' ')) + '</p>'; para = []; } };
    const flushL = () => { if (list) { html += '</' + list + '>'; list = null; } };
    for (const raw of lines) {
      const l = raw.trim();
      const b = /^[-*•]\s+(.*)$/.exec(l), n = /^\d+[.)]\s+(.*)$/.exec(l), h = /^#{1,4}\s+(.*)$/.exec(l);
      if (!l) { flushP(); flushL(); continue; }
      if (b || n) { flushP(); const want = b ? 'ul' : 'ol'; if (list !== want) { flushL(); html += '<' + want + '>'; list = want; } html += '<li>' + inline((b || n)[1]) + '</li>'; continue; }
      flushL();
      if (h) { flushP(); html += '<p><strong>' + inline(h[1]) + '</strong></p>'; continue; }
      para.push(l);
    }
    flushP(); flushL();
    return html;
  }

  async function ask(message, page) {
    if (!E.emAster) return { error: 'Aster isn’t available in this version.' };
    try { return (await E.emAster({ message, page })) || { error: 'Aster could not answer just now' }; }
    catch (_) { return { error: 'Could not reach Aster. Try again.' }; }
  }
  const errText = e => e === 'signed-out' ? 'Sign in with Lareon to use Aster.' : String(e || 'Aster could not answer just now');
  const skel = () => '<div class="ax-skel"><i></i><i></i><i></i></div>';

  // ── 1. Aster overview on the search results page
  const QWORDS = /^(who|what|when|where|why|how|which|is|are|can|does|do|did|should|will|was|were|explain|define|compare|difference|best|vs)\b/i;
  const looksLikeQuestion = q => /\?\s*$/.test(q) || QWORDS.test(q) || q.trim().split(/\s+/).length >= 4;

  function resultsText(t) {
    const list = ((t.res && t.res.results) || []).slice(0, 8);
    return list.map((r, i) => '[' + (i + 1) + '] ' + String(r.title || '').replace(/<[^>]+>/g, '') + '\n' + r.url + '\n' + String(r.desc || '').replace(/<[^>]+>/g, '')).join('\n\n');
  }
  function overviewPrompt(q) {
    return 'Answer this web search for the user, like a search engine overview: "' + q + '"\n' +
      'Use the numbered search results in the page text. Start with a direct answer in 1–2 sentences, then up to 4 short bullet points if useful. ' +
      'Cite results with their numbers like [1]. Keep it under 120 words. If the results don’t answer it, say so in one sentence. No preamble.';
  }
  const pageFor = (t) => ({ title: 'Search results for ' + t.q, url: 'https://ember.lareon.org/search?q=' + encodeURIComponent(t.q), text: resultsText(t) });

  const askPrompt = q => 'The user asked Aster from the Ember address bar: "' + q + '"\n' +
    'Answer it well and directly, like a knowledgeable friend. Use the numbered search results in the page text when they help and cite them like [1]. ' +
    'Use short paragraphs and bullets where they help. Up to 220 words. No preamble.';
  function runOverview(t) {
    const q = t.q; const deep = t.axAsk === q; const ax = t.ax = { q, state: 'loading', qa: [], deep };
    ask(deep ? askPrompt(q) : overviewPrompt(q), pageFor(t)).then(r => {
      if (t.ax !== ax) return;
      if (r.reply) { ax.state = 'done'; ax.reply = r.reply; }
      else { ax.state = r.error === 'signed-out' ? 'signin' : 'error'; ax.err = r.error; }
      paintOverview(t);
    });
    paintOverview(t);
  }

  function paintOverview(t) {
    if (!t || t.id !== active || t.mode !== 'search') return;
    const page = q$('#results .search-page'); if (!page) return;
    let card = page.querySelector('.ax-card');
    if (!card) {
      card = document.createElement('section'); card.className = 'ax-card'; card.setAttribute('aria-label', 'Aster overview');
      const list = page.querySelector('.search-list'); if (!list) return;
      list.parentNode.insertBefore(card, list);
    }
    const ax = t.ax || {};
    const head = '<div class="ax-head"><img src="' + LOGO + '" alt=""><span>Aster</span><span class="ax-tag">' + (ax.deep ? 'Answer' : 'Overview') + '</span><span class="ax-sp"></span>' +
      (ax.state === 'done' ? '<button class="ax-ib" data-a="simpler">Simpler</button><button class="ax-ib" data-a="deeper">More detail</button><button class="ax-ib" data-a="copy">Copy</button><button class="ax-ib" data-a="redo" title="Ask again">Redo</button>' : '') + '</div>';
    if (!ax.state || ax.q !== t.q) {
      card.innerHTML = '<div class="ax-ask"><img src="' + LOGO + '" alt=""><span>Get a quick answer from Aster, based on these results.</span><button class="ax-btn" data-a="go">Ask Aster</button></div>';
    } else if (ax.state === 'loading') {
      card.innerHTML = head + skel();
    } else if (ax.state === 'signin') {
      card.innerHTML = '<div class="ax-ask"><img src="' + LOGO + '" alt=""><span>Sign in with Lareon to get Aster overviews on your searches.</span><button class="ax-btn" data-a="signin">Sign in</button></div>';
    } else if (ax.state === 'error') {
      card.innerHTML = head + '<div class="ax-err">' + esc(errText(ax.err)) + ' <button class="ax-ib" data-a="redo">Try again</button></div>';
    } else {
      const long = !ax.deep && ax.reply.length > 520 && !ax.expanded && !ax.qa.length;
      card.innerHTML = head + '<div class="ax-body">' + md(ax.reply) + '</div>' +
        (long ? '<button class="ax-more" data-a="more">Show more</button>' : '') +
        ax.qa.map(x => '<div class="ax-qa"><div class="ax-q">' + esc(x.q) + '</div>' + (x.a == null ? skel() : '<div class="ax-body" style="padding:0">' + (x.err ? '<p>' + esc(errText(x.err)) + '</p>' : md(x.a)) + '</div>') + '</div>').join('') +
        '<form class="ax-foot"><input placeholder="Ask a follow-up" maxlength="500"><button class="ax-btn ghost" type="submit">Ask</button></form>' +
        '<div class="ax-note">Aster can be wrong · check important info · auto overviews ' + (pref('auto', 'on') === 'on' ? 'on · <button class="ax-ib" data-a="autooff" style="height:auto;padding:0;font:inherit;text-decoration:underline">turn off</button>' : 'off · <button class="ax-ib" data-a="autoon" style="height:auto;padding:0;font:inherit;text-decoration:underline">turn on</button>') + '</div>';
      card.classList.toggle('clamped', long);
      const f = card.querySelector('.ax-foot');
      f.onsubmit = e => {
        e.preventDefault(); const v = f.querySelector('input').value.trim(); if (!v) return;
        const item = { q: v, a: null }; ax.qa.push(item); paintOverview(t);
        const ctx = ('Follow-up question: ' + v + '\nAnswer briefly using the search results; cite like [1].\n\nThe original search was "' + t.q + '" and you answered:\n' + ax.reply).slice(0, 1500);
        ask(ctx, pageFor(t)).then(r => { item.a = r.reply || ''; item.err = r.reply ? null : r.error; paintOverview(t); });
      };
    }
    card.onclick = e => {
      const c = e.target.closest('.ax-cite');
      if (c) { const r = ((t.res && t.res.results) || [])[+c.dataset.n - 1]; if (r) openUrl(r.url); return; }
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'go' || a === 'redo') runOverview(t);
      else if (a === 'signin') { const s = q$('#signin'); if (s) s.click(); }
      else if (a === 'simpler' || a === 'deeper') {
        const v = a === 'simpler' ? 'Explain that more simply' : 'Go into more detail';
        const item = { q: v, a: null }; ax.qa.push(item); paintOverview(t);
        const m = (a === 'simpler' ? 'Rewrite your answer in plain, simple words a 12-year-old would follow. Keep the [n] citations.' : 'Give a fuller answer with more detail and context, up to 250 words, using the search results. Keep the [n] citations.') + '\n\nThe search was "' + t.q + '" and you answered:\n' + ax.reply;
        ask(m.slice(0, 1500), pageFor(t)).then(r => { item.a = r.reply || ''; item.err = r.reply ? null : r.error; paintOverview(t); });
      }
      else if (a === 'more') { ax.expanded = true; paintOverview(t); }
      else if (a === 'copy') { try { navigator.clipboard.writeText(ax.reply); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); } catch (_) {} }
      else if (a === 'autooff' || a === 'autoon') { setPref('auto', a === 'autoon' ? 'on' : 'off'); paintOverview(t); }
    };
  }

  if (typeof draw === 'function') {
    const origDraw = draw;
    window.draw = draw = function (t) {
      origDraw.apply(this, arguments);
      try {
        if (!t || t.id !== active || t.mode !== 'search') return;
        const r = t.res || {};
        if (r.loading || r.failed || !r.results || !r.results.length) return;
        if ((t.page || 1) !== 1) return;
        if (t.ax && t.ax.q === t.q) return paintOverview(t);
        if (t.axAsk === t.q || (!t.priv && pref('auto', 'on') === 'on' && looksLikeQuestion(t.q))) runOverview(t);
        else paintOverview(t);
      } catch (_) {}
    };
  }

  // ── 2. Aster side panel: ask about the page you're on
  const stage = q$('#stage');
  const panel = document.createElement('aside'); panel.id = 'asterPanel'; panel.setAttribute('aria-label', 'Aster');
  panel.innerHTML = '<div class="axp-head"><img src="' + LOGO + '" alt=""><b>Aster</b><span class="axp-site"></span><button class="ax-ib" data-p="clear" title="New conversation">Clear</button><button class="ax-ib" data-p="close" title="Close (Ctrl+J)" aria-label="Close">✕</button></div>' +
    '<div class="axp-log"></div><div class="axp-in"><form><textarea rows="1" placeholder="Ask about this page…" maxlength="1500"></textarea><button class="axp-send" type="submit" aria-label="Send"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg></button></form><div class="axp-ctx">Aster reads this page only when you ask</div></div>';
  if (stage) { const mail = q$('#mail'); stage.insertBefore(panel, mail || null); }
  const log = panel.querySelector('.axp-log'), ta = panel.querySelector('textarea'), form = panel.querySelector('form'), send = panel.querySelector('.axp-send');
  const chats = new Map(); // tab id → [{role, text}]

  function pageKind(t) { return !t ? 'none' : t.mode === 'web' && t.wv ? 'web' : t.mode === 'search' ? 'search' : 'none'; }
  async function readPage(t) {
    const k = pageKind(t);
    if (k === 'search') return { page: pageFor(t), sel: '' };
    if (k !== 'web') return { page: null, sel: '' };
    let text = '', sel = '';
    try {
      const o = await t.wv.executeJavaScript('(()=>{const s=String(getSelection()||"").trim().slice(0,3000);const m=document.querySelector("article,main,[role=main]");const b=(m&&m.innerText.length>400?m:document.body);return {s,t:(b?b.innerText:"").replace(/\\n{3,}/g,"\\n\\n").slice(0,14000)}})()');
      text = o.t || ''; sel = o.s || '';
    } catch (_) {}
    let title = t.title || ''; try { title = t.wv.getTitle() || title; } catch (_) {}
    let url = t.url || ''; try { url = t.wv.getURL() || url; } catch (_) {}
    return { page: { title, url, text }, sel };
  }

  function paintPanel() {
    const t = curTab(); const k = pageKind(t);
    let site = 'No page open';
    if (k === 'web') { try { site = new URL(t.wv.getURL() || t.url).hostname.replace(/^www\./, ''); } catch (_) { site = t.url || ''; } }
    else if (k === 'search') site = 'Search: ' + t.q;
    panel.querySelector('.axp-site').textContent = site;
    const msgs = (t && chats.get(t.id)) || [];
    if (!msgs.length) {
      const can = k !== 'none';
      log.innerHTML = '<div class="axp-empty"><h4>' + (can ? 'Ask about this page' : 'Ask Aster anything') + '</h4>' +
        (can ? 'Aster can summarize it, pull out the key points, or answer questions about it. Select text on the page first to ask about just that part.' : 'Open a page to ask about it, or ask a general question below.') +
        '<div class="axp-chips">' + (can ? '<button data-c="sum">Summarize</button><button data-c="key">Key points</button><button data-c="simple">Explain simply</button><button data-c="sel">Explain selection</button><button data-c="tr">Translate</button><button data-c="todo">Dates and to-dos</button>' : '') + '<button data-c="cmp">Compare open tabs</button>' + '</div></div>';
    } else {
      log.innerHTML = msgs.map(m => m.role === 'me' ? '<div class="axp-msg me">' + esc(m.text) + '</div>'
        : m.role === 'wait' ? '<div class="axp-msg ai">' + skel() + '</div>'
        : m.role === 'err' ? '<div class="axp-msg err">' + esc(m.text) + (m.text.indexOf('Sign in') === 0 ? ' <button class="ax-ib" data-c="signin" style="text-decoration:underline">Sign in</button>' : '') + '</div>'
        : '<div class="axp-msg ai">' + md(m.text) + '</div>').join('');
      log.scrollTop = log.scrollHeight;
    }
    ta.placeholder = k === 'none' ? 'Ask Aster…' : 'Ask about this page…';
  }

  const PRESET = {
    sum: ['Summarize this page', 'Summarize this page in 3–5 sentences. Lead with what it is about and the main takeaway.'],
    key: ['Key points', 'List the key points of this page as 4–7 short bullets.'],
    simple: ['Explain simply', 'Explain what this page says in plain, simple words, like to a curious 12-year-old. Keep it short.'],
    sel: ['Explain the selected text', null],
    tr: ['Translate this page', 'Translate the main content of this page into ' + (navigator.language && !/^en/i.test(navigator.language) ? new Intl.DisplayNames(['en'], { type: 'language' }).of(navigator.language.split('-')[0]) : 'English') + '. If it is already in that language, translate it into French instead. Keep it readable; skip menus and footers.'],
    todo: ['Find dates and to-dos', 'List any dates, deadlines, prices, addresses and things I need to do from this page, as short bullets. Say "Nothing like that here" if there are none.'],
    cmp: ['Compare my open tabs', 'tabs']
  };
  let busy = false;
  async function submit(label, prompt) {
    const t = curTab(); if (busy) return;
    const key = t ? t.id : 0; const msgs = chats.get(key) || []; chats.set(key, msgs);
    busy = true; send.disabled = true;
    let { page, sel } = await readPage(t);
    if (prompt === 'tabs') {
      const web = tabs.filter(x => !x.priv && x.mode === 'web' && x.wv).slice(0, 5);
      if (web.length < 2) { msgs.push({ role: 'err', text: 'Open at least two pages (not private) to compare them.' }); busy = false; send.disabled = false; return paintPanel(); }
      const parts = [];
      for (let i = 0; i < web.length; i++) { const r = await readPage(web[i]); if (r.page) parts.push('[Tab ' + (i + 1) + '] ' + r.page.title + '\n' + r.page.url + '\n' + String(r.page.text).slice(0, Math.floor(13000 / web.length) - 200)); }
      page = { title: 'Open tabs in Ember', url: 'https://ember.lareon.org/tabs', text: parts.join('\n\n') };
      prompt = 'Compare these ' + parts.length + ' open tabs for me. Say what each one is in a line, then how they differ and which is best for what. If they are products, compare price and features. Be brief.';
      sel = '';
    }
    if (prompt === null) {
      if (!sel) { msgs.push({ role: 'err', text: 'Select some text on the page first, then tap Explain selection.' }); busy = false; send.disabled = false; return paintPanel(); }
      prompt = 'Explain this part of the page in plain words, with any context needed:\n"""' + sel + '"""';
      label = 'Explain: “' + (sel.length > 90 ? sel.slice(0, 90) + '…' : sel) + '”';
    } else if (sel && !PRESET_LABELS.has(label)) {
      prompt = prompt + '\n\n(The user has this text selected on the page: """' + sel.slice(0, 1500) + '""")';
    }
    const hist = msgs.filter(m => m.role === 'me' || m.role === 'ai').slice(-6).map(m => (m.role === 'me' ? 'User: ' : 'Aster: ') + m.text).join('\n');
    msgs.push({ role: 'me', text: label }, { role: 'wait' }); paintPanel();
    // the server keeps only the first 1500 characters, so the question goes first and older turns after it
    let message = (page ? '' : '(No web page is open.) ') + prompt;
    if (hist) message += '\n\nEarlier in this conversation:\n' + hist.slice(-(1450 - message.length));
    const r = await ask(message.slice(0, 1500), page || { title: '', url: '', text: '' });
    msgs.pop(); msgs.push(r.reply ? { role: 'ai', text: r.reply } : { role: 'err', text: errText(r.error) });
    busy = false; send.disabled = false; if (curTab() === t) paintPanel();
  }
  const PRESET_LABELS = new Set(Object.values(PRESET).map(p => p[0]));

  log.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    if (b.dataset.c === 'signin') { const s = q$('#signin'); if (s) s.click(); return; }
    const p = PRESET[b.dataset.c]; if (p) submit(p[0], p[1]);
  });
  form.onsubmit = e => { e.preventDefault(); const v = ta.value.trim(); if (!v) return; ta.value = ''; ta.style.height = ''; submit(v, v); };
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
  panel.querySelector('.axp-head').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    if (b.dataset.p === 'close') togglePanel(false);
    else { const t = curTab(); chats.delete(t ? t.id : 0); paintPanel(); }
  });

  // toolbar button
  const btn = document.createElement('button'); btn.id = 'asterbtn'; btn.title = 'Ask Aster about this page (Ctrl+J)';
  btn.innerHTML = '<img src="' + LOGO + '" alt="">Aster';
  const mailBtn = q$('#mailbtn'); if (mailBtn) mailBtn.parentNode.insertBefore(btn, mailBtn);
  function togglePanel(open) {
    open = open == null ? !panel.classList.contains('open') : open;
    if (open) { const m = q$('#mail'); if (m && m.classList.contains('open') && mailBtn) mailBtn.click(); paintPanel(); }
    panel.classList.toggle('open', open); btn.classList.toggle('on', open);
    if (open) setTimeout(() => ta.focus(), 60);
  }
  btn.onclick = () => togglePanel();
  if (mailBtn) mailBtn.addEventListener('click', () => { if (q$('#mail') && q$('#mail').classList.contains('open')) togglePanel(false); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'j' || e.key === 'J')) { e.preventDefault(); togglePanel(); } });
  // keep the panel in step with the tab you're looking at
  if (typeof select === 'function') { const os = select; window.select = select = function () { const r = os.apply(this, arguments); if (panel.classList.contains('open')) paintPanel(); return r; }; }

  // ── 3. small UI touches
  const ico = d => '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const add = q$('#add'), addp = q$('#addp'), lib = q$('#libbtn');
  if (add) add.innerHTML = ico('<path d="M8 3v10M3 8h10"/>') + 'New tab';
  if (addp) addp.innerHTML = ico('<path d="M2.5 9.5h11M4 9.5 5.2 4h5.6L12 9.5"/><circle cx="5" cy="12" r="1.6"/><circle cx="11" cy="12" r="1.6"/>') + 'Private tab';
  if (lib) lib.innerHTML = ico('<path d="M3 2.5v11M6 2.5v11M9 3l3.5 10.2"/>') + 'Library';
  const links = q$('#start .links');
  if (links) {
    const dots = { 'mail.lareon.org': '#ff8a3d', 'lareon.org': '#a35cf5', 'aster.lareon.org': '#ffc24a', 'cove.lareon.org': '#35d6c0', 'verse.lareon.org': '#ff7a6a' };
    [['https://aster.lareon.org/', 'Aster'], ['https://cove.lareon.org/app', 'Cove'], ['https://verse.lareon.org/app', 'Verse']].forEach(([u, n]) => {
      const b = document.createElement('button'); b.dataset.go = u; b.textContent = n; b.onclick = () => go(u); links.insertBefore(b, links.children[1] || null);
    });
    links.querySelectorAll('button').forEach(b => {
      let h = ''; try { h = new URL(b.dataset.go).hostname; } catch (_) {}
      if (b.classList.contains('primary')) b.textContent = 'Fledge';
      const d = document.createElement('span'); d.className = 'dot'; d.style.background = dots[h] || '#8c879c'; b.prepend(d);
    });
  }
  const start = q$('#start');
  if (start && !start.querySelector('.hint')) {
    const mac = /Mac/i.test(navigator.platform); const k = mac ? '⌘' : 'Ctrl';
    const h = document.createElement('div'); h.className = 'hint';
    h.innerHTML = '<kbd>' + k + '</kbd><kbd>J</kbd> ask Aster about any page &nbsp;·&nbsp; <kbd>' + k + '</kbd><kbd>T</kbd> new tab';
    start.append(h);
  }
  window.EmberAster = { toggle: togglePanel };
})();
