window.CI = window.CI || {};
// Outlook-style date groups in the message list. Header rows are marked presentation-only and removed on disable.
CI.groupOf = (d, now) => {
  const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const t = day(now), x = day(d), diff = Math.round((t - x) / 864e5);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  const dow = (t.getDay() + 6) % 7;            // Monday-based week start
  const wkStart = new Date(t); wkStart.setDate(t.getDate() - dow);
  if (x >= wkStart) return 'This week';
  const lwStart = new Date(wkStart); lwStart.setDate(wkStart.getDate() - 7);
  if (x >= lwStart) return 'Last week';
  if (x.getFullYear() === t.getFullYear() && x.getMonth() === t.getMonth()) return 'Earlier this month';
  const lm = new Date(t.getFullYear(), t.getMonth() - 1, 1);
  if (x.getFullYear() === lm.getFullYear() && x.getMonth() === lm.getMonth()) return 'Last month';
  return 'Older';
};
CI.rowDate = (row, now) => {
  const el = row.querySelector('td.xW span[title], td span[title][data-ci-date], span[title]');
  const raw = el && (el.getAttribute('title') || '');
  let d = raw ? new Date(raw.replace(/\u202f/g, ' ')) : null;
  if (d && !isNaN(d)) return d;
  const txt = ((row.querySelector('td.xW') || row.lastElementChild || {}).textContent || '').trim();
  if (/\d+:\d+/.test(txt)) return now;           // time only = today
  d = new Date(txt + ' ' + now.getFullYear()); return isNaN(d) ? null : d;
};
CI.applyGrouping = (now) => {
  now = now || new Date();
  // Gmail's list is a table whose row order its click handling depends on. Never insert
  // rows here: mark the first row of each date group and let CSS draw the label.
  document.querySelectorAll('tr.ci-grp').forEach(e => e.remove());
  document.querySelectorAll('tr.ci-grp-start').forEach(r => { r.classList.remove('ci-grp-start'); r.removeAttribute('data-ci-group'); });
  if (!CI.settings.enabled || !CI.settings.grouping) return;
  let last = null;
  document.querySelectorAll(CI.SEL.row).forEach(row => {
    const d = CI.rowDate(row, now); if (!d) return;
    const g = CI.groupOf(d, now); if (g === last) return; last = g;
    row.classList.add('ci-grp-start');
    row.setAttribute('data-ci-group', g);
  });
};
