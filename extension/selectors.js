// Central selector map. Gmail class names are obfuscated, so we prefer roles, aria-labels and data-tooltips.
window.CI = window.CI || {};
CI.SEL = {
  banner: 'header[role="banner"], div[role="banner"]',
  nav: 'div[role="navigation"]',
  main: 'div[role="main"]',
  row: 'tr[role="row"].zA, tr.zA',
  composeDialog: 'div[role="dialog"]',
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
