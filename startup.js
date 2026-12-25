const STARTUP_URLS = [
  'https://calendar.google.com/calendar/u/0/r',
  'https://news.google.com/home?hl=zh-TW&gl=TW&ceid=TW:zh-Hant',
  'https://www.facebook.com/',
  'https://www.facebook.com/messages/e2ee/t/',
  'https://www.instagram.com/',
  'https://www.threads.com/',
  'https://www.plurk.com/sa411022',
  'https://www.flickr.com/',
];

const isChromeOS = chrome.runtime.getPlatformInfo()
  .then(({ os }) => os === 'cros');

chrome.windows.onCreated.addListener(async (win) => {
  if (!(await isChromeOS)) return;
  if (win.type !== 'normal' || win.incognito) return;
  const normals = (await chrome.windows.getAll({ windowTypes: ['normal'] }))
    .filter(w => !w.incognito);
  if (normals.length !== 1) return;

  let tab;
  for (let i = 0; i < 10 && !tab; i++) {
    [tab] = await chrome.tabs.query({ windowId: win.id });
    if (!tab) await new Promise(r => setTimeout(r, 100));
  }
  const url = tab?.pendingUrl || tab?.url || '';
  if (!url.startsWith('chrome://newtab')) return;

  await chrome.tabs.update(tab.id, { url: STARTUP_URLS[0] });
  for (const u of STARTUP_URLS.slice(1)) {
    await chrome.tabs.create({ windowId: win.id, url: u, active: false });
  }
});
