window.CI = window.CI || {};
/* Clean Inbox 3.2.0 - New Outlook composition workspace.
   Gmail stays the engine: every control either runs a document command on the real
   editor or presses Gmail's own button. If the shell cannot be built, Gmail's
   composer is left exactly as it was. */

CI.cw = {};
CI.cw.mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
CI.cw.btn = (cls, html, title, fn) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = cls; CI.setHTML(b, html);
  if (title) b.title = title;
  b.addEventListener('mousedown', e => e.preventDefault());
  if (fn) b.addEventListener('click', e => { e.preventDefault(); fn(b, e); });
  return b;
};
CI.cw.find = (root, prefix) => root.querySelector('[aria-label^="' + prefix + '"],[data-tooltip^="' + prefix + '"]');
CI.cw.press = (el) => {
  if (!el) return false;
  try { el.click(); } catch (e) { return false; }
  return true;
};
CI.cw.pressSeq = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const o = { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(t => {
    el.dispatchEvent(t.indexOf('pointer') === 0 ? new PointerEvent(t, o) : new MouseEvent(t, o));
  });
  return true;
};
CI.cw.dlgOf = (el) => el && el.closest ? el.closest('.M9') : null;
CI.cw.body = (dlg) => {
  const list = [...dlg.querySelectorAll('div[aria-label="Message Body"], div.Am.Al')];
  const vis = list.find(e => { const r = e.getBoundingClientRect(); return r.height > 20 && r.width > 100; });
  return vis || list[list.length - 1] || null;
};
CI.cw.focusBody = (dlg) => { const b = CI.cw.body(dlg); if (b) b.focus(); return b; };
CI.cw.range = (dlg) => {
  const body = CI.cw.body(dlg); const sel = window.getSelection();
  if (!body || !sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  return body.contains(r.commonAncestorContainer) ? r : null;
};
CI.cw.blocks = (dlg) => {
  const body = CI.cw.body(dlg); const r = CI.cw.range(dlg);
  if (!body) return [];
  if (!r) return [body];
  const out = [];
  const walk = (n) => {
    if (n.nodeType === 1) {
      const tag = n.tagName;
      if (/^(P|DIV|LI|H[1-6]|BLOCKQUOTE|TD|TH)$/.test(tag)) { out.push(n); return; }
      [...n.childNodes].forEach(walk);
    } else if (n.nodeType === 3 && n.parentElement && body.contains(n.parentElement)) { out.push(n.parentElement); }
  };
  let root = r.commonAncestorContainer;
  if (root.nodeType === 3) root = root.parentElement;
  if (root === body || !body.contains(root)) return [body];
  walk(root);
  return out.length ? out : [root];
};
CI.cw.wrap = (dlg, style) => {
  const r = CI.cw.range(dlg);
  if (!r || r.collapsed) return false;
  const span = document.createElement('span'); span.setAttribute('style', style);
  try { span.appendChild(r.extractContents()); r.insertNode(span); } catch (e) { return false; }
  const s = window.getSelection(); const nr = document.createRange(); nr.selectNodeContents(span); s.removeAllRanges(); s.addRange(nr);
  CI.cw.touch(dlg);
  return true;
};
CI.cw.touch = (dlg) => { const b = CI.cw.body(dlg); if (b) b.dispatchEvent(new Event('input', { bubbles: true })); };
CI.cw.exec = (dlg, cmd, val) => { CI.cw.focusBody(dlg); try { document.execCommand(cmd, false, val == null ? null : val); } catch (e) {} CI.cw.touch(dlg); };

/* ---------- icons (20x20, 1.5 stroke, Fluent-like) ---------- */
CI.cw.P = {
  paste: 'M7 4h6v3H7zM6 6H4v11h12V6h-2', cut: 'M6 4l9 12M14 4L5 16M5 4a2 2 0 100 4 2 2 0 000-4zM15 14a2 2 0 100 4 2 2 0 000-4z',
  copy: 'M7 3h8v10H7zM4 6v11h8', undo: 'M7 8H3V4M3 8a7 7 0 1114 3', redo: 'M13 8h4V4M17 8A7 7 0 103 11',
  bold: 'M6 4h5a3 3 0 010 6H6zM6 10h6a3 3 0 010 6H6z', italic: 'M9 4h6M5 16h6M12 4l-4 12',
  underline: 'M6 4v6a4 4 0 008 0V4M5 17h10', strike: 'M4 10h12M7 6a4 3 0 018 1M13 14a4 3 0 01-8-1',
  color: 'M5 16h10M10 3l5 10H5z', highlight: 'M4 15l3 3 9-9-3-3-9 9zM12 4l4 4',
  ul: 'M4 6h1M4 10h1M4 14h1M8 6h8M8 10h8M8 14h8', ol: 'M4 5h1v4M3 14h3M3 12h3l-3 4h3M8 6h8M8 11h8M8 16h8',
  align: 'M4 5h12M4 9h8M4 13h12M4 17h8', indent: 'M3 5h14M7 9h10M7 13h10M3 17h14M3 9l3 2-3 2z',
  outdent: 'M3 5h14M7 9h10M7 13h10M3 17h14M6 9l-3 2 3 2z',
  ltr: 'M4 5h12M4 9h8M4 13h12M4 17h8', rtl: 'M4 5h12M8 9h8M4 13h12M8 17h8',
  spacing: 'M4 6h12M4 10h12M4 14h12M2 4v12', clear: 'M4 16L16 4M9 4h7v7M4 12v4h4',
  attach: 'M12 6l-6 6a3 3 0 004 4l6-6a4 4 0 00-6-6L5 9', image: 'M3 5h14v10H3zM3 12l4-3 3 3 3-4 4 5',
  table: 'M3 5h14v10H3zM3 9h14M3 13h14M8 5v10M13 5v10', link: 'M8 12l4-4M7 9L5 11a3 3 0 004 4l2-2M13 11l2-2a3 3 0 00-4-4l-2 2',
  signature: 'M3 15c3 0 3-8 6-8s2 6 4 6 2-3 4-3M4 18h12', emoji: 'M10 17a7 7 0 100-14 7 7 0 000 14zM7 9h.01M13 9h.01M7 12a4 3 0 006 0',
  hr: 'M3 10h14M6 6h8M6 14h8', drive: 'M7 3h6l4 7-3 6H6L3 10z', schedule: 'M10 17a7 7 0 100-14 7 7 0 000 14zM10 6v4l3 2',
  lock: 'M6 9V7a4 4 0 018 0v2M4 9h12v8H4z', send: 'M3 10l14-6-4 14-3-5z', popout: 'M11 4h5v5M16 4l-6 6M8 5H4v11h11v-4',
  discard: 'M5 7h10M8 7V4h4v3M7 7l1 11h4l1-11', expand: 'M4 8V4h4M16 12v4h-4M4 4l5 5M16 16l-5-5', chev: 'M6 8l4 4 4-4', font: 'M5 16l4-11 4 11M6.5 12h5',
  more: 'M5 10h.01M10 10h.01M15 10h.01'
};
CI.cwIcon = (name) => '<svg class="ci-i" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + (CI.cw.P[name] || CI.cw.P.more) + '"/></svg>';

/* ---------- commands ---------- */
CI.cw.cmd = {
  paste: async (dlg) => {
    try { const t = await navigator.clipboard.readText(); CI.cw.focusBody(dlg); document.execCommand('insertText', false, t); CI.cw.touch(dlg); }
    catch (e) { CI.cw.toast(dlg, 'Browser blocked clipboard access. Use Ctrl+V.'); }
  },
  cut: (dlg) => CI.cw.exec(dlg, 'cut'), copy: (dlg) => CI.cw.exec(dlg, 'copy'),
  undo: (dlg) => CI.cw.exec(dlg, 'undo'), redo: (dlg) => CI.cw.exec(dlg, 'redo'),
  bold: (dlg) => CI.cw.exec(dlg, 'bold'), italic: (dlg) => CI.cw.exec(dlg, 'italic'),
  underline: (dlg) => CI.cw.exec(dlg, 'underline'), strike: (dlg) => CI.cw.exec(dlg, 'strikeThrough'),
  ul: (dlg) => CI.cw.exec(dlg, 'insertUnorderedList'), ol: (dlg) => CI.cw.exec(dlg, 'insertOrderedList'),
  justifyLeft: (dlg) => CI.cw.exec(dlg, 'justifyLeft'), justifyCenter: (dlg) => CI.cw.exec(dlg, 'justifyCenter'),
  justifyRight: (dlg) => CI.cw.exec(dlg, 'justifyRight'),
  indent: (dlg) => CI.cw.exec(dlg, 'indent'), outdent: (dlg) => CI.cw.exec(dlg, 'outdent'),
  clear: (dlg) => { CI.cw.exec(dlg, 'removeFormat'); },
  dir: (dlg, btn) => {
    const dir = btn.dataset.dir;
    CI.cw.blocks(dlg).forEach(b => { b.setAttribute('dir', dir); b.style.textAlign = dir === 'rtl' ? 'right' : 'left'; });
    CI.cw.touch(dlg);
  },
  spacing: (dlg, btn) => {
    const v = btn.dataset.v;
    CI.cw.blocks(dlg).forEach(b => { b.style.lineHeight = v; });
    CI.cw.touch(dlg);
  },
  hr: (dlg) => CI.cw.exec(dlg, 'insertHTML', '<hr style="border:0;border-top:1px solid #c8c6c4;margin:12px 0">'),
  table: (dlg) => {
    const body = CI.cw.focusBody(dlg); if (!body) return;
    let range = CI.cw.range(dlg);
    if (!range) { range = document.createRange(); range.selectNodeContents(body); range.collapse(false); }
    const tbl = document.createElement('table');
    tbl.setAttribute('style', 'border-collapse:collapse;width:100%;margin:4px 0');
    const tb = document.createElement('tbody');
    for (let r = 0; r < 3; r++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < 3; c++) {
        const td = document.createElement('td');
        td.setAttribute('style', 'border:1px solid #c8c6c4;padding:6px;min-width:60px');
        td.appendChild(document.createElement('br'));
        tr.appendChild(td);
      }
      tb.appendChild(tr);
    }
    tbl.appendChild(tb);
    range.deleteContents();
    range.insertNode(tbl);
    const after = document.createElement('div');
    after.appendChild(document.createElement('br'));
    if (tbl.nextSibling) tbl.parentNode.insertBefore(after, tbl.nextSibling);
    else tbl.parentNode.appendChild(after);
    const sel = window.getSelection();
    const r2 = document.createRange();
    r2.setStart(after, 0); r2.collapse(true);
    sel.removeAllRanges(); sel.addRange(r2);
    CI.cw.touch(dlg);
  },
  attach: (dlg) => {
    const inp = dlg.querySelector('input[type=file]');
    if (inp) inp.click(); else CI.cw.toast(dlg, 'Attach is not available right now.');
  },
  link: (dlg) => {
    const url = window.prompt('Link address', 'https://');
    if (!url || url === 'https://') return;
    CI.cw.focusBody(dlg);
    document.execCommand('createLink', false, url);
    CI.cw.touch(dlg);
  },
  gmail: (dlg, btn) => { const el = CI.cw.find(dlg, btn.dataset.g); if (!CI.cw.press(el)) CI.cw.toast(dlg, 'Gmail control not found: ' + btn.dataset.g); },
  schedule: (dlg) => {
    const bar = dlg.querySelector('div.aDg');
    const chev = bar && [...bar.querySelectorAll('[aria-label]')].find(e => /More send options/i.test(e.getAttribute('aria-label') || ''));
    if (!chev) { CI.cw.toast(dlg, 'Gmail send options are not available right now.'); return; }
    CI.cw.pressSeq(chev);
    let tries = 0;
    const pick = () => {
      const menu = [...document.querySelectorAll('[role=menu].J-M')].filter(e => e.offsetParent && /schedule send/i.test(e.textContent || ''))[0];
      const item = menu && ([...menu.querySelectorAll('[role=menuitem],.J-N')][0] || menu);
      if (item) { CI.cw.pressSeq(item); return; }
      if (++tries < 8) setTimeout(pick, 300); else CI.cw.toast(dlg, 'Gmail did not open its schedule menu.');
    };
    setTimeout(pick, 400);
  },
  signature: (dlg) => {
    const S = CI.cw.SIG();
    if (!S.text.trim()) { CI.cw.toast(dlg, 'No signature saved yet. Add one in the Options tab.'); return; }
    CI.cw.insertTextLines(dlg, S.text);
  },
  emoji: (dlg, btn) => CI.cw.emojiPicker(dlg, btn),
  picture: (dlg) => {
    let inp = dlg.querySelector('input.ci-cw-img');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*'; inp.className = 'ci-cw-img'; inp.style.display = 'none';
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0]; inp.value = '';
        if (!f) return;
        const fr = new FileReader();
        fr.onload = () => {
          CI.cw.focusBody(dlg);
          try { document.execCommand('insertImage', false, String(fr.result)); } catch (e) { CI.cw.toast(dlg, 'Gmail refused the picture.'); return; }
          CI.cw.touch(dlg);
          // Gmail drops inline data: images on send, so attach the file too - the recipient gets it.
          const gfile = dlg.querySelector('input[name=Filedata]') || dlg.querySelector('input[type=file]');
          if (gfile) {
            try {
              const dt = new DataTransfer(); dt.items.add(f); gfile.files = dt.files;
              gfile.dispatchEvent(new Event('change', { bubbles: true }));
              CI.cw.toast(dlg, 'Picture placed inline and attached (Gmail drops inline images on send).');
            } catch (e) { CI.cw.toast(dlg, 'Picture placed inline. Gmail may drop it on send.'); }
          } else CI.cw.toast(dlg, 'Picture placed inline. Gmail may drop it on send.');
        };
        fr.readAsDataURL(f);
      });
      dlg.appendChild(inp);
    }
    inp.click();
  },
  expand: (dlg) => {
    dlg.classList.toggle('ci-cw-expand');
    CI.cw.layout(dlg);
    setTimeout(() => CI.cw.layout(dlg), 120);
  },
  popoutWindow: (dlg) => {
    const addr = new Set();
    dlg.querySelectorAll('[email]').forEach(e => { const v = e.getAttribute('email'); if (v && v.indexOf('@') > 0) addr.add(v); });
    dlg.querySelectorAll('[data-hovercard-id]').forEach(e => { const v = e.getAttribute('data-hovercard-id'); if (v && v.indexOf('@') > 0) addr.add(v); });
    dlg.querySelectorAll('.vR, .afV, .aoD span[title], .fX.aiL span[title]').forEach(e => {
      const t = (e.getAttribute('title') || '') + ' ' + (e.textContent || '');
      const m = t.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
      if (m) addr.add(m[0]);
    });
    const to = [...addr].join(',');
    const suEl = dlg.querySelector('input[name=subjectbox]');
    const ed = dlg.querySelector('.Am.Al.editable') || dlg.querySelector('[contenteditable=true][role=textbox]') || dlg.querySelector('[contenteditable=true]');
    const su = suEl ? suEl.value : '';
    let body = ed ? String(ed.innerText || '').trim() : '';
    const sig = (CI.cw.SIG && CI.cw.SIG().enabled) ? String(CI.cw.SIG().text || '').trim() : '';
    if (sig && body.indexOf(sig) === 0) body = body.slice(sig.length).trim();
    const q = [];
    if (to) q.push('to=' + encodeURIComponent(to));
    if (su) q.push('su=' + encodeURIComponent(su));
    if (body) q.push('body=' + encodeURIComponent(body));
    const url = 'https://mail.google.com/mail/u/0/?view=cm&fs=1&tf=1' + (q.length ? '&' + q.join('&') : '');
    const w = window.open(url, '_blank', 'width=1100,height=780');
    if (!w) { CI.cw.toast(dlg, 'The browser blocked the new window. Allow pop-ups for Gmail and try again.'); return; }
    if (!to && !su && !body) setTimeout(() => { try { CI.cw.cmd.discard(dlg); } catch (e) {} }, 900);
    else CI.cw.toast(dlg, 'Copied into a new window. This draft stays open.');
  },
  discard: (dlg) => { const b = CI.cw.find(dlg, 'Discard draft'); if (!CI.cw.pressSeq(b)) CI.cw.press(b); },
  send: async (dlg) => {
    const ae = document.activeElement;
    if (ae && ae !== document.body && ae.blur) ae.blur();
    await new Promise(r => setTimeout(r, 200));
    const b = CI.cw.find(dlg, 'Send');
    if (!b) { CI.cw.toast(dlg, 'Send is not available right now.'); return; }
    if (!CI.cw.pressSeq(b)) CI.cw.press(b);
    await new Promise(r => setTimeout(r, 1800));
    if (document.body.contains(dlg) && dlg.getBoundingClientRect().height > 140) CI.cw.toast(dlg, 'Gmail did not close the message. Check the recipients and try again.');
  }
};
CI.cw.toast = (dlg, msg) => {
  let t = dlg.querySelector('.ci-cw-toast');
  if (!t) { t = CI.cw.mk('div', 'ci-cw-toast'); dlg.appendChild(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200);
};

/* ---------- signature, emoji, pictures ---------- */
CI.cw.SIG = () => {
  const s = (CI.settings && CI.settings.signature) || {};
  return { text: String(s.text || ''), enabled: s.enabled !== false, onNew: s.onNew !== false, onReply: s.onReply === true };
};
CI.cw.sigNode = () => {
  const t = CI.cw.SIG().text.replace(/\s+$/, '');
  if (!t.trim()) return null;
  const wrap = document.createElement('div');
  wrap.className = 'ci-cw-sig';
  wrap.setAttribute('style', 'font-family:Calibri,Arial,sans-serif;font-size:11pt;margin-top:14px');
  t.split('\n').forEach((ln, i) => { if (i) wrap.appendChild(document.createElement('br')); wrap.appendChild(document.createTextNode(ln)); });
  return wrap;
};
CI.cw.insertAtCaret = (dlg, node) => {
  const body = CI.cw.body(dlg); if (!body) return false;
  const r = CI.cw.range(dlg);
  if (r) {
    r.deleteContents(); r.insertNode(node);
    const nr = document.createRange(); nr.setStartAfter(node); nr.collapse(true);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(nr);
  } else body.appendChild(node);
  CI.cw.touch(dlg);
  return true;
};
CI.cw.insertTextLines = (dlg, text) => {
  const body = CI.cw.body(dlg); if (!body) return false;
  CI.cw.focusBody(dlg);
  const r = document.createRange(); r.selectNodeContents(body); r.collapse(false);
  const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
  document.execCommand('insertLineBreak');
  document.execCommand('insertLineBreak');
  text.replace(/\s+$/, '').split('\n').forEach((ln, i) => {
    if (i) document.execCommand('insertLineBreak');
    if (ln) document.execCommand('insertText', false, ln);
  });
  CI.cw.touch(dlg);
  return true;
};
CI.cw.applySignature = (dlg) => {
  const S = CI.cw.SIG();
  if (!S.enabled || !S.text.trim()) return;
  const kind = CI.composeKind ? CI.composeKind(dlg) : 'new';
  if (kind === 'new' ? !S.onNew : !S.onReply) return;
  const body = CI.cw.body(dlg); if (!body || body.dataset.ciSig) return;
  body.dataset.ciSig = '1';
  CI.cw.insertTextLines(dlg, S.text);
};
CI.cw.EMOJI = Array.from('\u{1F600}\u{1F603}\u{1F604}\u{1F601}\u{1F606}\u{1F605}\u{1F602}\u{1F642}\u{1F643}\u{1F609}\u{1F60A}\u{1F60D}'
  + '\u{1F618}\u{1F617}\u{1F61A}\u{1F619}\u{1F61C}\u{1F61D}\u{1F917}\u{1F929}\u{1F914}\u{1F928}\u{1F610}\u{1F611}'
  + '\u{1F636}\u{1F60F}\u{1F612}\u{1F644}\u{1F62C}\u{1F62E}\u{1F910}\u{1F615}\u{1F634}\u{1F637}\u{1F912}\u{1F915}'
  + '\u{1F44D}\u{1F44E}\u{1F44C}\u{1F44F}\u{1F64C}\u{1F64F}\u{1F4AA}\u{270C}\u{1F91D}\u{1F44B}\u{1F44A}\u{270B}'
  + '\u{2764}\u{1F494}\u{1F525}\u{2B50}\u{2728}\u{1F389}\u{1F381}\u{1F4AF}\u{1F44C}\u{1F4A1}\u{2705}\u{274C}'
  + '\u{26A0}\u{1F4CC}\u{1F4C5}\u{1F4CE}\u{1F4E7}\u{1F4F1}\u{1F4BB}\u{1F4CA}\u{1F4C8}\u{1F680}\u{1F4E6}\u{1F4B0}'
  + '\u{2615}\u{1F37D}\u{1F370}\u{1F34E}\u{1F355}\u{1F382}\u{1F37E}\u{26BD}\u{1F3C6}\u{1F3AF}\u{1F4DA}\u{1F58A}'
  + '\u{1F4AC}\u{1F4DE}\u{1F4E2}\u{1F50D}\u{1F512}\u{1F513}\u{1F4A4}\u{1F31F}\u{2600}\u{1F319}\u{1F308}\u{1F4A7}');
/* Insert characters so Gmail's editor keeps them in the sent message: a paste
   event first (Gmail's own paste path), execCommand as the fallback. */
CI.cw.insertChars = (dlg, text) => {
  CI.cw.focusBody(dlg);
  const body = CI.cw.body(dlg);
  const before = body ? body.innerText : '';
  try {
    const dt = new DataTransfer();
    dt.setData('text/plain', text);
    const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
    (document.activeElement || body || dlg).dispatchEvent(ev);
  } catch (e) { /* fall through to execCommand */ }
  if (body && body.innerText === before) {
    try { document.execCommand('insertText', false, text); } catch (e) {}
  }
  CI.cw.touch(dlg);
};

CI.cw.emojiPicker = (dlg, anchor) => {
  anchor = anchor || dlg.querySelector('[data-cmd=emoji]') || dlg;
  const open = dlg.querySelector('.ci-cw-emojis');
  if (open) { open.classList.toggle('on'); return; }
  const p = CI.cw.mk('div', 'ci-cw-emojis');
  CI.cw.EMOJI.forEach(ch => {
    const b = CI.cw.mk('button', 'ci-cw-emj', ch);
    b.type = 'button';
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', e => {
      e.preventDefault();
      CI.cw.insertChars(dlg, ch);
    });
    p.appendChild(b);
  });
  const r = anchor.getBoundingClientRect(), dr = dlg.getBoundingClientRect();
  const pw = 8 * 26 + 14;
  p.style.left = Math.max(6, Math.min(Math.round(r.left - dr.left), Math.round(dr.width - pw - 10))) + 'px';
  p.style.top = Math.round(r.bottom - dr.top + 4) + 'px';
  dlg.appendChild(p);
  p.classList.add('on');
  document.addEventListener('mousedown', function close(ev) {
    if (p.contains(ev.target) || anchor.contains(ev.target)) return;
    p.classList.remove('on');
    document.removeEventListener('mousedown', close, true);
  }, true);
};

/* ---------- ribbon markup ---------- */
CI.cw.group = (label) => { const g = CI.cw.mk('div', 'ci-cw-grp'); const b = CI.cw.mk('div', 'ci-cw-grp-b'); g.appendChild(b); if (label) { const l = CI.cw.mk('span', 'ci-cw-grp-l', label); g.appendChild(l); } return { g, b }; };
CI.cw.ib = (icon, title, cmd, extra) => {
  const b = CI.cw.btn('ci-rb', CI.cwIcon(icon), title);
  b.dataset.cmd = cmd; if (extra) Object.assign(b.dataset, extra);
  return b;
};
CI.cw.menu = (host, items) => {
  const wrap = CI.cw.mk('div', 'ci-cw-menuwrap');
  const btn = CI.cw.btn('ci-rb ci-rb-menu', CI.cwIcon('chev') , '');
  const menu = CI.cw.mk('div', 'ci-cw-menu');
  items.forEach(it => { const b = CI.cw.mk('button', 'ci-cw-mi', it.label); b.type = 'button'; b.dataset.v = it.v; b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', e => { e.preventDefault(); menu.classList.remove('on'); it.fn(b); }); menu.appendChild(b); });
  btn.addEventListener('click', e => { e.preventDefault(); menu.classList.toggle('on'); });
  wrap.append(btn, menu);
  return wrap;
};
CI.cw.fontGroup = (dlg) => {
  const { g, b } = CI.cw.group('Font');
  const fam = CI.cw.mk('input', 'ci-cw-fam'); fam.setAttribute('list', 'ci-fonts'); fam.value = CI.settings.fonts.compose.new.family || 'Calibri'; fam.setAttribute('aria-label', 'Font family');
  const size = CI.cw.mk('input', 'ci-cw-size'); size.type = 'number'; size.min = 1; size.max = 200; size.step = 0.5; size.value = CI.settings.fonts.compose.new.size || 11; size.setAttribute('aria-label', 'Font size in points');
  const unit = CI.cw.mk('span', 'ci-cw-unit', 'pt');
  const apply = () => {
    const f = fam.value.trim() || 'Calibri'; const z = parseFloat(size.value) || 11;
    const style = 'font-family:' + (/\s/.test(f) ? "'" + f + "'" : f) + ', Calibri, Arial, sans-serif;font-size:' + z + 'pt';
    if (!CI.cw.wrap(dlg, style)) {
      const d = CI.cw.body(dlg); if (d) { d.style.fontFamily = f; d.style.fontSize = z + 'pt'; }
    }
    CI.cw.touch(dlg);
  };
  fam.addEventListener('change', apply); size.addEventListener('change', apply);
  fam.addEventListener('mousedown', e => e.stopPropagation()); size.addEventListener('mousedown', e => e.stopPropagation());
  b.append(fam, size, unit);
  return g;
};
CI.cw.colorGroup = (dlg) => {
  const { g, b } = CI.cw.group('Colour');
  const fg = CI.cw.mk('input', 'ci-cw-color'); fg.type = 'color'; fg.value = '#000000'; fg.title = 'Font colour'; fg.setAttribute('aria-label', 'Font colour');
  const bg = CI.cw.mk('input', 'ci-cw-color'); bg.type = 'color'; bg.value = '#ffff00'; bg.title = 'Text highlight colour'; bg.setAttribute('aria-label', 'Highlight colour');
  fg.addEventListener('input', () => { if (!CI.cw.wrap(dlg, 'color:' + fg.value)) CI.cw.exec(dlg, 'foreColor', fg.value); });
  bg.addEventListener('input', () => { CI.cw.wrap(dlg, 'background-color:' + bg.value); });
  fg.addEventListener('mousedown', e => e.stopPropagation()); bg.addEventListener('mousedown', e => e.stopPropagation());
  b.append(fg, bg);
  return g;
};
CI.cw.panelMessage = (dlg) => {
  const p = CI.cw.mk('div', 'ci-cw-panel'); p.dataset.panel = 'message';
  let { g, b } = CI.cw.group('Clipboard'); b.append(CI.cw.ib('paste', 'Paste', 'paste'), CI.cw.ib('cut', 'Cut', 'cut'), CI.cw.ib('copy', 'Copy', 'copy')); g.dataset.pri = '9'; p.appendChild(g);
  ({ g, b } = CI.cw.group('')); b.append(CI.cw.ib('undo', 'Undo (Ctrl+Z)', 'undo'), CI.cw.ib('redo', 'Redo (Ctrl+Y)', 'redo')); g.dataset.pri = '8'; p.appendChild(g);
  const fg1 = CI.cw.fontGroup(dlg); fg1.dataset.pri = '2'; p.appendChild(fg1);
  ({ g, b } = CI.cw.group('Format')); g.dataset.pri = '1';
  b.append(CI.cw.ib('bold', 'Bold (Ctrl+B)', 'bold'), CI.cw.ib('italic', 'Italic (Ctrl+I)', 'italic'), CI.cw.ib('underline', 'Underline (Ctrl+U)', 'underline'), CI.cw.ib('strike', 'Strikethrough', 'strike'), CI.cw.ib('clear', 'Clear formatting', 'clear'));
  p.appendChild(g);
  const cg = CI.cw.colorGroup(dlg); cg.dataset.pri = '5'; p.appendChild(cg);
  ({ g, b } = CI.cw.group('Paragraph')); g.dataset.pri = '3';
  b.append(CI.cw.ib('ul', 'Bulleted list', 'ul'), CI.cw.ib('ol', 'Numbered list', 'ol'), CI.cw.ib('indent', 'Increase indent', 'indent'), CI.cw.ib('outdent', 'Decrease indent', 'outdent'));
  b.append(CI.cw.menu(b, [
    { label: 'Align left', v: 'l', fn: () => CI.cw.cmd.justifyLeft(dlg) },
    { label: 'Align centre', v: 'c', fn: () => CI.cw.cmd.justifyCenter(dlg) },
    { label: 'Align right', v: 'r', fn: () => CI.cw.cmd.justifyRight(dlg) }
  ]));
  b.append(CI.cw.menu(b, [
    { label: 'Line spacing 1.0', v: '1', fn: () => CI.cw.cmd.spacing(dlg, { dataset: { v: '1' } }) },
    { label: 'Line spacing 1.15', v: '1.15', fn: () => CI.cw.cmd.spacing(dlg, { dataset: { v: '1.15' } }) },
    { label: 'Line spacing 1.5', v: '1.5', fn: () => CI.cw.cmd.spacing(dlg, { dataset: { v: '1.5' } }) },
    { label: 'Line spacing 2.0', v: '2', fn: () => CI.cw.cmd.spacing(dlg, { dataset: { v: '2' } }) }
  ]));
  b.append(CI.cw.ib('ltr', 'Left to right', 'dir', { dir: 'ltr' }), CI.cw.ib('rtl', 'Right to left', 'dir', { dir: 'rtl' }));
  p.appendChild(g);
  return p;
};
CI.cw.panelInsert = (dlg) => {
  const p = CI.cw.mk('div', 'ci-cw-panel'); p.dataset.panel = 'insert'; p.style.display = 'none';
  let { g, b } = CI.cw.group('Items');
  b.append(CI.cw.ib('attach', 'Attach files', 'attach'), CI.cw.ib('image', 'Insert picture', 'picture'), CI.cw.ib('link', 'Insert link', 'link'), CI.cw.ib('table', 'Insert table', 'table'), CI.cw.ib('hr', 'Horizontal line', 'hr'));
  g.dataset.pri = '2'; p.appendChild(g);
  ({ g, b } = CI.cw.group(''));
  b.append(CI.cw.ib('signature', 'Insert signature', 'signature'), CI.cw.ib('emoji', 'Insert emoji', 'emoji'));
  g.dataset.pri = '3'; p.appendChild(g);
  return p;
};
CI.cw.signaturePanel = (dlg) => {
  const S = CI.cw.SIG();
  const wrap = CI.cw.mk('div', 'ci-cw-sigset');
  const head = CI.cw.mk('div', 'ci-cw-grp-l', 'Signature');
  const ta = CI.cw.mk('textarea', 'ci-cw-sigtext');
  ta.value = S.text;
  ta.placeholder = 'Signature text, saved in the extension';
  ta.rows = 2;
  ta.addEventListener('input', () => {
    CI.settings.signature = CI.settings.signature || {};
    CI.settings.signature.text = ta.value;
    CI.saveSettings && CI.saveSettings();
  });
  const mk = (label, key, val) => {
    const l = CI.cw.mk('label', 'ci-cw-sigchk');
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!val;
    cb.addEventListener('change', () => {
      CI.settings.signature = CI.settings.signature || {};
      CI.settings.signature[key] = cb.checked;
      CI.saveSettings && CI.saveSettings();
    });
    l.append(cb, document.createTextNode(' ' + label));
    return l;
  };
  const row = CI.cw.mk('div', 'ci-cw-sigrow');
  row.append(mk('Use signature', 'enabled', S.enabled), mk('On new mail', 'onNew', S.onNew), mk('On replies and forwards', 'onReply', S.onReply));
  wrap.append(head, ta, row);
  return wrap;
};
CI.cw.panelOptions = (dlg) => {
  const p = CI.cw.mk('div', 'ci-cw-panel'); p.dataset.panel = 'options'; p.style.display = 'none';
  let og = CI.cw.group('Delivery');
  og.b.append(CI.cw.ib('schedule', 'Schedule send', 'schedule'));
  og.g.dataset.pri = '2'; p.appendChild(og.g);
  p.appendChild(CI.cw.signaturePanel(dlg));
  const note = CI.cw.mk('span', 'ci-cw-note', 'Confidential mode and Drive files are not available here: Gmail only exposes them through its own menus, which the workspace covers.');
  p.appendChild(note);
  return p;
};

/* ---------- shell ---------- */
CI.cw.build = (dlg) => {
  if (!dlg || dlg.dataset.ciCw) return;
  const box = dlg.getBoundingClientRect();
  if (box.width < 240 || box.height < 140) return;
  const aoi = dlg.querySelector('.aoI'); const form = dlg.querySelector('form.bAs'); const iN = dlg.querySelector('table.iN');
  if (!aoi || !form || !iN) return;
  try {
    const top = CI.cw.mk('div', 'ci-cw-top');
    const send = CI.cw.mk('div', 'ci-cw-send');
    const main = CI.cw.btn('ci-cw-sendmain', CI.cwIcon('send') + '<span>Send</span>', 'Send (Ctrl+Enter)');
    main.dataset.cmd = 'send';
    const more = CI.cw.btn('ci-cw-sendmore', CI.cwIcon('chev'), 'Send options');
    more.dataset.cmd = 'schedule';
    send.append(main, more);
    const tools = CI.cw.mk('div', 'ci-cw-tools');
    tools.append(CI.cw.ib('discard', 'Discard draft', 'discard'), CI.cw.ib('expand', 'Expand to full window', 'expand'), CI.cw.ib('popout', 'Open in a new window', 'popoutWindow'));
    top.append(send, tools);

    const tabs = CI.cw.mk('div', 'ci-cw-tabs');
    const panels = CI.cw.mk('div', 'ci-cw-panels');
    [['message', 'Message'], ['insert', 'Insert'], ['options', 'Options']].forEach(([id, label], i) => {
      const t = CI.cw.mk('button', 'ci-cw-tab' + (i === 0 ? ' on' : ''), label); t.type = 'button'; t.dataset.tab = id;
      t.addEventListener('mousedown', e => e.preventDefault());
      tabs.appendChild(t);
    });
    panels.append(CI.cw.panelMessage(dlg), CI.cw.panelInsert(dlg), CI.cw.panelOptions(dlg));
    const ribbon = CI.cw.mk('div', 'ci-cw-ribbon'); ribbon.append(tabs, panels);

    top.addEventListener('click', e => {
      const b = e.target.closest('[data-cmd]'); if (!b || !top.contains(b)) return;
      const fn = CI.cw.cmd[b.dataset.cmd]; if (fn) { e.preventDefault(); fn(dlg, b); }
    });
    aoi.insertBefore(top, aoi.firstChild);
    iN.parentNode.insertBefore(ribbon, iN);
    dlg.classList.add('ci-cw'); dlg.dataset.ciCw = '1';
    const subjRow = dlg.querySelector('div.aoD.az6');
    if (subjRow) {
      subjRow.style.setProperty('display', 'flex', 'important');
      subjRow.style.setProperty('align-items', 'center', 'important');
      const si = subjRow.querySelector('input.aoT');
      if (si) { si.style.setProperty('width', '100%', 'important'); si.placeholder = si.placeholder || 'Add a subject'; }
    }

    tabs.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (!t) return;
      tabs.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === t));
      panels.querySelectorAll('[data-panel]').forEach(p => { p.style.display = p.dataset.panel === t.dataset.tab ? '' : 'none'; });
      CI.cw.layout(dlg);
    });
    ribbon.addEventListener('click', e => {
      const b = e.target.closest('[data-cmd]'); if (!b || !ribbon.contains(b)) return;
      const fn = CI.cw.cmd[b.dataset.cmd]; if (fn) { e.preventDefault(); fn(dlg, b); }
    });
    document.addEventListener('mousedown', (e) => { if (!ribbon.contains(e.target)) ribbon.querySelectorAll('.ci-cw-menu.on').forEach(m => m.classList.remove('on')); }, true);
    CI.cw.defaults(dlg);
    CI.cw.layout(dlg);
    requestAnimationFrame(() => CI.cw.layout(dlg));
    setTimeout(() => CI.cw.layout(dlg), 250);
  } catch (err) { dlg.classList.remove('ci-cw'); delete dlg.dataset.ciCw; dlg.dataset.ciCwFail = '1'; }
};
CI.cw.defaults = (dlg) => {
  const body = CI.cw.body(dlg); if (!body || body.dataset.ciFont) return;
  const kind = CI.composeKind ? CI.composeKind(dlg) : 'new';
  const cfg = (CI.settings.fonts.compose[kind] || CI.settings.fonts.compose.new);
  body.dataset.ciFont = kind;
  const style = 'font-family:' + (/\s/.test(cfg.family) ? "'" + cfg.family + "'" : cfg.family) + ', Calibri, Arial, sans-serif;font-size:' + cfg.size + 'pt;color:' + (cfg.color || '#000000');
  body.style.fontFamily = 'Calibri, Arial, sans-serif'; body.style.fontSize = cfg.size + 'pt';
  if (kind === 'new' && !(body.textContent || '').trim()) {
    while (body.firstChild) body.removeChild(body.firstChild);
    const d = document.createElement('div'); d.setAttribute('data-ci-default', '1'); d.setAttribute('style', style); d.appendChild(document.createElement('br'));
    body.appendChild(d);
    const r = document.createRange(); r.selectNodeContents(d); r.collapse(true);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  setTimeout(() => { try { CI.cw.applySignature(dlg); } catch (e) {} }, 60);
};
CI.cw.fit = (dlg) => {
  const panelsEl = dlg.querySelector('.ci-cw-panels'); if (!panelsEl) return;
  [...panelsEl.children].forEach(panel => {
    if (!panel || panel.style.display === 'none') return;
    let ovf = null;
    [...panel.children].forEach(c => { if (c.classList && c.classList.contains('ci-cw-ovf')) ovf = c; });
    if (!ovf) {
      ovf = CI.cw.mk('div', 'ci-cw-grp ci-cw-ovf');
      const b = CI.cw.btn('ci-cw-ib ci-cw-ovfbtn', CI.cwIcon('chev'), 'More commands');
      const menu = CI.cw.mk('div', 'ci-cw-menu ci-cw-ovfmenu');
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); menu.classList.toggle('on'); });
      ovf.append(b, menu);
      panel.appendChild(ovf);
    }
    const menu = ovf.querySelector('.ci-cw-ovfmenu');
    const back = [...menu.children];
    back.reverse().forEach(g => panel.insertBefore(g, ovf));
    ovf.style.display = 'none'; menu.classList.remove('on');
    if (!panel.clientWidth) return;
    let moved = 0;
    const cands = [...panel.children].filter(g => g.classList && g.classList.contains('ci-cw-grp') && g !== ovf)
      .sort((a, b) => (+(b.dataset.pri || 5)) - (+(a.dataset.pri || 5)));
    for (const g of cands) {
      if (panel.scrollWidth <= panel.clientWidth + 4) break;
      menu.insertBefore(g, menu.firstChild);
      moved++;
    }
    if (moved) ovf.style.display = '';
  });
};
CI.cw.layout = (dlg) => {
  if (!dlg || !dlg.dataset.ciCw) return;
  const expanded = dlg.classList.contains('ci-cw-expand');
  const pane = document.querySelector('div.Nu.S3.aZ6');
  const mainEl = document.querySelector('div[role=main]');
  const host = (pane && pane.getBoundingClientRect().width > 240 ? pane : mainEl);
  const pr = host.getBoundingClientRect();
  const mr = mainEl ? mainEl.getBoundingClientRect() : pr;
  const r = expanded
    ? (mainEl ? mr : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight })
    : { left: pr.left, top: mr.top, width: pr.width, height: mr.bottom - mr.top };
  dlg.style.setProperty('z-index', expanded ? '2147483000' : '', expanded ? 'important' : '');
  dlg.style.setProperty('left', Math.round(r.left) + 'px', 'important');
  dlg.style.setProperty('top', Math.round(r.top) + 'px', 'important');
  dlg.style.setProperty('width', Math.round(r.width) + 'px', 'important');
  dlg.style.setProperty('height', Math.round(r.height) + 'px', 'important');
  try { CI.cw.fit(dlg); } catch (e) {}
  const body = CI.cw.body(dlg);
  if (body) {
    const head = dlg.querySelector('.ci-cw-top'), rib = dlg.querySelector('.ci-cw-ribbon'), formEl = dlg.querySelector('form.bAs');
    const bodyTop = body.getBoundingClientRect().top;
    const h = Math.max(160, Math.round(r.height - (bodyTop - r.top) - 12));
    body.style.setProperty('height', h + 'px', 'important');
    const gp = dlg.querySelector('div.GP'), zy = dlg.querySelector('.ZyRVue'), iN = dlg.querySelector('table.iN');
    [gp, zy, iN].forEach(e => { if (e) e.style.setProperty('height', (h + 8) + 'px', 'important'); });
    [formEl, dlg.querySelector('table.aoP'), dlg.querySelector('td.I5.bzE'), gp, iN].forEach(e => {
      if (e) { e.style.setProperty('width', '100%', 'important'); e.style.setProperty('max-width', 'none', 'important'); }
    });
  }
};
CI.cw.live = (dlg) => {
  if (!dlg) return false;
  const r = dlg.getBoundingClientRect();
  if (r.width < 240 || r.height < 140) return false;
  const pts = [[r.left + r.width / 2, r.top + 24], [r.left + 24, r.top + Math.min(120, r.height / 2)]];
  return pts.some(pt => { const e = document.elementFromPoint(pt[0], pt[1]); return !!(e && dlg.contains(e)); });
};
CI.cw.scan = () => {
  document.querySelectorAll('.M9').forEach(dlg => {
    if (!dlg.dataset.ciCw && !dlg.dataset.ciCwFail && CI.cw.live(dlg)) CI.cw.build(dlg);
  });
};
CI.applyComposeDefaults = (dlg) => { CI.cw.build(dlg); };
CI.cw.start = () => {
  if (CI.cw.started) return; CI.cw.started = true;
  CI.cw.scan();
  new MutationObserver(() => { if (!CI.cw.t) CI.cw.t = setTimeout(() => { CI.cw.t = 0; CI.cw.scan(); }, 200); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', () => document.querySelectorAll('.M9[data-ci-cw]').forEach(CI.cw.layout));
  setInterval(() => { const pending = [...document.querySelectorAll('.M9')].some(d => { const r = d.getBoundingClientRect(); return r.width > 240 && r.height > 140 && !d.dataset.ciCw && !d.dataset.ciCwFail; }); if (pending) CI.cw.scan(); }, 800);
};

/* ---------- compatibility helpers used elsewhere ---------- */
CI.composeKind = (dlg) => {
  const subj = dlg.querySelector('input[name="subjectbox"]');
  const v = subj ? subj.value : '';
  if (/^\s*(fwd?|fw):/i.test(v)) return 'forward';
  if (/^\s*re:/i.test(v)) return 'reply';
  return 'new';
};
CI.fontStack = f => f.family ? (/[\s]/.test(f.family) ? "'" + f.family + "'" : f.family) + ', Calibri, Arial, sans-serif' : 'inherit';
CI.styleFor = (cfg) => 'font-family:' + CI.fontStack(cfg) + ';font-size:' + cfg.size + 'pt;color:' + (cfg.color || '#000000');
CI.fontDatalist = () => {
  if (document.getElementById('ci-fonts')) return;
  const dl = document.createElement('datalist'); dl.id = 'ci-fonts';
  ['Calibri', 'Calibri Light', 'Aptos', 'Aptos Display', 'Segoe UI', 'Segoe UI Variable', 'Arial', 'Arial Narrow', 'Tahoma', 'Verdana', 'Cambria', 'Times New Roman', 'Georgia', 'Courier New', 'Tajawal', 'Cairo', 'Amiri', 'Noto Naskh Arabic']
    .forEach(f => { const o = document.createElement('option'); o.value = f; dl.appendChild(o); });
  document.body.appendChild(dl);
};
CI.queryInstalledFonts = async () => {
  if (!window.queryLocalFonts) return null;
  try { const list = await window.queryLocalFonts(); return [...new Set(list.map(f => f.family))].sort(); } catch (e) { return null; }
};
