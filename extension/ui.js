window.CI = window.CI || {};
// Original inline SVG icons (simple geometric shapes drawn for this project).
CI.icon = (name) => {
  const p = {
    mail: 'M3 6h18v12H3zM3 6l9 7 9-7', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', people: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-3 3-5 6-5s6 2 6 5M17 8a2.5 2.5 0 110 5M17 15c2.5 0 4 1.5 4 4',
    tasks: 'M5 12l4 4 10-10', notes: 'M5 4h14v16H5zM8 9h8M8 13h8', files: 'M3 6h7l2 2h9v11H3z', gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M3 12h3M18 12h3',
    newmail: 'M3 6h18v12H3zM3 6l9 7 9-7M19 2v6M16 5h6', del: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', archive: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4', junk: 'M12 3a9 9 0 100 18 9 9 0 000-18zM6 6l12 12',
    reply: 'M10 8L4 13l6 5M4 13h10a6 6 0 016 6', replyall: 'M8 8L2 13l6 5M12 8l-6 5 6 5M8 13h8a5 5 0 015 5', fwd: 'M14 8l6 5-6 5M20 13H10a6 6 0 00-6 6',
    move: 'M3 6h7l2 2h9v11H3zM9 13h8M14 10l3 3-3 3', unread: 'M3 6h18v12H3zM3 6l9 7 9-7', flag: 'M6 3v18M6 4h12l-3 4 3 4H6', pin: 'M9 3h6l-1 7 3 3H7l3-3zM12 13v8',
    snooze: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v5l3 2', print: 'M7 9V3h10v6M5 9h14v8H5zM7 14h10v7H7z', refresh: 'M20 12a8 8 0 11-3-6M20 4v5h-5', undo: 'M9 8L4 13l5 5M4 13h10a6 6 0 010 8',
    search: 'M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l5 5', help: 'M12 3a9 9 0 100 18 9 9 0 000-18zM10 9a2 2 0 114 0c0 2-2 2-2 4M12 16v1', cat: 'M4 4h8l8 8-8 8-8-8z', chevron: 'M8 10l4 4 4-4',
    inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h6l1 2h4l1-2h6', draft: 'M5 20l1-5L17 4l3 3L9 18z', sent: 'M3 12l18-8-6 17-4-7z', star: 'M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z', all: 'M3 7h18v10H3zM3 11h18', menu: 'M4 7h16M4 12h16M4 17h16', bolt: 'M13 3L6 13h5l-1 8 7-10h-5z', broom: 'M14 4l6 6M4 20l7-9 4 4-9 7z'
  }[name] || 'M4 4h16v16H4z';
  return `<svg class="ci-i" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
};
CI.btn = (id, label, icon, big) => `<button class="ci-btn${big ? ' ci-big' : ''}" data-cmd="${id}" title="${label}">${CI.icon(icon)}<span>${label}</span></button>`;

CI.ribbonHTML = (tab) => {
  const ib = (id, label, icon, chev) => `<button class="ci-ib" data-cmd="${id}" title="${label}" aria-label="${label}">${CI.icon(icon)}${chev ? CI.icon('chevron').replace('ci-i"', 'ci-i ci-chev"') : ''}</button>`;
  const sep = '<span class="ci-sep"></span>';
  if (tab === 'home') return `<div class="ci-split"><button class="ci-new" data-cmd="compose">${CI.icon('newmail')}<span>New mail</span></button><button class="ci-newdd" data-cmd="compose" title="New mail options">${CI.icon('chevron')}</button></div>` +
    ib('delete', 'Delete', 'del') + ib('archive', 'Archive', 'archive') + ib('spam', 'Report', 'junk', 1) + ib('sweep', 'Sweep', 'broom') + ib('moveTo', 'Move to', 'move', 1) + sep +
    ib('reply', 'Reply', 'reply') + ib('replyAll', 'Reply all', 'replyall') + ib('forward', 'Forward', 'fwd', 1) + sep +
    `<button class="ci-qs" data-cmd="quickSteps">${CI.icon('bolt')}<span>Quick steps</span>${CI.icon('chevron')}</button>` + sep +
    `<button class="ci-ru" data-cmd="unread">${CI.icon('unread')}<span>Read/Unread</span></button>` + ib('labels', 'Categorize', 'cat', 1) + ib('star', 'Flag', 'flag', 1) + ib('pin', 'Pin', 'pin') + ib('snooze', 'Snooze', 'snooze', 1) + ib('undo', 'Undo', 'undo') + sep + ib('print', 'Print', 'print') + ib('refresh', 'Refresh', 'refresh');
  if (tab === 'view') return `<label class="ci-sel">Reading pane <select data-set="readingPane"><option value="right">Right</option><option value="bottom">Bottom</option><option value="off">Off</option></select></label>` +
    `<label class="ci-sel">Density <select data-set="density"><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>` +
    `<label class="ci-sel">Theme <select data-set="theme"><option value="light">Light</option><option value="dark">Dark</option></select></label>` + sep +
    ib('toggleFolders', 'Folder pane', 'files') + ib('toggleGrouping', 'Group by date', 'cal') + ib('fontDialog', 'Fonts', 'gear') + sep + ib('resetView', 'Reset view', 'refresh') + ib('restoreGmail', 'Original Gmail', 'undo');
  return ib('shortcuts', 'Shortcuts', 'help') + ib('about', 'Version', 'help') + ib('resetAll', 'Reset settings', 'refresh');
};

CI.buildChrome = () => {
  if (document.getElementById('ci-root')) return;
  const root = document.createElement('div'); root.id = 'ci-root';
  root.innerHTML = `
  <div id="ci-appbar"><div class="ci-brand"><span class="ci-logo"></span>Clean Inbox</div>
    <div class="ci-search">${CI.icon('search')}<input id="ci-q" placeholder="Search" aria-label="Search"></div>
    <div class="ci-spacer"></div><button class="ci-ab" data-cmd="fontDialog" title="Settings">${CI.icon('gear')}</button><button class="ci-ab" data-cmd="help" title="Help">${CI.icon('help')}</button></div>
  <div id="ci-rail">
    <a class="ci-rail-i ci-active" href="https://mail.google.com/mail/" title="Mail">${CI.icon('mail')}</a>
    <a class="ci-rail-i" href="https://calendar.google.com/" target="_blank" rel="noopener" title="Calendar (Google Calendar)">${CI.icon('cal')}</a>
    <a class="ci-rail-i" href="https://contacts.google.com/" target="_blank" rel="noopener" title="People (Google Contacts)">${CI.icon('people')}</a>
    <a class="ci-rail-i" href="https://tasks.google.com/" target="_blank" rel="noopener" title="Tasks (Google Tasks)">${CI.icon('tasks')}</a>
    <a class="ci-rail-i" href="https://keep.google.com/" target="_blank" rel="noopener" title="Notes (Google Keep)">${CI.icon('notes')}</a>
    <a class="ci-rail-i" href="https://drive.google.com/" target="_blank" rel="noopener" title="Files (Google Drive)">${CI.icon('files')}</a>
  </div>
  <div id="ci-ribbon"><div id="ci-tabs"><button id="ci-ham" data-cmd="toggleFolders" title="Toggle folder pane">${CI.icon('menu')}</button>
    <button data-tab="home">Home</button><button data-tab="view">View</button><button data-tab="help">Help</button></div>
    <div id="ci-body"></div><button id="ci-collapse" data-cmd="ribbonCycle" title="Ribbon display options">${CI.icon('chevron')}</button></div>
  <div id="ci-focus"><button data-cmd="focused" class="ci-active">Focused</button><button data-cmd="other">Other</button></div>
  <div id="ci-dividers"><div class="ci-div" data-div="folder"></div></div>`;
  document.body.appendChild(root);
};
CI.renderRibbon = () => {
  const s = CI.settings;
  const body = document.getElementById('ci-body'); if (!body) return;
  body.innerHTML = CI.ribbonHTML(s.ribbonTab);
  body.querySelectorAll('select[data-set]').forEach(sel => { sel.value = s[sel.dataset.set]; });
  document.querySelectorAll('#ci-tabs [data-tab]').forEach(b => b.classList.toggle('ci-active', b.dataset.tab === s.ribbonTab));
};
