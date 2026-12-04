'use strict';
// Mythenriss als PC-App: öffnet das Spiel in einem eigenen Fenster (Electron)
//  - Auto-Update: sucht beim Start auf GitHub nach einer neuen Version, lädt sie im Hintergrund
//    und installiert sie beim Neustart (oder beim Beenden).
//  - Spielstand-Sicherung: der Spielstand liegt zusätzlich als Datei im Benutzerordner
//    (%APPDATA%\Mythenriss\spielstand.json) und überlebt so jedes Update.
const { app, BrowserWindow, Menu, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) app.quit();
let win = null;

// ---------- Spielstand-Sicherung ----------
const backupFile = () => path.join(app.getPath('userData'), 'spielstand.json');
ipcMain.on('backup-read', e => {
  try { e.returnValue = JSON.parse(fs.readFileSync(backupFile(), 'utf8')); } catch (err) { e.returnValue = null; }
});
ipcMain.on('backup-write', (e, data) => {
  if (!data || typeof data !== 'object') return;
  try {
    const f = backupFile(), tmp = f + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, f);
  } catch (err) { /* nächster Versuch beim nächsten Speichern */ }
});
ipcMain.on('version', e => { e.returnValue = app.getVersion(); });

// ---------- Auto-Update ----------
function log(msg) {
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'update.log'), new Date().toISOString() + ' ' + msg + '\n'); } catch (e) { /* egal */ }
}
function setupUpdates() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); } catch (e) { log('kein electron-updater: ' + e.message); return; }
  autoUpdater.autoDownload = !process.env.MYTHENRISS_NO_DOWNLOAD;   // nur zum Testen abschaltbar
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => log('suche Update (installiert: ' + app.getVersion() + ')'));
  autoUpdater.on('update-not-available', i => log('aktuell (' + i.version + ')'));
  autoUpdater.on('update-available', i => log('Update gefunden: ' + i.version));
  autoUpdater.on('error', err => log('Fehler: ' + String(err && err.message).split('\n')[0]));
  autoUpdater.on('update-downloaded', async i => {
    log('Update geladen: ' + i.version);
    if (!win) return;
    const r = await dialog.showMessageBox(win, {
      type: 'info', title: 'Mythenriss', buttons: ['Jetzt neu starten', 'Später'], defaultId: 0, cancelId: 1,
      message: 'Version ' + i.version + ' ist bereit.',
      detail: 'Dein Spielstand bleibt erhalten. „Später“ installiert das Update automatisch, wenn du das Spiel beendest.',
    });
    if (r.response === 0) autoUpdater.quitAndInstall(true, true);
  });
  autoUpdater.checkForUpdates().catch(() => { /* steht schon im Log */ });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 640, minHeight: 360,
    backgroundColor: '#000000', title: 'Mythenriss', show: false,
    icon: path.join(__dirname, '..', 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'index.html'));
  win.once('ready-to-show', () => win.show());
  // F11: Vollbild an/aus
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // Links nie im Spielfenster öffnen
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.on('closed', () => { win = null; });
}

ipcMain.on('quit', () => app.quit());
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { createWindow(); setupUpdates(); });
app.on('window-all-closed', () => app.quit());
