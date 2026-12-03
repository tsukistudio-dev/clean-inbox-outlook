(async function () {
  'use strict';
  await CI.loadSettings();
  const S = CI.settings, root = document.documentElement, body = document.body;

  /* ---------- settings -> CSS ---------- */
  CI.applySettings = () => {
    body.classList.toggle('ci-on', !!S.enabled);
    root.dataset.ciTheme = S.theme;
    root.dataset.ciDensity = S.density;
    root.dataset.ciPane = S.readingPane;
    root.dataset.ciRibbon = S.ribbonMode;
    body.classList.toggle('ci-nofolders', !!S.folderPaneCollapsed);
    root.style.setProperty('--ci-folder-w', S.widths.folder + 'px');
    root.style.setProperty('--ci-list-w', S.widths.list + 'px');
    CI.renderRibbon();
    CI.placeListDivider();
    CI.applyGrouping();
    CI.updateEmpty();
  };

  /* ---------- commands ---------- */
  const gmail = (names) => CI.click(CI.gmailButton(names));
  const cmd = {
    compose: () => CI.click(CI.gmailButton(CI.SEL.buttons.compose)),
    composeMenu: (btn) => CI.menu(btn, [
      { cmd: 'compose', icon: 'compose', label: 'New mail' },
      { cmd: 'composePopout', icon: 'mailopen', label: 'New mail in a separate window' }
    ]),
    composePopout: () => { CI.click(CI.gmailButton(CI.SEL.buttons.compose)); setTimeout(() => { const d = document.querySelector('.M9.ci-cw'); if (d) CI.cw.cmd.popout(d); }, 900); },
    settings: () => CI.openFontDialog(),
    fontDialog: () => CI.openFontDialog(),
    help: (btn) => CI.menu(btn, [
      { cmd: 'about', icon: 'help', label: 'About Clean Inbox' },
      { cmd: 'shortcuts', icon: 'help', label: 'Keyboard shortcuts' },
      '-',
      { cmd: 'resetAll', icon: 'refresh', label: 'Reset all settings' }
    ]),
    account: () => CI.click(document.querySelector('header[role=banner] a[aria-label^="Google Account"], header[role=banner] [aria-label^="Google Account"]')),
    find: () => { const q = document.getElementById('ci-q'); if (q) { q.focus(); q.select(); } },
    toggleFolders: () => { S.folderPaneCollapsed = !S.folderPaneCollapsed; CI.saveSettings(); },
    toggleGrouping: () => { S.grouping = !S.grouping; CI.saveSettings(); },
    ribbonCycle: () => { S.ribbonMode = { full: 'simplified', simplified: 'collapsed', collapsed: 'full' }[S.ribbonMode]; CI.saveSettings(); },
    resetView: () => { S.density = 'comfortable'; S.readingPane = 'right'; S.theme = 'light'; S.widths = { folder: 248, list: 520 }; S.folderPaneCollapsed = false; CI.saveSettings(); },
    resetAll: () => { if (confirm('Reset all Clean Inbox settings?')) { Object.assign(S, JSON.parse(JSON.stringify(CI.DEFAULTS))); CI.saveSettings(); } },
    about: () => alert('Clean Inbox for Gmail 3.4.0 by Tsuki Studio.\nAn independent product. Not affiliated with Microsoft or Google.'),
    shortcuts: () => alert('Gmail keyboard shortcuts must be enabled in Gmail settings. Press ? in Gmail for the list.'),
    print: () => window.print(),
    star: () => gmail(CI.SEL.buttons.star),
    unread: () => gmail(CI.SEL.buttons.unread),
    delete: () => gmail(CI.SEL.buttons.delete),
    archive: () => gmail(CI.SEL.buttons.archive),
    spam: () => gmail(CI.SEL.buttons.spam),
    moveTo: () => gmail(CI.SEL.buttons.moveTo),
    labels: () => gmail(CI.SEL.buttons.labels),
    snooze: () => gmail(CI.SEL.buttons.snooze),
    reply: () => gmail(CI.SEL.buttons.reply),
    replyAll: () => gmail(CI.SEL.buttons.replyAll),
    forward: () => gmail(CI.SEL.buttons.forward),
    refresh: () => gmail(CI.SEL.buttons.refresh),
    restoreGmail: () => {
      S.enabled = false; CI.saveSettings();
      const b = document.createElement('button'); b.id = 'ci-restore'; b.textContent = 'Back to the Clean Inbox layout';
      b.onclick = () => { S.enabled = true; CI.saveSettings(); b.remove(); };
      document.body.appendChild(b);
    }
  };
  CI.cmd = cmd;

  /* ---------- settings dialog (compose fonts) ---------- */
  CI.openFontDialog = () => {
    let d = document.getElementById('ci-fontdlg');
    if (d) { d.remove(); return; }
    d = document.createElement('div'); d.id = 'ci-fontdlg';
    const row = (k, label) => {
      const c = S.fonts.compose[k];
      return '<div class="r"><b>' + label + '</b><input data-k="' + k + '" data-f="family" list="ci-fonts" value="' + c.family + '">' +
        '<input data-k="' + k + '" data-f="size" type="number" step="0.5" min="1" value="' + c.size + '"><span>pt</span>' +
        '<input data-k="' + k + '" data-f="color" type="color" value="' + c.color + '"></div>';
    };
    CI.setHTML(d, '<h3>Compose fonts</h3><p style="margin:0 0 8px;font-size:12px;color:#6e6a68">Defaults for new messages, replies and forwards.</p>' +
      row('new', 'New mail') + row('reply', 'Reply') + row('forward', 'Forward') +
      '<div class="pv" id="ci-pv">The quick brown fox jumps over the lazy dog. ذهب الولد إلى المدرسة 123</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button id="ci-local">Load installed fonts</button><button id="ci-close">Close</button></div>');
    document.body.appendChild(d); CI.fontDatalist();
    const pv = () => { const c = S.fonts.compose.new; const el = d.querySelector('#ci-pv'); if (el) el.setAttribute('style', CI.styleFor(c)); };
    pv();
    d.addEventListener('change', e => {
      const t = e.target; if (!t.dataset.k) return;
      S.fonts.compose[t.dataset.k][t.dataset.f] = t.dataset.f === 'size' ? parseFloat(t.value) : t.value;
      CI.saveSettings(); pv();
    });
    d.querySelector('#ci-close').onclick = () => d.remove();
    d.querySelector('#ci-local').onclick = async () => {
      try {
        const l = await CI.queryInstalledFonts();
        if (!l) return alert('The local font list is not available in this browser. Type a font name instead.');
        const dl = document.getElementById('ci-fonts');
        l.forEach(f => { const o = document.createElement('option'); o.value = f; dl.appendChild(o); });
      } catch (e) { alert('Font list permission denied. Type a font name instead.'); }
    };
  };

  /* ---------- global clicks ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]');
    if (b) {
      const fn = cmd[b.dataset.cmd];
      if (fn) { e.preventDefault(); return fn(b, e); }
      const names = CI.SEL.buttons[b.dataset.cmd];
      if (names) {
        e.preventDefault();
        const ok = gmail(names);
        if (!ok) { b.classList.add('ci-unavail'); b.title = (b.title || '') + ' - select a message first'; }
        return;
      }
    }
    const t = e.target.closest('#ci-tabs [data-tab]');
    if (t) { S.ribbonTab = t.dataset.tab; CI.saveSettings(); }
  });
  document.addEventListener('change', e => {
    const s = e.target.closest('select[data-set]');
    if (s) { S[s.dataset.set] = s.value; CI.saveSettings(); }
  });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'ci-q' && e.key === 'Enter') {
      const g = document.querySelector('input[name="q"]');
      if (g) {
        g.value = e.target.value;
        g.dispatchEvent(new Event('input', { bubbles: true }));
        if (g.form && g.form.requestSubmit) g.form.requestSubmit();
        else g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }));
      } else location.hash = '#search/' + encodeURIComponent(e.target.value);
    }
    if (e.key === 'Escape') CI.closeMenus();
  });

  /* ---------- pane dividers ---------- */
  const drag = (el, which, set) => {
    el.addEventListener('mousedown', e => {
      e.preventDefault(); el.classList.add('ci-dragging');
      const mv = ev => set(ev);
      const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); el.classList.remove('ci-dragging'); CI.saveSettings(); };
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
    });
  };
  CI.placeListDivider = () => {
    let d = document.querySelector('.ci-div[data-div=list]');
    if (!d) {
      d = document.createElement('div'); d.className = 'ci-div'; d.dataset.div = 'list'; d.title = 'Resize message list';
      document.getElementById('ci-root').appendChild(d);
      drag(d, 'list', ev => {
        const main = document.querySelector('div[role=main]'); if (!main) return;
        const left = main.getBoundingClientRect().left;
        S.widths.list = Math.max(280, Math.min(900, ev.clientX - left));
        CI.applySettings();
      });
    }
  };
  CI.bindFolderDivider = () => {
    const d = document.querySelector('.ci-div[data-div=folder]');
    if (!d || d.dataset.bound) return;
    d.dataset.bound = '1';
    drag(d, 'folder', ev => {
      S.widths.folder = Math.max(160, Math.min(420, ev.clientX - 48));
      CI.applySettings();
    });
  };

  /* ---------- decoration: avatars, folders, list text ---------- */
  const COLORS = ['#8764b8', '#0f7b6c', '#c239b3', '#ca5010', '#0f6cbd', '#986f0b', '#4f6bed', '#5c2d91'];
  CI.decorate = () => {
    // message avatars
    document.querySelectorAll(CI.SEL.row).forEach(r => {
      if (r.querySelector('.ci-av')) return;
      const nm = ((r.querySelector('td.yX .zF, td.yX .yP, td.yX .bA4') || {}).textContent || '').trim();
      const a = document.createElement('span'); a.className = 'ci-av';
      a.textContent = nm.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
      let h = 0; for (const c of nm) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      a.style.background = COLORS[h % COLORS.length];
      r.appendChild(a);
    });
    // snippet: strip Gmail's leading " - " separator
    document.querySelectorAll(CI.SEL.row + ' .y2').forEach(y => {
      const t = (y.textContent || '').replace(/^[\s\u00a0]*[-–—][\s\u00a0]*/, '').replace(/\s+/g, ' ').trim();
      if (y.dataset.ciSnip !== t) y.dataset.ciSnip = t;
    });
    // folder names
    const REN = { Inbox: 'Inbox', Starred: 'Favorites', Sent: 'Sent Items', Drafts: 'Drafts', Spam: 'Junk Email', Trash: 'Deleted Items', 'All Mail': 'Archive', Scheduled: 'Scheduled', Snoozed: 'Snoozed' };
    document.querySelectorAll('div[role=navigation] a').forEach(a => {
      const raw = (a.textContent || '').replace(/[0-9]/g, '').trim();
      const want = REN[raw];
      if (want) {
        if (!a.dataset.ciName) {
          const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); let tn;
          while ((tn = w.nextNode())) { if (tn.nodeValue.trim() === raw) { tn.nodeValue = want; break; } }
          const al = a.getAttribute('aria-label');
          if (al && al.indexOf(raw) === 0) a.setAttribute('aria-label', want + al.slice(raw.length));
          a.dataset.ciName = want;
          a.classList.add('ci-ren');
        }
      }
      // folder icon
      const label = a.dataset.ciName || raw;
      if (!a.querySelector('.ci-folder-ico')) {
        let ico = null;
        for (const [re, name] of CI.FOLDER_ICONS) { if (re.test(label)) { ico = name; break; } }
        if (ico) { const s = document.createElement('span'); s.className = 'ci-folder-ico'; CI.setHTML(s, CI.icon(ico)); a.insertBefore(s, a.firstChild); }
      }
    });
  };

  /* ---------- reading-pane empty state ---------- */
  CI.updateEmpty = () => {
    const panes = [...document.querySelectorAll('div.Nu.S3.aZ6')];
    const pane = panes[0];
    if (!pane) return;
    const hasMsg = !!pane.querySelector('div.a3s, .adn, .ii.gt, div[data-message-id]');
    const composing = !!document.querySelector('.M9.ci-cw');
    const empty = !hasMsg && !composing && CI.settings.readingPane !== 'off';
    let node = pane.querySelector('#ci-empty');
    if (!node) { node = CI.emptyNode(); pane.appendChild(node); }
    pane.classList.toggle('ci-isempty', empty);
  };

  /* ---------- Gmail leftovers ---------- */
  CI.tidy = () => {
    // Gmail's minimized/docked composers must not float over our workspace.
    document.querySelectorAll('.M9:not(.ci-cw)').forEach(d => {
      const r = d.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.height < 120) d.style.display = 'none';
    });
  };

  /* ---------- observers ---------- */
  let pending = false;
  const scan = () => {
    pending = false;
    CI.decorate();
    CI.syncComposeHit();
    CI.applyGrouping();
    CI.updateEmpty();
    CI.tidy();
    document.querySelectorAll(CI.SEL.composeDialog).forEach(CI.applyComposeDefaults);
    if (CI.cw && CI.cw.start) CI.cw.start();
  };
  new MutationObserver(() => { if (!pending) { pending = true; setTimeout(scan, 150); } }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', () => { CI.syncComposeHit(); CI.fitRibbon(); CI.updateEmpty(); });

  /* Gmail only opens a composer from a trusted click on its own button. Our New mail
     button sits on top of that button, which stays in the page as an invisible target. */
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

  CI.buildChrome();
  CI.bindFolderDivider();
  CI.decorate();
  CI.syncComposeHit();
  CI.applySettings();
  CI.updateEmpty();
  CI.fontDatalist();
  // account chip label from Gmail's own account button
  const setAcct = () => {
    const a = document.querySelector('header[role=banner] [aria-label^="Google Account"]');
    const m = document.getElementById('ci-acct-mail'), av = document.getElementById('ci-acct-av');
    if (!a || !m) return;
    const label = a.getAttribute('aria-label') || '';
    const email = (label.match(/[\w.+-]+@[\w.-]+/) || [''])[0];
    const name = (label.replace('Google Account:', '').split('(')[0] || '').trim();
    if (email && m.textContent !== email) m.textContent = email;
    if (av && name) av.textContent = name.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  };
  setAcct(); setInterval(setAcct, 4000);
  setInterval(() => { try { CI.syncComposeHit(); } catch (e) {} }, 1500);
  CI.ready = true;
})();
