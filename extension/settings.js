window.CI = window.CI || {};
CI.DEFAULTS = {
  enabled: true,
  theme: 'light',
  density: 'comfortable',
  grouping: true,
  readingPane: 'right',      // right | bottom | off
  folderPaneCollapsed: false,
  ribbonMode: 'full',        // full | simplified | collapsed
  ribbonTab: 'home',
  widths: {folder: 256, list: 380},
  signature: {text: '', enabled: true, onNew: true, onReply: false},
  fonts: {
    ui: {family: 'Segoe UI', size: 10.5},
    list: {family: '', size: 0},
    compose: {
      new:     {family: 'Calibri', size: 11, color: '#000000'},
      reply:   {family: 'Calibri', size: 11, color: '#000000'},
      forward: {family: 'Calibri', size: 11, color: '#000000'}
    }
  }
};
CI.settings = JSON.parse(JSON.stringify(CI.DEFAULTS));
CI.SETTINGS_VERSION = 4;
const hasStore = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
function merge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = merge(a[k] || {}, b[k]); } else a[k] = b[k]; } return a; }
CI.loadSettings = () => new Promise(res => {
  if (!hasStore) return res(CI.settings);
  chrome.storage.local.get('ci_settings', r => {
    if (r.ci_settings) merge(CI.settings, r.ci_settings);
    // v4: the shell was rebuilt around a wider list pane; move old default widths over.
    if (!CI.settings.v || CI.settings.v < CI.SETTINGS_VERSION) {
      if (CI.settings.widths && (CI.settings.widths.list || 0) < 460) CI.settings.widths.list = 520;
      if (CI.settings.widths && (CI.settings.widths.folder || 0) < 220) CI.settings.widths.folder = 248;
      CI.settings.v = CI.SETTINGS_VERSION;
    }
    res(CI.settings);
  });
});
CI.saveSettings = () => { if (hasStore) chrome.storage.local.set({ci_settings: CI.settings}); CI.applySettings && CI.applySettings(); };
// Points to CSS: always emit pt units so 11 pt is real 11 pt (14.6667 px at 100%).
CI.pt = n => `${n}pt`;
