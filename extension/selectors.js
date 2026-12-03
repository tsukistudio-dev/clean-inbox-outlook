// Central selector map. Gmail class names are obfuscated, so we prefer roles, aria-labels and data-tooltips.
window.CI = window.CI || {};
CI.SEL = {
  banner: 'header[role="banner"], div[role="banner"]',
  nav: 'div[role="navigation"]',
  main: 'div[role="main"]',
  row: 'tr[role="row"].zA, tr.zA',
  composeDialog: '.M9',
  composeBody: 'div[role="textbox"][g_editable="true"][contenteditable="true"], div.editable[contenteditable="true"][g_editable="true"]',
  // toolbar buttons are found by tooltip / aria-label (English UI); see CI.gmailButton
  buttons: {
    archive: ['Archive'], delete: ['Delete'], spam: ['Report spam'], unread: ['Mark as unread'], read: ['Mark as read'],
    refresh: ['Refresh'], moveTo: ['Move to'], labels: ['Labels'], snooze: ['Snooze'],
    reply: ['Reply'], replyAll: ['Reply all'], forward: ['Forward'], compose: ['__gh_cm'], more: ['More']
  }
};
// Find a real Gmail control by its tooltip or aria-label.
CI.gmailButton = function (names) {
  for (const n of names) {
    if (n === '__gh_cm') { const c = document.querySelector('[gh="cm"], [data-tooltip="Compose"], [aria-label="Compose"]'); if (c) return c; continue; }
    const el = document.querySelector(`[data-tooltip="${n}"], [aria-label="${n}"], [data-tooltip^="${n} ("], [aria-label^="${n} ("]`);
    if (el) return el;
  }
  return null;
};
CI.click = function (el) {
  if (!el) return false;
  for (const t of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(t, {bubbles: true, cancelable: true, view: window}));
  return true;
};

// Trusted Types safe HTML setter. Gmail enforces Trusted Types, so we never assign innerHTML or use DOMParser.
// This tiny parser only handles the extension's own, well-formed markup (tags, quoted attributes, text, basic entities).
CI.setHTML = function (el, html) {
  const SVGNS = 'http://www.w3.org/2000/svg', VOID = {br: 1, input: 1, img: 1, hr: 1};
  const dec = t => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  while (el.firstChild) el.removeChild(el.firstChild);
  const stack = [el], re = /<(\/)?([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/)?>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) { const t = dec(m[5]); if (t.trim() || top.childNodes.length) top.appendChild(document.createTextNode(t)); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    const inSvg = tag === 'svg' || (top.namespaceURI === SVGNS && top.tagName.toLowerCase() !== 'foreignobject');
    const node = inSvg ? document.createElementNS(SVGNS, tag) : document.createElement(tag);
    const ar = /([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g; let a;
    while ((a = ar.exec(m[3] || ''))) { const v = dec(a[2] !== undefined ? a[2] : (a[3] !== undefined ? a[3] : '')); node.setAttribute(a[1], v); }
    top.appendChild(node);
    if (!m[4] && !VOID[tag]) stack.push(node);
  }
};
