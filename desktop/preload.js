'use strict';
// Kleine Brücke zwischen Spiel und PC-App (nur "Beenden")
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { quit: () => ipcRenderer.send('quit') });
