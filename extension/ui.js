window.CI = window.CI || {};
/* Original inline SVG icons drawn for this project (Fluent-like, 1.5 stroke). */
CI.PATH = {
  mail: 'M3 6.5h18v11H3zM3 6.5l9 6.5 9-6.5', mailopen: 'M3 10l9-6 9 6v9H3zM3 10l9 6 9-6',
  cal: 'M4 6.5h16v13H4zM4 10.5h16M8 3.5v4M16 3.5v4',
  people: 'M9 11.5a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4zM2.5 20c0-3.2 3-5.4 6.5-5.4s6.5 2.2 6.5 5.4M17 8.5a2.6 2.6 0 110 5.2M17.5 14.9c2.3.5 3.9 2.1 3.9 4.3',
  tasks: 'M4 6.5l2 2 3.5-3.5M4 13.5l2 2 3.5-3.5M12.5 7.5h8M12.5 14.5h8',
  notes: 'M5 4.5h14v15H5zM8 9h8M8 13h8M8 16.5h5',
  files: 'M3 6.5h6.5l2 2H21v11H3z',
  gear: 'M10.4 3.3h3.2l.5 2.1 1.9 1.1 2.1-.8 1.6 2.8-1.6 1.5v2l1.6 1.5-1.6 2.8-2.1-.8-1.9 1.1-.5 2.1h-3.2l-.5-2.1-1.9-1.1-2.1.8L4.3 14l1.6-1.5v-2L4.3 9l1.6-2.8 2.1.8 1.9-1.1zM12 9.4a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2z',
  help: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM9.7 9.3a2.4 2.4 0 114.1 1.9c-.9.8-1.8 1.2-1.8 2.5M12 16.6v.1',
  menu: 'M4 7h16M4 12h16M4 17h16', search: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20',
  chev: 'M8 10.5l4 4 4-4', chevDown: 'M6 8.5l4 4 4-4', chevRight: 'M10 8l4 4-4 4', chevLeft: 'M14 8l-4 4 4 4',
  del: 'M5 7h14M9.5 7V4h5v3M7.5 7l.9 13h7.2l.9-13M10.5 10.5v6M13.5 10.5v6',
  archive: 'M3.5 5h17v3.5h-17zM5 8.5V20h14V8.5M10 12.5h4',
  junk: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM6.4 6.4l11.2 11.2',
  broom: 'M14.5 4.5l5 5M4 20l6.5-8.5 4 4L6 20z',
  move: 'M3 6.5h6.5l2 2H21v11H3zM9 14h7M13 11l3 3-3 3',
  reply: 'M9.5 7.5L4 12l5.5 4.5M4 12h9.5a6 6 0 016 6v.5',
  replyAll: 'M8 7.5L2.5 12 8 16.5M12.5 7.5L7 12l5.5 4.5M7 12h7a6 6 0 016 6v.5',
  forward: 'M14.5 7.5L20 12l-5.5 4.5M20 12h-9.5a6 6 0 00-6 6v.5',
  flag: 'M6 3.5v17M6 4.5h11l-2.6 4 2.6 4H6',
  pin: 'M9.5 3.5h5l-.8 6 3.3 3.5H7l3.3-3.5zM12 13v7.5',
  snooze: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4.5l3 2',
  unread: 'M3 6.5h18v11H3zM3 6.5l9 6.5 9-6.5M17.5 3v4M15.5 5h4',
  labels: 'M4 4.5h7l9 9-7 7-9-9zM8 8h.1',
  print: 'M7 9.5V3.5h10v6M5 9.5h14v7H5zM7 14h10v6.5H7z',
  refresh: 'M20 12a8 8 0 11-2.6-5.9M20 3.5v5h-5',
  undo: 'M9.5 8L4 12.5l5.5 4.5M4 12.5h9.5a6 6 0 016 6',
  bolt: 'M13 3L6 13h4.5l-1 8L17 11h-4.5z',
  inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h5.5l1 2h5l1-2H21',
  star: 'M12 3.5l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10l6.1-.9z',
  clock: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM12 7.5V12l3.2 2',
  send: 'M3 12l18-8-6 17-4-7z', draft: 'M5 20l1-4.5L17.5 4 20 6.5 8.5 18z',
  cart: 'M3 4.5h2.5l2.5 10h9l2-7H6M9 19h.1M16 19h.1',
  tag: 'M4 4.5h7l9 9-7 7-9-9z',
  all: 'M3.5 7h17v10h-17zM3.5 11h17',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  compose: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5'
};
CI.icon = (name, cls) => {
  const d = CI.PATH[name] || CI.PATH.mail;
  return '<svg class="ci-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
};

/* ---------- ribbon model ---------- */
CI.RIBBON = {
  home: [
    { id: 'new', label: 'New', pri: 0, html: () => '<div class="ci-split"><button class="ci-new" data-cmd="compose" title="New mail (Ctrl+N)">' + CI.icon('compose') + '<span>New mail</span></button><button class="ci-newdd" data-cmd="composeMenu" aria-label="New mail options">' + CI.icon('chevDown') + '</button></div>' },
    { id: 'delete', label: 'Delete', pri: 1, items: [['delete', 'del', 'Delete (Del)'], ['archive', 'archive', 'Archive'], ['spam', 'junk', 'Junk']] },
    { id: 'respond', label: 'Respond', pri: 1, items: [['reply', 'reply', 'Reply (R)'], ['replyAll', 'replyAll', 'Reply all (A)'], ['forward', 'forward', 'Forward (F)']] },
    { id: 'move', label: 'Move', pri: 3, items: [['moveTo', 'move', 'Move to']] },
    { id: 'tags', label: 'Tags', pri: 2, items: [['unread', 'unread', 'Read / Unread'], ['labels', 'labels', 'Categorize'], ['star', 'flag', 'Flag'], ['snooze', 'snooze', 'Snooze']] },
    { id: 'find', label: 'Find', pri: 7, items: [['find', 'search', 'Search (Ctrl+E)']] },
    { id: 'view', label: 'View', pri: 4, items: [['print', 'print', 'Print'], ['refresh', 'refresh', 'Refresh']] }
  ],
  view: [
    { id: 'layout', label: 'Layout', pri: 0, html: () => '<label class="ci-tb-t" style="gap:6px">Reading pane<select data-set="readingPane" style="height:26px"><option value="right">Right</option><option value="bottom">Bottom</option><option value="off">Off</option></select></label>' },
    { id: 'density', label: 'Density', pri: 1, html: () => '<label class="ci-tb-t" style="gap:6px">Density<select data-set="density" style="height:26px"><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>' },
    { id: 'theme', label: 'Theme', pri: 1, html: () => '<label class="ci-tb-t" style="gap:6px">Theme<select data-set="theme" style="height:26px"><option value="light">Light</option><option value="dark">Dark</option></select></label>' },
    { id: 'panes', label: 'Panes', pri: 2, items: [['toggleFolders', 'files', 'Folder pane'], ['toggleGrouping', 'cal', 'Group by date']] },
    { id: 'fonts', label: 'Fonts', pri: 5, items: [['fontDialog', 'gear', 'Compose fonts']] },
    { id: 'reset', label: 'Reset', pri: 6, items: [['resetView', 'refresh', 'Reset view'], ['restoreGmail', 'undo', 'Original Gmail']] }
  ],
  help: [
    { id: 'about', label: 'About', pri: 0, items: [['about', 'help', 'About Clean Inbox'], ['shortcuts', 'help', 'Keyboard shortcuts'], ['resetAll', 'refresh', 'Reset all settings']] }
  ]
};
CI.ribbonHTML = (tab) => {
  const groups = CI.RIBBON[tab] || CI.RIBBON.home;
  return groups.map(g => {
    let inner = g.html ? g.html() : (g.items || []).map(([cmd, ico, label]) =>
      '<button class="ci-tb" data-cmd="' + cmd + '" title="' + label + '" aria-label="' + label + '">' + CI.icon(ico) + '</button>').join('');
    return '<div class="ci-grp" data-grp="' + g.id + '" data-pri="' + g.pri + '"><div class="ci-grp-b">' + inner + '</div><span class="ci-grp-l">' + g.label + '</span></div>';
  }).join('');
};

/* ---------- menus ---------- */
CI.closeMenus = () => { document.querySelectorAll('.ci-menu').forEach(m => m.remove()); };
CI.menu = (anchor, items) => {
  CI.closeMenus();
  const m = document.createElement('div'); m.className = 'ci-menu';
  items.forEach(it => {
    if (it === '-') { const s = document.createElement('div'); s.className = 'ci-mi-sep'; m.appendChild(s); return; }
    const b = document.createElement('button'); b.type = 'button';
    if (it.cmd) b.dataset.cmd = it.cmd;
    CI.setHTML(b, (it.icon ? CI.icon(it.icon) : '') + '<span>' + it.label + '</span>');
    if (it.fn) b.addEventListener('click', e => { e.preventDefault(); CI.closeMenus(); it.fn(); });
    m.appendChild(b);
  });
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(), mr = m.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - mr.width - 8)) + 'px';
  m.style.top = Math.min(r.bottom + 2, innerHeight - mr.height - 8) + 'px';
  setTimeout(() => document.addEventListener('mousedown', function close(ev) {
    if (m.contains(ev.target)) return;
    m.remove(); document.removeEventListener('mousedown', close, true);
  }, true), 0);
  return m;
};

/* ---------- chrome ---------- */
CI.buildChrome = () => {
  if (document.getElementById('ci-root')) return;
  const root = document.createElement('div'); root.id = 'ci-root';
  CI.setHTML(root, `
  <div id="ci-appbar">
    <button class="ci-ab" id="ci-ham" data-cmd="toggleFolders" title="Folder pane" aria-label="Folder pane">${CI.icon('menu')}</button>
    <div class="ci-brand"><span class="ci-logo"></span><span class="ci-brandname">Clean Inbox</span></div>
    <div class="ci-search">${CI.icon('search', 'ci-i-sm')}<input id="ci-q" placeholder="Search mail" aria-label="Search mail" autocomplete="off"></div>
    <div class="ci-appbar-right">
      <button class="ci-ab" data-cmd="settings" title="Settings" aria-label="Settings">${CI.icon('gear')}</button>
      <button class="ci-ab" data-cmd="help" title="Help" aria-label="Help">${CI.icon('help')}</button>
      <button id="ci-acct" data-cmd="account" title="Account"><span class="ci-avatar" id="ci-acct-av">M</span><span class="ci-acct-mail" id="ci-acct-mail"></span>${CI.icon('chevDown', 'ci-i-sm')}</button>
    </div>
  </div>
  <div id="ci-ribbon">
    <div id="ci-tabs">
      <button class="ci-tab" data-tab="home">Home</button>
      <button class="ci-tab" data-tab="view">View</button>
      <button class="ci-tab" data-tab="help">Help</button>
      <span class="ci-spacer"></span>
      <button class="ci-tab-tool" data-cmd="ribbonCycle" title="Ribbon display options" aria-label="Ribbon display options">${CI.icon('chev', 'ci-i-sm')}</button>
    </div>
    <div id="ci-body"></div>
  </div>
  <div id="ci-rail">
    <a class="ci-rail-i ci-active" href="https://mail.google.com/mail/" title="Mail">${CI.icon('mail')}</a>
    <a class="ci-rail-i" href="https://calendar.google.com/" target="_blank" rel="noopener" title="Calendar (opens Google Calendar)">${CI.icon('cal')}</a>
    <a class="ci-rail-i" href="https://contacts.google.com/" target="_blank" rel="noopener" title="People (opens Google Contacts)">${CI.icon('people')}</a>
    <a class="ci-rail-i" href="https://tasks.google.com/" target="_blank" rel="noopener" title="Tasks (opens Google Tasks)">${CI.icon('tasks')}</a>
    <span class="ci-rail-sep"></span>
    <a class="ci-rail-i" href="https://keep.google.com/" target="_blank" rel="noopener" title="Notes (opens Google Keep)">${CI.icon('notes')}</a>
    <a class="ci-rail-i" href="https://drive.google.com/" target="_blank" rel="noopener" title="Files (opens Google Drive)">${CI.icon('files')}</a>
  </div>
  <div class="ci-div" data-div="folder" title="Resize folder pane"></div>`);
  document.body.appendChild(root);
};

CI.renderRibbon = () => {
  const s = CI.settings, body = document.getElementById('ci-body');
  if (!body) return;
  CI.setHTML(body, CI.ribbonHTML(s.ribbonTab || 'home'));
  body.querySelectorAll('select[data-set]').forEach(sel => { sel.value = s[sel.dataset.set]; });
  document.querySelectorAll('#ci-tabs .ci-tab').forEach(b => b.classList.toggle('ci-active', b.dataset.tab === (s.ribbonTab || 'home')));
  CI.fitRibbon();
};

/* Hide the least important groups first when the ribbon runs out of width. */
CI.fitRibbon = () => {
  const body = document.getElementById('ci-body');
  if (!body) return;
  const old = document.getElementById('ci-more'); if (old) old.remove();
  const groups = [...body.querySelectorAll('.ci-grp')];
  groups.forEach(g => { g.style.display = ''; });
  const hidden = [];
  const overflow = () => body.scrollWidth > body.clientWidth + 1;
  if (overflow()) {
    [...groups].sort((a, b) => (+b.dataset.pri) - (+a.dataset.pri)).forEach(g => {
      if (!overflow()) return;
      if (+g.dataset.pri === 0) return;           // never hide the New mail button
      g.style.display = 'none'; hidden.push(g);
    });
  }
  if (hidden.length) {
    const btn = document.createElement('button');
    btn.id = 'ci-more'; btn.title = 'More commands'; btn.setAttribute('aria-label', 'More commands');
    CI.setHTML(btn, CI.icon('chevDown'));
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const items = [];
      hidden.forEach(g => {
        g.querySelectorAll('[data-cmd]').forEach(b => items.push({ cmd: b.dataset.cmd, icon: null, label: (b.title || b.dataset.cmd).replace(/\s*\(.*\)$/, '') }));
        items.push('-');
      });
      CI.menu(btn, items.slice(0, -1));
    });
    body.appendChild(btn);
  }
};

CI.emptyNode = () => {
  const d = document.createElement('div'); d.id = 'ci-empty';
  CI.setHTML(d, '<div class="ci-empty-ico">' + CI.icon('mailopen') + '</div><h3>Select an item to read</h3><p>Nothing is selected. Pick a message from the list, or start a new one.</p><button data-cmd="compose">New mail</button>');
  return d;
};

/* Folder icons: prepend a matching glyph to Gmail's own folder links. */
CI.FOLDER_ICONS = [
  [/^inbox/i, 'inbox'], [/favorites|starred/i, 'star'], [/snoozed/i, 'clock'], [/sent/i, 'send'],
  [/scheduled/i, 'cal'], [/drafts/i, 'draft'], [/archive|all mail/i, 'archive'], [/junk|spam/i, 'junk'],
  [/deleted|trash|bin/i, 'del'], [/purchases/i, 'cart'], [/^labels/i, 'tag']
];
