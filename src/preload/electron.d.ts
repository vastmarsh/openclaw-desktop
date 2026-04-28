/**
 * Type definitions for the Electron preload API
 */

export interface GatewayStatus {
  running: boolean;
  pid?: number;
  port: number;
}

export interface AppInfo {
  name: string;
  version: string;
  platform: string;
  arch: string;
  electronVersion: string;
  openclawPath: string;
}

export interface AppSettings {
  language: string;
  autoStartGateway: boolean;
}

export interface ElectronAPI {
  // Language
  getLanguage: () => Promise<string>;
  setLanguage: (lang: string) => Promise<void>;
  onLanguageChanged: (callback: (lang: string) => void) => void;

  // Gateway
  gatewayStart: () => Promise<{ ok: boolean; error?: string }>;
  gatewayStop: () => Promise<{ ok: boolean; error?: string }>;
  gatewayStatus: () => Promise<GatewayStatus>;
  onGatewayStart: (callback: () => void) => void;
  onGatewayStop: (callback: () => void) => void;

  // Settings
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: AppSettings) => Promise<void>;

  // App info
  getAppInfo: () => Promise<AppInfo>;

  // Navigation
  onNavigateTo: (callback: (page: string) => void) => void;

  // File operations
  showOpenDialog: (
    options: Electron.OpenDialogOptions,
  ) => Promise<Electron.OpenDialogReturnValue>;
  showSaveDialog: (
    options: Electron.SaveDialogOptions,
  ) => Promise<Electron.SaveDialogReturnValue>;
  showItemInFolder: (filePath: string) => Promise<void>;
  openConfigDir: () => Promise<void>;

  // External links
  openExternal: (url: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
