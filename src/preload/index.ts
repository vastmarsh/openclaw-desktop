/**
 * Preload script — secure bridge between renderer and main process
 */

import { contextBridge, ipcRenderer, shell } from "electron";
import type {
  OpenDialogOptions,
  OpenDialogReturnValue,
  SaveDialogOptions,
  SaveDialogReturnValue,
} from "electron";

// Expose a minimal, safe API to the renderer
contextBridge.exposeInMainWorld("electronAPI", {
  // Language
  getLanguage: () => ipcRenderer.invoke("get-language"),
  setLanguage: (lang: string) => ipcRenderer.invoke("set-language", lang),
  onLanguageChanged: (callback: (lang: string) => void) => {
    ipcRenderer.on("language-changed", (_event, lang) => callback(lang));
  },

  // Gateway
  gatewayStart: () => ipcRenderer.invoke("gateway:start"),
  gatewayStop: () => ipcRenderer.invoke("gateway:stop"),
  gatewayStatus: () => ipcRenderer.invoke("gateway:status"),
  onGatewayStart: (callback: () => void) => {
    ipcRenderer.on("gateway:start", callback);
  },
  onGatewayStop: (callback: () => void) => {
    ipcRenderer.on("gateway:stop", callback);
  },

  // Settings
  getSettings: () => ipcRenderer.invoke("get-settings"),
  saveSettings: (settings: object) =>
    ipcRenderer.invoke("save-settings", settings),

  // App info
  getAppInfo: () => ipcRenderer.invoke("get-app-info"),

  // Navigation (for in-app page switches)
  onNavigateTo: (callback: (page: string) => void) => {
    ipcRenderer.on("navigate-to", (_event, page) => callback(page));
  },

  // File operations
  showOpenDialog: (options: OpenDialogOptions) =>
    ipcRenderer.invoke("show-open-dialog", options),
  showSaveDialog: (options: SaveDialogOptions) =>
    ipcRenderer.invoke("show-save-dialog", options),
  showItemInFolder: (filePath: string) =>
    ipcRenderer.invoke("show-item-in-folder", filePath),
  openConfigDir: () => ipcRenderer.invoke("open-config-dir"),

  // External links
  openExternal: (url: string) => shell.openExternal(url),
});
