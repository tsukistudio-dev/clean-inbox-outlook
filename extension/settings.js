window.CI = window.CI || {};
CI.DEFAULTS = {
  enabled: true,
  theme: 'light',
  density: 'standard',
  grouping: true,
  readingPane: 'right',      // right | bottom | off
  folderPaneCollapsed: false,
  ribbonMode: 'expanded',    // expanded | simplified | collapsed
  showAvatars: true,
  showPreviews: true,
  ribbonTab: 'home',
  autoWidths: true,          // pane widths follow the window until the user drags a divider
  widths: {folder: 216, list: 360},
  signature: {text: '', enabled: true, onNew: true, onReply: false},
  fonts: {
    ui: {family: 'Segoe UI', size: 13},
    list: {family: '', size: 0},
    compose: {
      new:     {family: 'Calibri', size: 11, color: '#000000'},
      reply:   {family: 'Calibri', size: 11, color: '#000000'},
      forward: {family: 'Calibri', size: 11, color: '#000000'}
    }
  }
};
CI.settings = JSON.parse(JSON.stringify(CI.DEFAULTS));
CI.SETTINGS_VERSION = 5;
const hasStore = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
function merge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = merge(a[k] || {}, b[k]); } else a[k] = b[k]; } return a; }
CI.loadSettings = () => new Promise(res => {
  if (!hasStore) return res(CI.settings);
  chrome.storage.local.get('ci_settings', r => {
    if (r.ci_settings) merge(CI.settings, r.ci_settings);
    // v4: the shell was rebuilt around a wider list pane; move old default widths over.
    if (!CI.settings.v || CI.settings.v < CI.SETTINGS_VERSION) {
      // v5: Outlook-like proportions - reading pane is the largest region.
      CI.settings.widths = { folder: 216, list: 360 };
      if (CI.settings.density === 'comfortable') CI.settings.density = 'standard';
      CI.settings.v = CI.SETTINGS_VERSION;
    }
    res(CI.settings);
  });
});
CI.saveSettings = () => { if (hasStore) chrome.storage.local.set({ci_settings: CI.settings}); CI.applySettings && CI.applySettings(); };
// Points to CSS: always emit pt units so 11 pt is real 11 pt (14.6667 px at 100%).
CI.pt = n => `${n}pt`;
