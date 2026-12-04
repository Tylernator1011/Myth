'use strict';
// Brücke zwischen Spiel und PC-App: Beenden, Version, Spielstand-Sicherung
const { contextBridge, ipcRenderer } = require('electron');

// Alle Spieldaten liegen im localStorage unter "mythenriss.*".
const PREFIX = 'mythenriss.';
function collect() {
  const out = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) out[k] = localStorage.getItem(k); } } catch (e) { /* egal */ }
  return out;
}

// 1) Beim Start: fehlt der Spielstand (z. B. nach einem Wechsel der App), aus der Sicherung zurückholen.
//    Läuft vor den Spiel-Skripten, das Spiel lädt danach ganz normal.
try {
  const b = ipcRenderer.sendSync('backup-read');
  if (b && typeof b === 'object') for (const k in b) {
    if (k.startsWith(PREFIX) && typeof b[k] === 'string' && localStorage.getItem(k) === null) localStorage.setItem(k, b[k]);
  }
} catch (e) { /* egal */ }

// 2) Laufend sichern, sobald sich etwas ändert (alle 5 Sekunden prüfen und beim Schließen).
let last = '';
function backup() {
  const d = collect(), s = JSON.stringify(d);
  if (s !== last && Object.keys(d).length) { last = s; ipcRenderer.send('backup-write', d); }
}
setInterval(backup, 5000);
window.addEventListener('beforeunload', backup);
window.addEventListener('DOMContentLoaded', backup);

let version = '';
try { version = ipcRenderer.sendSync('version'); } catch (e) { /* egal */ }
contextBridge.exposeInMainWorld('desktop', { quit: () => { backup(); ipcRenderer.send('quit'); }, version });
