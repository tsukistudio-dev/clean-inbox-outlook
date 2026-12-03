window.CI = window.CI || {};
// Applies the user's default compose font to the real outgoing HTML (a styled wrapper inside the Gmail editor),
// so it is part of the message body, not only an editor visual.
CI.composeKind = (dlg) => {
  const subj = dlg.querySelector('input[name="subjectbox"]');
  const v = subj ? subj.value : '';
  if (/^\s*(fwd?|fw):/i.test(v)) return 'forward';
  if (/^\s*re:/i.test(v)) return 'reply';
  return 'new';
};
CI.fontStack = f => f.family ? `${/\s/.test(f.family) ? `'${f.family}'` : f.family}, Calibri, Arial, sans-serif` : 'inherit';
CI.styleFor = (cfg) => `font-family:${CI.fontStack(cfg)};font-size:${cfg.size}pt;color:${cfg.color || '#000000'}`;
CI.applyComposeDefaults = (dlg) => {
  const body = dlg.querySelector(CI.SEL.composeBody);
  if (!body || body.dataset.ciFont) return;
  const kind = CI.composeKind(dlg);
  const cfg = CI.settings.fonts.compose[kind];
  body.dataset.ciFont = kind;
  const style = CI.styleFor(cfg);
  // Only wrap when the body has no user content yet (do not rewrite replies/forwards' quoted text).
  const txt = (body.textContent || '').trim();
  if (!txt) {
    while (body.firstChild) body.removeChild(body.firstChild);
    const inner = document.createElement('div'); inner.setAttribute('data-ci-default', '1'); inner.setAttribute('style', style); inner.appendChild(document.createElement('br')); body.appendChild(inner);
    const r = document.createRange(); r.selectNodeContents(inner); r.collapse(true);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  } else {
    // reply/forward: style the new-text area only, i.e. the first line above the quote.
    const first = document.createElement('div'); first.dataset.ciDefault = '1'; first.setAttribute('style', style); first.appendChild(document.createElement('br'));
    body.insertBefore(first, body.firstChild);
  }
  body.style.fontFamily = CI.fontStack(cfg); body.style.fontSize = cfg.size + 'pt';
  // Outlook-style compose tabs + formatting strip. Only tabs with working commands are shown.
  if (!dlg.querySelector('.ci-cbar')) {
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    const tabs = mk('div', 'ci-ctabs');
    const bar = mk('div', 'ci-cbar');
    const field = (cls, type, val, label) => { const i = mk('input', cls); i.type = type; i.value = val; i.setAttribute('aria-label', label); if (type === 'number') { i.min = 1; i.max = 200; i.step = 0.5; } if (cls === 'ci-cf') i.setAttribute('list', 'ci-fonts'); return i; };
    const lab = t => mk('span', '', t);
    const cmdBtn = (t, title, fn) => { const b = mk('button', 'ci-fb', t); b.type = 'button'; b.title = title; b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', fn); return b; };
    const ff = field('ci-cf', 'text', cfg.family, 'Font family'), fs = field('ci-cs', 'number', cfg.size, 'Font size in points'), fc = field('ci-cc', 'color', cfg.color || '#000000', 'Font color');
    bar.append(ff, fs, fc, cmdBtn('B', 'Bold', () => document.execCommand('bold')), cmdBtn('I', 'Italic', () => document.execCommand('italic')), cmdBtn('U', 'Underline', () => document.execCommand('underline')));
    const apply = () => {
      const f = ff.value, z = parseFloat(fs.value), c = fc.value; if (!z) return;
      const sel = window.getSelection();
      if (sel.rangeCount && !sel.isCollapsed && body.contains(sel.anchorNode)) {
        const span = document.createElement('span'); span.setAttribute('style', CI.styleFor({family: f, size: z, color: c}));
        const rng = sel.getRangeAt(0); span.appendChild(rng.extractContents()); rng.insertNode(span);
      } else {
        const d = body.querySelector('[data-ci-default]'); if (d) d.setAttribute('style', CI.styleFor({family: f, size: z, color: c}));
        body.style.fontFamily = CI.fontStack({family: f}); body.style.fontSize = z + 'pt';
      }
      body.dispatchEvent(new Event('input', {bubbles: true}));
    };
    bar.addEventListener('change', apply);
    const ins = mk('div', 'ci-cbar'); ins.style.display = 'none';
    ['Attach files', 'Insert link', 'Insert photo', 'Insert emoji'].forEach(n => ins.append(cmdBtn(n.replace('Insert ', '').replace('Attach files', 'Attach file'), n, () => { const g = CI.gmailButton([n]); if (g) CI.click(g); })));
    const t1 = mk('button', 'ci-active', 'Message'), t2 = mk('button', '', 'Insert'); t1.type = t2.type = 'button';
    t1.onclick = () => { bar.style.display = ''; ins.style.display = 'none'; t1.classList.add('ci-active'); t2.classList.remove('ci-active'); };
    t2.onclick = () => { bar.style.display = 'none'; ins.style.display = ''; t2.classList.add('ci-active'); t1.classList.remove('ci-active'); };
    tabs.append(t1, t2);
    body.parentNode.insertBefore(tabs, body); body.parentNode.insertBefore(bar, body); body.parentNode.insertBefore(ins, body);
  }
};
CI.fontDatalist = () => {
  if (document.getElementById('ci-fonts')) return;
  const dl = document.createElement('datalist'); dl.id = 'ci-fonts';
  ['Calibri', 'Calibri Light', 'Aptos', 'Aptos Display', 'Segoe UI', 'Arial', 'Arial Narrow', 'Tahoma', 'Verdana', 'Cambria', 'Times New Roman', 'Georgia', 'Courier New', 'Tajawal', 'Cairo', 'Amiri']
    .forEach(f => { const o = document.createElement('option'); o.value = f; dl.appendChild(o); });
  document.body.appendChild(dl);
};
// Optional: installed fonts through Local Font Access (user permission prompt, nothing is transmitted).
CI.queryInstalledFonts = async () => {
  if (!window.queryLocalFonts) return null;
  const list = await window.queryLocalFonts();
  return [...new Set(list.map(f => f.family))].sort();
};
