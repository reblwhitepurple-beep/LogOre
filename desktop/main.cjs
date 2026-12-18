const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');

const APP_URL = 'https://reblwhitepurple-beep.github.io/LogOre/';
const APP_ORIGIN = 'https://reblwhitepurple-beep.github.io';
const SUPABASE_ORIGIN = 'https://swsslijqnzntwduwxyhj.supabase.co';
const PROTOCOL = 'logore';

let mainWindow = null;
let pendingOAuthUrl = null;

const hasSingleInstance = app.requestSingleInstanceLock();
if (!hasSingleInstance) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    const deepLink = argv.find((arg) => arg.startsWith(PROTOCOL + '://'));
    if (deepLink) handleDeepLink(deepLink);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

if (process.platform === 'darwin') {
  app.on('open-url', (event, url) => {
    event.preventDefault();
    handleDeepLink(url);
  });
}

if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [path.resolve(process.argv[1])]);
} else {
  app.setAsDefaultProtocolClient(PROTOCOL);
}

function sendOAuthUrl(url) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    pendingOAuthUrl = url;
    return;
  }
  if (mainWindow.webContents.isLoading()) {
    pendingOAuthUrl = url;
    return;
  }
  mainWindow.webContents.send('logore:oauth-callback', url);
}

function handleDeepLink(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== PROTOCOL + ':' || url.hostname !== 'auth' || url.pathname !== '/callback') return;
    sendOAuthUrl(rawUrl);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  } catch {
    // Ignore malformed or unrelated protocol URLs.
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 620,
    title: 'Log Ore',
    icon: path.join(__dirname, '..', 'assets', 'log-ore.ico'),
    backgroundColor: '#17251c',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('mailto:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (targetUrl.startsWith(APP_ORIGIN + '/')) return;
    if (targetUrl.startsWith(PROTOCOL + '://')) {
      event.preventDefault();
      handleDeepLink(targetUrl);
      return;
    }
    event.preventDefault();
    if (targetUrl.startsWith('https://') || targetUrl.startsWith('mailto:')) {
      shell.openExternal(targetUrl);
    }
  });

  mainWindow.webContents.on('did-finish-load', () => {
    if (pendingOAuthUrl) {
      const url = pendingOAuthUrl;
      pendingOAuthUrl = null;
      mainWindow.webContents.send('logore:oauth-callback', url);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadURL(APP_URL);
}

ipcMain.handle('logore:open-google-auth', async (event, rawUrl) => {
  const senderUrl = event.senderFrame?.url || '';
  if (!senderUrl.startsWith(APP_ORIGIN + '/')) {
    throw new Error('Untrusted caller');
  }
  const url = new URL(rawUrl);
  if (url.origin !== SUPABASE_ORIGIN || !url.pathname.startsWith('/auth/v1/authorize')) {
    throw new Error('Unexpected authentication URL');
  }
  await shell.openExternal(url.toString());
  return true;
});

app.whenReady().then(() => {
  app.setAppUserModelId('com.logore.desktop');
  const initialLink = process.argv.find((arg) => arg.startsWith(PROTOCOL + '://'));
  if (initialLink) handleDeepLink(initialLink);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
