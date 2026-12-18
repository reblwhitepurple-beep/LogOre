const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('logOreDesktop', Object.freeze({
  isDesktop: true,
  openGoogleAuth: (url) => ipcRenderer.invoke('logore:open-google-auth', url),
  onOAuthCallback: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = (_event, url) => callback(url);
    ipcRenderer.on('logore:oauth-callback', listener);
    return () => ipcRenderer.removeListener('logore:oauth-callback', listener);
  }
}));
