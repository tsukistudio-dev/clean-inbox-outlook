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
    root.dataset.ciRibbon = S.ribbonMode === 'full' ? 'expanded' : S.ribbonMode;
    root.dataset.ciAvatars = S.showAvatars === false ? 'off' : 'on';
    root.dataset.ciPreviews = S.showPreviews === false ? 'off' : 'on';
    body.classList.toggle('ci-nofolders', !!S.folderPaneCollapsed);
    root.dataset.ciAuto = S.autoWidths ? 'on' : 'off';
    const fs = (S.fonts && S.fonts.ui && S.fonts.ui.size) || 13;
    root.style.setProperty('--ci-fs', fs + 'px');
    root.style.setProperty('--ci-fs-sm', Math.max(11, fs - 1) + 'px');
    root.style.setProperty('--ci-fs-xs', Math.max(10.5, fs - 2) + 'px');
    CI.applyWidths();
    CI.renderRibbon();
    CI.placeListDivider();
    CI.applyGrouping();
    CI.updateEmpty();
  };

  /* pane widths: follow the window until the user drags a divider or types a number */
  CI.effWidths = () => {
    const vw = window.innerWidth || 1440;
    if (!S.autoWidths) return { folder: S.widths.folder, list: S.widths.list };
    return {
      folder: Math.round(Math.max(190, Math.min(280, vw * 0.15))),
      list: Math.round(Math.max(300, Math.min(720, vw * 0.36)))
    };
  };
  CI.applyWidths = () => {
    const w = CI.effWidths();
    root.style.setProperty('--ci-folder-w', w.folder + 'px');
    root.style.setProperty('--ci-list-w', w.list + 'px');
  };
  let wTimer = 0;
  window.addEventListener('resize', () => {
    if (!S.autoWidths) return;
    clearTimeout(wTimer);
    wTimer = setTimeout(() => { CI.applyWidths(); CI.placeListDivider(); }, 120);
  });

  /* ---------- commands ---------- */
  const gmail = (names) => CI.click(CI.gmailButton(names));
  const cmd = {
    compose: () => CI.click(CI.gmailButton(CI.SEL.buttons.compose)),
    composeMenu: (btn) => CI.menu(btn, [
      { cmd: 'compose', icon: 'compose', label: 'New mail' },
      { cmd: 'composePopout', icon: 'mailopen', label: 'New mail in a separate window' }
    ]),
    composePopout: () => { window.open('https://mail.google.com/mail/u/0/?view=cm&fs=1&tf=1', '_blank', 'width=1100,height=780'); },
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
    ribbonCycle: () => { S.ribbonMode = { expanded: 'simplified', simplified: 'collapsed', collapsed: 'expanded', full: 'simplified' }[S.ribbonMode] || 'expanded'; CI.saveSettings(); },
    resetView: () => { S.density = 'comfortable'; S.readingPane = 'right'; S.theme = 'light'; S.autoWidths = true; S.widths = { folder: 216, list: 360 }; S.folderPaneCollapsed = false; CI.saveSettings(); },
    resetAll: () => { if (confirm('Reset all Clean Inbox settings?')) { Object.assign(S, JSON.parse(JSON.stringify(CI.DEFAULTS))); CI.saveSettings(); } },
    about: () => alert('Clean Inbox for Gmail 3.4.0 by Tsuki Studio.\nAn independent product. Not affiliated with Microsoft or Google.'),
    shortcuts: () => alert('Gmail keyboard shortcuts must be enabled in Gmail settings. Press ? in Gmail for the list.'),
    /* Every Gmail action runs through CI.runCmd (commands.js) so the ribbon, the
       menus and the keyboard always target the same message. */
    print: (b) => CI.runCmd('print', b),
    star: (b) => CI.runCmd('star', b),
    unread: (b) => CI.runCmd('unread', b),
    delete: (b) => CI.runCmd('delete', b),
    archive: (b) => CI.runCmd('archive', b),
    spam: (b) => CI.runCmd('spam', b),
    moveTo: (b) => CI.runCmd('moveTo', b),
    labels: (b) => CI.runCmd('labels', b),
    snooze: (b) => CI.runCmd('snooze', b),
    reply: (b) => CI.runCmd('reply', b),
    replyAll: (b) => CI.runCmd('replyAll', b),
    forward: (b) => CI.runCmd('forward', b),
    refresh: (b) => CI.runCmd('refresh', b),
    restoreGmail: () => {
      S.enabled = false; CI.saveSettings();
      const b = document.createElement('button'); b.id = 'ci-restore'; b.textContent = 'Back to the Clean Inbox layout';
      b.onclick = () => { S.enabled = true; CI.saveSettings(); b.remove(); };
      document.body.appendChild(b);
    }
  };
  CI.cmd = cmd;

  /* ---------- settings dialog ---------- */
  CI.openSettings = () => {
    let d = document.getElementById('ci-settings');
    if (d) { d.remove(); return; }
    d = document.createElement('div'); d.id = 'ci-settings';
    const opt = (v, t, cur) => '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + t + '</option>';
    const fontRow = (k, label) => {
      const c = S.fonts.compose[k];
      return '<div class="row"><label>' + label + '</label><input type="text" data-k="' + k + '" data-f="family" list="ci-fonts" value="' + c.family + '">' +
        '<input type="number" step="0.5" min="1" style="flex:0 0 70px" data-k="' + k + '" data-f="size" value="' + c.size + '"><span style="font-size:11px;color:#6e6a68">pt</span></div>';
    };
    CI.setHTML(d,
      '<h3>Settings</h3>' +
      '<h4>Appearance</h4>' +
      '<div class="row"><label>Theme</label><select data-set="theme">' + opt('light', 'Light', S.theme) + opt('dark', 'Dark', S.theme) + '</select></div>' +
      '<div class="row"><label>Ribbon</label><select data-set="ribbonMode">' + opt('expanded', 'Expanded', S.ribbonMode) + opt('simplified', 'Simplified', S.ribbonMode) + opt('collapsed', 'Collapsed', S.ribbonMode) + '</select></div>' +
      '<div class="row"><label>Message density</label><select data-set="density">' + opt('compact', 'Compact', S.density) + opt('standard', 'Standard', S.density) + opt('comfortable', 'Comfortable', S.density) + '</select></div>' +
      '<div class="row"><label>Interface font size</label><input type="number" min="9" max="18" step="0.5" data-set="uiSize" value="' + S.fonts.ui.size + '"><span style="font-size:11px;color:#6e6a68">px</span></div>' +
      '<h4>Layout</h4>' +
      '<div class="row"><label>Reading pane</label><select data-set="readingPane">' + opt('right', 'Right', S.readingPane) + opt('bottom', 'Bottom', S.readingPane) + '</select></div>' +
      '<div class="row"><label>Folder pane width</label><input type="number" min="160" max="420" step="4" data-w="folder" value="' + CI.effWidths().folder + '"><span style="font-size:11px;color:#6e6a68">px</span></div>' +
      '<div class="row"><label>Message list width</label><input type="number" min="280" max="900" step="4" data-w="list" value="' + CI.effWidths().list + '"><span style="font-size:11px;color:#6e6a68">px</span></div>' +
      '<div class="row"><label>Fit panes to window</label><input type="checkbox" data-b="autoWidths"' + (S.autoWidths ? ' checked' : '') + '></div>' +
      '<div class="row"><label>Sender avatars</label><input type="checkbox" data-b="showAvatars"' + (S.showAvatars === false ? '' : ' checked') + '></div>' +
      '<div class="row"><label>Message previews</label><input type="checkbox" data-b="showPreviews"' + (S.showPreviews === false ? '' : ' checked') + '></div>' +
      '<h4>Compose defaults</h4>' +
      fontRow('new', 'New mail') + fontRow('reply', 'Reply') + fontRow('forward', 'Forward') +
      '<div class="pv" id="ci-pv">The quick brown fox jumps over the lazy dog. ذهب الولد إلى المدرسة 123</div>' +
      '<div class="foot"><button id="ci-local">Load installed fonts</button><button id="ci-close">Close</button></div>');
    document.body.appendChild(d);
    CI.fontDatalist();
    const pv = () => { const c = S.fonts.compose.new; const el = d.querySelector('#ci-pv'); if (el) el.setAttribute('style', CI.styleFor(c)); };
    pv();
    d.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.k) { S.fonts.compose[t.dataset.k][t.dataset.f] = t.dataset.f === 'size' ? parseFloat(t.value) : t.value; CI.saveSettings(); pv(); return; }
      if (t.dataset.b) { S[t.dataset.b] = t.checked; CI.saveSettings(); return; }
      if (t.dataset.w) { S.autoWidths = false; S.widths[t.dataset.w] = parseInt(t.value, 10) || S.widths[t.dataset.w]; CI.saveSettings(); return; }
      if (t.dataset.set === 'uiSize') { S.fonts.ui.size = parseFloat(t.value) || 13; CI.saveSettings(); return; }
      if (t.dataset.set) { S[t.dataset.set] = t.value; CI.saveSettings(); }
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
  CI.openFontDialog = CI.openSettings;

  /* ---------- global clicks ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]');
    if (b) {
      const rib = document.getElementById('ci-ribbon');
      if (rib && S.ribbonMode === 'collapsed' && rib.classList.contains('ci-peek') && b.closest('#ci-body')) setTimeout(() => rib.classList.remove('ci-peek'), 180);
      const fn = cmd[b.dataset.cmd];
      if (fn) { e.preventDefault(); return fn(b, e); }
      if (CI.runCmd(b.dataset.cmd, b)) { e.preventDefault(); return; }
    }
    const t = e.target.closest('#ci-tabs [data-tab]');
    if (t) {
      const same = (S.ribbonTab || 'home') === t.dataset.tab;
      S.ribbonTab = t.dataset.tab; CI.saveSettings();
      const rib = document.getElementById('ci-ribbon');
      if (rib && S.ribbonMode === 'collapsed') {
        const peek = rib.classList.contains('ci-peek');
        rib.classList.toggle('ci-peek', same ? !peek : true);
      }
    }
    // any click outside the ribbon dismisses a collapsed-mode peek
    const rp = document.getElementById('ci-ribbon');
    if (rp && rp.classList.contains('ci-peek') && !e.target.closest('#ci-ribbon')) rp.classList.remove('ci-peek');
  });
  document.addEventListener('change', e => {
    const s = e.target.closest('select[data-set]');
    if (s) { S[s.dataset.set] = s.value; CI.saveSettings(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const rp = document.getElementById('ci-ribbon');
      if (rp && rp.classList.contains('ci-peek')) rp.classList.remove('ci-peek');
    }
    if (e.target.id === 'ci-q' && e.key === 'Enter') {
      const q = e.target.value.trim();
      /* Gmail's own search form ignores a scripted submit; its search route is reliable. */
      if (q) location.hash = '#search/' + encodeURIComponent(q);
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
        S.autoWidths = false;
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
      S.autoWidths = false;
      S.widths.folder = Math.max(160, Math.min(420, ev.clientX - 48));
      CI.applySettings();
    });
  };

  /* ---------- decoration: avatars, folders, list text ---------- */
  const COLORS = ['#8764b8', '#0f7b6c', '#c239b3', '#ca5010', '#0f6cbd', '#986f0b', '#4f6bed', '#5c2d91'];
  CI.decorate = () => {
    // message avatars
    document.querySelectorAll(CI.SEL.row).forEach(r => {
      let nm = ((r.querySelector('td.yX .zF, td.yX .yP, td.yX .bA4') || {}).textContent || '').trim();
      if (!nm) { const cell = r.querySelector('td.yX'); nm = (cell ? (cell.innerText || cell.textContent || '') : '').trim(); }
      nm = nm.replace(/^to:\s*/i, '').trim();
      const subj = ((r.querySelector('td.a4W .bog') || {}).textContent || '').trim();
      const sig = nm + '|' + subj;
      const old = r.querySelector('.ci-av');
      if (old && old.dataset.sig === sig) return;
      if (old) old.remove();
      const a = document.createElement('span'); a.className = 'ci-av'; a.dataset.sig = sig;
      a.textContent = nm.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
      let h = 0; for (const c of nm) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      a.style.background = COLORS[h % COLORS.length];
      r.appendChild(a);
    });
    document.querySelectorAll(CI.SEL.row).forEach(r => {
      const sel = r.classList.contains('x7') || r.classList.contains('aqw') || r.getAttribute('aria-selected') === 'true';
      r.classList.toggle('ci-sel', sel);
    });
    // snippet: strip Gmail's leading " - " separator
    document.querySelectorAll(CI.SEL.row + ' .y2').forEach(y => {
      const t = (y.textContent || '').replace(/^[\s\u00a0]*[-–—][\s\u00a0]*/, '').replace(/\s+/g, ' ').trim();
      if (y.dataset.ciSnip !== t) y.dataset.ciSnip = t;
    });
    // folder names
    const REN = { Inbox: 'Inbox', Starred: 'Favorites', Sent: 'Sent Items', Drafts: 'Drafts', Spam: 'Junk Email', Trash: 'Deleted Items', Bin: 'Deleted Items', 'All Mail': 'Archive', Scheduled: 'Scheduled', Snoozed: 'Snoozed' };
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
      // Gmail-only rows (Important view, label management): hide the whole row, not just the link
      if (/^#(imp|subscriptions|settings\/labels)$/.test((a.getAttribute('href') || '').replace(/^.*?(?=#)/, '')) || a.classList.contains('CK')) {
        const row = a.closest('div.TO') || a.closest('.nU, .CL') || a.parentElement;
        if (row && row.style.display !== 'none') row.style.display = 'none';
        return;
      }
      if (!a.querySelector('.ci-folder-ico')) {
        let ico = null;
        for (const [re, name] of CI.FOLDER_ICONS) { if (re.test(label)) { ico = name; break; } }
        if (ico) { const s = document.createElement('span'); s.className = 'ci-folder-ico'; CI.setHTML(s, CI.icon(ico)); a.insertBefore(s, a.firstChild); }
      }
    });
  };

  /* ---------- folder list: expand Gmail's "More" once so the Outlook folders are visible ---------- */
  CI.expandFolders = () => {
    const nav = document.querySelector('div[role=navigation]');
    if (!nav) return;
    if (nav.querySelector('a[href$="#trash"]')) { nav.classList.add('ci-folders-expanded'); return; }
    const more = nav.querySelector('.J-Ke.n4.ah9');
    if (!more) return;
    const r0 = more.getBoundingClientRect();
    const r = (r0.width && r0.height) ? r0 : more.parentElement.getBoundingClientRect();
    const opt = { bubbles: true, cancelable: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, button: 0 };
    more.dispatchEvent(new PointerEvent('pointerdown', opt));
    more.dispatchEvent(new MouseEvent('mousedown', opt));
    more.dispatchEvent(new PointerEvent('pointerup', opt));
    more.dispatchEvent(new MouseEvent('mouseup', opt));
    more.dispatchEvent(new MouseEvent('click', opt));
    setTimeout(() => { if (nav.querySelector('a[href$="#trash"]')) nav.classList.add('ci-folders-expanded'); }, 600);
  };

  /* ---------- reading-pane empty state ---------- */
  CI.updateEmpty = () => {
    // Gmail keeps one reading pane per mailbox view; only the visible one matters.
    const panes = [...document.querySelectorAll('div.Nu.S3.aZ6')].filter(p => p.getBoundingClientRect().width > 40);
    if (!panes.length) return;
    const composing = !!document.querySelector('.M9.ci-cw');
    panes.forEach(pane => {
      const hasMsg = !!pane.querySelector('h2') || !!pane.querySelector('div.a3s, .adn, .ii.gt');
      const empty = !hasMsg && !composing && CI.settings.readingPane !== 'off';
      let node = pane.querySelector('#ci-empty');
      if (!node) { node = CI.emptyNode(); pane.appendChild(node); }
      pane.classList.toggle('ci-isempty', empty);
    });
    document.querySelectorAll('div.Nu.S3.aZ6').forEach(p => {
      if (panes.includes(p)) return;
      const n = p.querySelector('#ci-empty'); if (n) n.remove();
      p.classList.remove('ci-isempty');
    });
  };

  /* ---------- Gmail leftovers ---------- */
  /* When a composer is open the application ribbon becomes the compose ribbon. */
  CI.setComposeMode = () => {
    const host = document.getElementById('ci-ribbon');
    if (!host) return;
    const dlgs = [...document.querySelectorAll('.M9.ci-cw')].filter(d => d.getBoundingClientRect().width > 200);
    const dlg = dlgs[dlgs.length - 1];
    if (dlg) {
      const rib = dlg.querySelector('.ci-cw-ribbon');
      if (rib && rib.parentElement !== host) {
        host.appendChild(rib);
        if (CI.cw && CI.cw.layout) setTimeout(() => { try { CI.cw.layout(dlg); } catch (e) {} }, 60);
      }
      document.body.classList.add('ci-compose-mode');
      document.documentElement.setAttribute('data-ci-compose', '1');
      if (CI.cw && CI.cw.fit) setTimeout(() => { try { CI.cw.fit(dlg); } catch (e) {} }, 140);
    } else {
      document.body.classList.remove('ci-compose-mode');
      document.documentElement.removeAttribute('data-ci-compose');
      [...host.querySelectorAll('.ci-cw-ribbon')].forEach(n => n.remove());
    }
  };

  CI.tidy = () => {
    // Gmail's minimized/docked composers must not float over our workspace.
    document.querySelectorAll('.M9:not(.ci-cw)').forEach(d => {
      const r = d.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.height < 120) d.style.display = 'none';
    });
  };

  /* ---------- continuous loading ----------
     Gmail's list arrives in pages of 50. When the list is scrolled to its end,
     bring in the next page and put the list back at the top so reading carries on. */
  let autoLoadAt = 0;
  CI.advanceList = () => {
    const older = [...document.querySelectorAll('[data-tooltip="Older"]')].find(b => b.getBoundingClientRect().height > 0);
    if (!older || older.getAttribute('aria-disabled') === 'true') return false;
    CI.cmdState.press(older);
    const c = [...document.querySelectorAll('div.Nu.tf.aZ6')].find(e => e.scrollHeight > e.clientHeight + 40);
    if (c) setTimeout(() => { c.scrollTop = 0; }, 450);
    return true;
  };
  document.addEventListener('scroll', e => {
    const c = e.target;
    if (!c || c.nodeType !== 1 || !/\baZ6\b/.test(c.className || '') || /\bS3\b/.test(c.className || '')) return;
    if (Date.now() - autoLoadAt < 1800) return;
    if (c.scrollHeight - (c.scrollTop + c.clientHeight) > 48) return;
    autoLoadAt = Date.now();
    setTimeout(() => { try { CI.advanceList(); } catch (err) {} }, 120);
  }, true);

  /* ---------- observers ---------- */
  let pending = false;
  const scan = () => {
    pending = false;
    CI.expandFolders();
    CI.syncCmdState();
    CI.decorate();
    CI.syncComposeHit();
    CI.applyGrouping();
    CI.updateEmpty();
    CI.setComposeMode();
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
  CI.expandFolders();
  CI.decorate();
  CI.syncComposeHit();
  CI.applySettings();
  CI.updateEmpty();
  CI.syncCmdState();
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
