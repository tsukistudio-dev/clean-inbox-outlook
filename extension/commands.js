window.CI = window.CI || {};
/* Clean Inbox 3.5.16 - one command layer for every ribbon control.
   Every Gmail action goes through this file so the ribbon, the menus and the
   keyboard all run the same code against the same target. Nothing here clicks a
   button that is merely nearby: the target is resolved first (checked rows, else
   the conversation open in the reading pane), then that item's own control is
   pressed. */
(function () {
  'use strict';

  const vis = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  /* Gmail's own handlers accept a full pointer sequence; a bare .click() is ignored. */
  const press = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const o = {
      bubbles: true, cancelable: true, view: window, button: 0,
      clientX: r.x + (r.width || 2) / 2, clientY: r.y + (r.height || 2) / 2
    };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(t => {
      try {
        el.dispatchEvent(t.indexOf('pointer') === 0 ? new PointerEvent(t, o) : new MouseEvent(t, o));
      } catch (e) { /* keep going: one bad event type must not stop the rest */ }
    });
    return true;
  };

  /* ---------- targets ---------- */
  const pane = () => [...document.querySelectorAll('div.Nu.S3.aZ6')].find(p => p.getBoundingClientRect().width > 40) || null;
  const rows = () => [...document.querySelectorAll('tr.zA')];
  const isChecked = r => !!r && (r.classList.contains('x7') || (r.querySelector('[role=checkbox][aria-checked="true"]') ? true : false));
  const checkedRows = () => rows().filter(isChecked);
  const openRow = () => {
    const bySel = rows().find(r => r.classList.contains('aqw'));
    if (bySel) return bySel;
    /* Gmail drops the aqw class on the row in some states; fall back to the row
       whose subject is the conversation shown in the reading pane. */
    const p = pane();
    const subj = p ? ((p.querySelector('h2') || {}).innerText || '').trim() : '';
    if (!subj) return null;
    return rows().find(r => ((r.querySelector('.bog') || {}).innerText || '').trim() === subj) || null;
  };
  const targetRows = () => {
    const c = checkedRows();
    if (c.length) return c;
    const o = openRow();
    return o ? [o] : [];
  };
  const hasMessage = () => {
    const p = pane();
    if (!p) return false;
    return !!(p.querySelector('h2') || p.querySelector('div.a3s, .adn, .ii.gt'));
  };
  const canAct = () => hasMessage() || checkedRows().length > 0;

  const rowBtn = (row, names) => {
    for (const n of names) {
      const b = row.querySelector('[data-tooltip="' + n + '"]');
      if (b) return b;
    }
    return null;
  };
  const tbBtn = name => document.querySelector('div[gh="mtb"] [data-tooltip="' + name + '"]')
    || [...document.querySelectorAll('div[gh="tm"] [data-tooltip="' + name + '"]')][0] || null;
  const checkbox = row => row.querySelector('[data-tooltip="Select"], [role=checkbox]');

  /* Select the target rows only for the few actions Gmail offers nowhere else,
     then put the selection back the way the user had it. */
  const withSelection = (name, keepSelection) => {
    const t = targetRows();
    if (!t.length) return { ok: false, why: 'Select a message first' };
    const added = t.filter(r => !isChecked(r));
    added.forEach(r => { const cb = checkbox(r); if (cb) press(cb); });
    const btn = tbBtn(name);
    if (!btn) return { ok: false, why: 'Gmail has no ' + name + ' control in this view' };
    const fire = () => {
      press(btn);
      /* A menu (Move to / labels) closes the moment the selection changes, so the
         temporary selection is only cleared for actions that finish by themselves. */
      if (added.length && !keepSelection) setTimeout(() => {
        added.forEach(r => { if (isChecked(r)) { const cb = checkbox(r); if (cb) press(cb); } });
      }, 900);
    };
    if (added.length) setTimeout(fire, 200); else fire();
    return { ok: true };
  };

  /* ---------- response commands (the ones that were broken) ---------- */
  /* Gmail puts Reply / Reply to all / Forward at the foot of every message in the
     conversation. Use the footer of the message the reading pane is showing -
     the last expanded one - which is what Gmail's own toolbar acts on. */
  const footerFor = (label, allowHidden) => {
    const p = pane();
    if (!p) return null;
    const footers = [...p.querySelectorAll('.amn')].filter(a => a.children.length && (allowHidden || a.getBoundingClientRect().height > 0));
    const cls = { reply: 'bkH', 'reply to all': 'bkI', forward: 'bkG' }[label];
    for (let i = footers.length - 1; i >= 0; i--) {
      const link = [...footers[i].querySelectorAll('span[role="link"], span.ams')]
        .find(s => (s.innerText || '').trim().toLowerCase() === label)
        || (cls ? footers[i].querySelector('span.ams.' + cls) : null);
      if (link) return link;
    }
    return null;
  };
  const expandAll = () => {
    const p = pane();
    const b = p && [...p.querySelectorAll('[aria-label="Expand all"], [data-tooltip="Expand all"]')].find(vis);
    if (b) { press(b); return true; }
    return false;
  };
  const respond = label => {
    let link = footerFor(label);
    /* Gmail only offers "Reply to all" when the message it would answer has more
       than one recipient; on a single-recipient message Reply all is Reply. */
    if (!link && label === 'reply to all') link = footerFor('reply');
    if (link) { press(link); return { ok: true }; }
    /* Collapsed conversation: Gmail hides the per-message footers until the
       messages are expanded. Expand, then use the last message's footer - the
       same message Gmail's own Reply all acts on. */
    if (expandAll()) {
      /* the footers are rendered a moment after the messages expand: poll for them */
      let tries = 0;
      const look = () => {
        const l2 = footerFor(label, true) || (label === 'reply to all' ? footerFor('reply', true) : null);
        if (l2) { press(l2); return; }
        if (++tries < 10) setTimeout(look, 300);
      };
      setTimeout(look, 300);
      return { ok: true };
    }
    const hidden = footerFor(label, true);
    if (hidden) { press(hidden); return { ok: true }; }
    return { ok: false, why: 'Open a message first' };
  };

  /* ---------- row actions ---------- */
  const rowAction = names => {
    const t = targetRows();
    if (!t.length) return { ok: false, why: 'Select a message first' };
    let ok = false;
    t.forEach(r => { const b = rowBtn(r, names); if (b && press(b)) ok = true; });
    return ok ? { ok: true } : { ok: false, why: 'Gmail has no ' + names[0] + ' control for this item' };
  };

  const MAP = {
    reply: () => respond('reply'),
    replyAll: () => respond('reply to all'),
    forward: () => respond('forward'),

    delete: () => rowAction(['Delete']),
    archive: () => rowAction(['Archive']),
    unread: () => rowAction(['Mark as unread', 'Mark as read']),
    star: () => rowAction(['Not starred', 'Starred']),
    snooze: () => rowAction(['Snooze']),
    spam: () => withSelection('Report spam'),
    moveTo: () => withSelection('Move to', true),
    labels: () => withSelection('Move to', true),
    refresh: () => {
      const b = tbBtn('Refresh');
      if (b && press(b)) return { ok: true };
      location.reload();
      return { ok: true };
    },
    print: () => {
      const p = pane();
      const b = p && [...p.querySelectorAll('[aria-label="Print all"], [data-tooltip="Print all"], [aria-label="Print"]')].find(vis);
      if (b && press(b)) return { ok: true };
      window.print();
      return { ok: true };
    }
  };

  /* Commands that need an open message or a checked row. */
  const NEEDS_TARGET = new Set(['reply', 'replyAll', 'forward', 'delete', 'archive', 'unread', 'star', 'snooze', 'spam', 'moveTo', 'labels', 'print']);

  /* ---------- ribbon state ---------- */
  CI.syncCmdState = () => {
    const on = canAct();
    document.querySelectorAll('#ci-ribbon [data-cmd]').forEach(b => {
      const id = b.dataset.cmd;
      if (!NEEDS_TARGET.has(id)) return;
      if (!b.dataset.tip) b.dataset.tip = b.title || '';
      b.disabled = !on;
      b.setAttribute('aria-disabled', on ? 'false' : 'true');
      b.title = on ? b.dataset.tip : b.dataset.tip.replace(/\s*\(.*\)$/, '') + ' - select a message first';
    });
  };

  const flash = (btn, why) => {
    if (!btn) return;
    if (!btn.dataset.tip) btn.dataset.tip = btn.title || '';
    btn.classList.add('ci-unavail');
    btn.title = why || 'Not available here';
    setTimeout(() => {
      btn.classList.remove('ci-unavail');
      if (btn.dataset.tip) btn.title = btn.dataset.tip;
    }, 1600);
  };

  /* ---------- the single entry point ---------- */
  CI.runCmd = (id, btn) => {
    const fn = MAP[id];
    if (!fn) return false;
    const res = fn();
    if (res && res.ok === false) flash(btn, res.why);
    return true;
  };
  CI.cmdState = { hasMessage, canAct, targetRows, press, pane, openRow };
})();
