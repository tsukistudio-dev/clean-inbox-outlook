(async function () {
  'use strict';
  await CI.loadSettings();
  const S = CI.settings;
  CI.applySettings = () => {
    const b = document.body, r = document.documentElement;
    b.classList.toggle('ci-on', !!S.enabled);
    r.dataset.ciTheme = S.theme; r.dataset.ciDensity = S.density; r.dataset.ciPane = S.readingPane;
    r.dataset.ciRibbon = S.ribbonMode; b.classList.toggle('ci-nofolders', !!S.folderPaneCollapsed);
    r.style.setProperty('--ci-folder-w', S.widths.folder + 'px'); r.style.setProperty('--ci-list-w', S.widths.list + 'px');
    r.style.setProperty('--ci-ui-font', `'${S.fonts.ui.family}', 'Segoe UI', system-ui, sans-serif`);
    r.style.setProperty('--ci-ui-size', S.fonts.ui.size + 'pt');
    CI.renderRibbon && CI.renderRibbon();
    CI.applyGrouping && CI.applyGrouping();
  };
  const cmd = {
    compose: () => CI.click(CI.gmailButton(CI.SEL.buttons.compose)),
    toggleGrouping: () => { S.grouping = !S.grouping; CI.saveSettings(); },
    toggleFolders: () => { S.folderPaneCollapsed = !S.folderPaneCollapsed; CI.saveSettings(); },
    ribbonCycle: () => { S.ribbonMode = {full: 'simplified', simplified: 'collapsed', collapsed: 'full'}[S.ribbonMode]; CI.saveSettings(); },
    restoreGmail: () => { S.enabled = false; CI.saveSettings(); const b = document.createElement('button'); b.id = 'ci-restore'; b.textContent = 'Back to Outlook style'; b.onclick = () => { S.enabled = true; CI.saveSettings(); b.remove(); }; document.body.appendChild(b); },
    resetView: () => { S.density = 'comfortable'; S.readingPane = 'right'; S.theme = 'light'; S.widths = {folder: 220, list: 380}; S.folderPaneCollapsed = false; CI.saveSettings(); },
    resetAll: () => { if (confirm('Reset all Clean Inbox settings?')) { Object.assign(S, JSON.parse(JSON.stringify(CI.DEFAULTS))); CI.saveSettings(); } },
    about: () => alert('Clean Inbox for Gmail 3.0.0 by Tsuki Studio. Independent product, not affiliated with Microsoft or Google.'),
    shortcuts: () => alert('Gmail keyboard shortcuts must be enabled in Gmail settings. Press ? in Gmail for the list.'),
    help: () => cmd.about(),
    print: () => window.print(),
    star: () => CI.click(CI.gmailButton(['Star', 'Add star'])),
    fontDialog: () => CI.openFontDialog(),
    focused: () => { const t = document.querySelector('div[role=tablist] [role=tab]'); if (t) CI.click(t); document.querySelectorAll('#ci-focus button').forEach(b => b.classList.toggle('ci-active', b.dataset.cmd === 'focused')); },
    other: () => { const t = [...document.querySelectorAll('div[role=tablist] [role=tab]')][1]; if (t) CI.click(t); document.querySelectorAll('#ci-focus button').forEach(b => b.classList.toggle('ci-active', b.dataset.cmd === 'other')); },
    quickSteps: () => alert('Quick Steps are not built yet.'), sweep: () => alert('Sweep is not built yet.'), pin: () => alert('Pin is not built yet.'), undo: () => CI.click(CI.gmailButton(['Undo']))
  };
  CI.openFontDialog = () => {
    let d = document.getElementById('ci-fontdlg'); if (d) { d.remove(); return; }
    d = document.createElement('div'); d.id = 'ci-fontdlg';
    const row = (k, label) => { const c = S.fonts.compose[k]; return `<div class="r"><b>${label}</b><input data-k="${k}" data-f="family" list="ci-fonts" value="${c.family}"><input data-k="${k}" data-f="size" type="number" step="0.5" min="1" value="${c.size}"> pt <input data-k="${k}" data-f="color" type="color" value="${c.color}"></div>`; };
    CI.setHTML(d, `<h3>Fonts</h3><p>Default compose fonts (applied to the outgoing message body)</p>${row('new', 'New mail')}${row('reply', 'Reply')}${row('forward', 'Forward')}<div class="pv" id="ci-pv">The quick brown fox / ذهب الولد إلى المدرسة 123</div><button id="ci-local">Load installed fonts</button> <button id="ci-close">Close</button>`);
    document.body.appendChild(d); CI.fontDatalist();
    const pv = () => { const c = S.fonts.compose.new; d.querySelector('#ci-pv').setAttribute('style', CI.styleFor(c)); }; pv();
    d.addEventListener('change', e => { const t = e.target; if (!t.dataset.k) return; S.fonts.compose[t.dataset.k][t.dataset.f] = t.dataset.f === 'size' ? parseFloat(t.value) : t.value; CI.saveSettings(); pv(); });
    d.querySelector('#ci-close').onclick = () => d.remove();
    d.querySelector('#ci-local').onclick = async () => { try { const l = await CI.queryInstalledFonts(); if (!l) return alert('Local font list is not available in this browser. Type a font name instead.'); const dl = document.getElementById('ci-fonts'); l.forEach(f => { const o = document.createElement('option'); o.value = f; dl.appendChild(o); }); } catch (e) { alert('Permission denied. Type a font name instead.'); } };
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]'); if (b && cmd[b.dataset.cmd]) return cmd[b.dataset.cmd]();
    if (b) { const ok = CI.click(CI.gmailButton(CI.SEL.buttons[b.dataset.cmd] || [])); if (!ok) b.classList.add('ci-unavail'), b.title += ' (select a message first)'; return; }
    const t = e.target.closest('#ci-tabs [data-tab]'); if (t) { S.ribbonTab = t.dataset.tab; CI.saveSettings(); }
  });
  document.addEventListener('change', e => { const s = e.target.closest('select[data-set]'); if (s) { S[s.dataset.set] = s.value; CI.saveSettings(); } });
  document.addEventListener('keydown', e => { if (e.target.id === 'ci-q' && e.key === 'Enter') {
    const g = document.querySelector('input[name="q"]'); if (g) { g.value = e.target.value; g.dispatchEvent(new Event('input', {bubbles: true})); g.form && g.form.requestSubmit ? g.form.requestSubmit() : g.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', keyCode: 13, bubbles: true})); } else location.hash = '#search/' + encodeURIComponent(e.target.value); } });
  // Pane dividers
  document.addEventListener('mousedown', e => { const d = e.target.closest('.ci-div'); if (!d) return; const which = d.dataset.div, x0 = e.clientX, w0 = S.widths[which];
    const mv = ev => { S.widths[which] = Math.max(120, Math.min(900, w0 + ev.clientX - x0)); CI.applySettings(); };
    const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); CI.saveSettings(); };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); e.preventDefault(); });
  // Compose windows (Gmail renders them dynamically). One cheap observer, throttled.
  let pending = false;
  CI.syncComposeHit = () => {
    const ours = document.querySelector('.ci-new');
    const g = document.querySelector('[gh="cm"]');
    if (!ours || !g) return;
    const r = ours.getBoundingClientRect();
    if (!r.width || !r.height) return;
    g.style.position = 'fixed'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
    g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    g.style.margin = '0'; g.style.padding = '0'; g.style.opacity = '0';
    g.style.display = 'block'; g.style.pointerEvents = 'auto'; g.style.zIndex = '2147483001';
  };
  const scan = () => { pending = false; CI.decorate(); CI.syncComposeHit(); CI.applyGrouping(); document.querySelectorAll(CI.SEL.composeDialog).forEach(CI.applyComposeDefaults); if (CI.cw && CI.cw.start) CI.cw.start(); };
  new MutationObserver(() => { if (!pending) { pending = true; setTimeout(scan, 150); } }).observe(document.body, {childList: true, subtree: true});
  CI.decorate = () => {
    const COLORS = ['#8764b8', '#0f7b6c', '#c239b3', '#ca5010', '#0f6cbd', '#986f0b', '#4f6bed'];
    document.querySelectorAll(CI.SEL.row).forEach(r => { if (r.querySelector('.ci-av')) return; const nm = ((r.querySelector('.yW, .yX') || {}).textContent || '?').trim();
      const a = document.createElement('span'); a.className = 'ci-av'; a.textContent = nm.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
      let h = 0; for (const c of nm) h = (h * 31 + c.charCodeAt(0)) >>> 0; a.style.background = COLORS[h % COLORS.length]; r.appendChild(a); });
    document.querySelectorAll(CI.SEL.row + ' .y2').forEach(y => { const t = (y.textContent || '').replace(/^[\s\u00a0]*-[\s\u00a0]*/, ''); if (y.dataset.ciSnip !== t) y.dataset.ciSnip = t; });
    const k = document.querySelector('div[role=main] div.aKh'); if (k && CI.focusEl && !k.contains(CI.focusEl)) { CI.focusEl.style.display = ''; k.appendChild(CI.focusEl); }
    const REN = {Inbox: 'Inbox', Starred: 'Favorites', Sent: 'Sent Items', Drafts: 'Drafts', Spam: 'Junk Email', Trash: 'Deleted Items'};
    document.querySelectorAll('div[role=navigation] a').forEach(a => { const k = (a.textContent || '').replace(/[0-9]/g, '').trim(); if (REN[k]) { if (a.dataset.ciName === REN[k] && (a.textContent || '').trim() === REN[k]) return; a.dataset.ciName = REN[k]; a.classList.add('ci-ren');
        const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); let tn;
        while ((tn = w.nextNode())) { if (tn.nodeValue.trim() === k) { tn.nodeValue = REN[k]; break; } }
        const al = a.getAttribute('aria-label'); if (al && al.indexOf(k) === 0) a.setAttribute('aria-label', REN[k] + al.slice(k.length)); } });
  };
  CI.fontDatalist(); CI.buildChrome(); CI.decorate(); CI.syncComposeHit(); CI.applySettings();
  window.addEventListener('resize', () => CI.syncComposeHit());
  setInterval(() => { try { CI.syncComposeHit(); } catch (e) {} }, 1500);
  CI.ready = true;
})();
