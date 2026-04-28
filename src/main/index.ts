/**
 * OpenClaw Desktop — Main Process
 *
 * Features:
 *  - Loads the OpenClaw Control UI directly from the Gateway
 *  - Native menu bar with language switching (EN / 中文)
 *  - System tray integration
 *  - Optional local Gateway lifecycle management
 *  - Window state persistence
 */

import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  Tray,
  shell,
  dialog,
  nativeImage,
} from "electron";
import path from "node:path";
import fs from "node:fs";
import { createMenu, setLanguage, getLanguage } from "./menu.js";
import { createTray } from "./tray.js";
import { GatewayManager } from "./gateway.js";

// ─── Config ──────────────────────────────────────────────────────────────────

const APP_NAME = "OpenClaw Desktop";
const GATEWAY_DEFAULT_PORT = 18789;
const GATEWAY_URL = `http://127.0.0.1:${GATEWAY_DEFAULT_PORT}`;

/**
 * Read the Gateway auth token from ~/.openclaw/openclaw.json.
 */
function getGatewayToken(): string | null {
  try {
    const home = process.env.USERPROFILE ?? process.env.HOME;
    if (!home) return null;

    const configPath = path.join(home, ".openclaw", "openclaw.json");
    if (!fs.existsSync(configPath)) return null;

    const raw = fs.readFileSync(configPath, "utf-8");
    const config = JSON.parse(raw);
    return config?.gateway?.auth?.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Build the Control UI URL with auto-auth token via URL fragment.
 */
function buildGatewayUrl(): string {
  const token = getGatewayToken();
  return token ? `${GATEWAY_URL}/#token=${token}` : GATEWAY_URL;
}

// Path to the bundled Control UI assets (used for packaged apps that bundle the UI)
function getControlUiDist(): string | null {
  // In packaged apps, resources are in process.resourcesPath
  const isPackaged = app.isPackaged;
  if (isPackaged) {
    const packed = path.join(process.resourcesPath, "control-ui");
    if (fs.existsSync(path.join(packed, "index.html"))) {
      return packed;
    }
  }

  // Env override (for development/testing with separate HTTP server)
  if (process.env.OPENCLAW_CONTROL_UI_PATH) {
    return process.env.OPENCLAW_CONTROL_UI_PATH;
  }

  return null;
}

const CONTROL_UI_DIST = getControlUiDist();

// ─── State ───────────────────────────────────────────────────────────────────

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let gatewayManager: GatewayManager | null = null;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function loadWindowBounds(): Electron.Rectangle | null {
  try {
    const configPath = path.join(app.getPath("userData"), "window-state.json");
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, "utf-8"));
    }
  } catch {
    // ignore
  }
  return null;
}

function saveWindowBounds(win: BrowserWindow): void {
  try {
    const bounds = win.getBounds();
    const configPath = path.join(app.getPath("userData"), "window-state.json");
    fs.writeFileSync(configPath, JSON.stringify(bounds, null, 2));
  } catch {
    // ignore
  }
}

function loadSettings(): { language: string; autoStartGateway: boolean } {
  try {
    const configPath = path.join(app.getPath("userData"), "settings.json");
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, "utf-8"));
    }
  } catch {
    // ignore
  }
  return { language: "en", autoStartGateway: false };
}

function saveSettings(settings: {
  language: string;
  autoStartGateway: boolean;
}): void {
  try {
    const configPath = path.join(app.getPath("userData"), "settings.json");
    fs.writeFileSync(configPath, JSON.stringify(settings, null, 2));
  } catch {
    // ignore
  }
}



// ─── Window Creation ─────────────────────────────────────────────────────────

function createWindow(): BrowserWindow {
  const savedBounds = loadWindowBounds();

  const win = new BrowserWindow({
    width: savedBounds?.width ?? 1280,
    height: savedBounds?.height ?? 800,
    x: savedBounds?.x,
    y: savedBounds?.y,
    minWidth: 800,
    minHeight: 600,
    title: APP_NAME,
    show: false,
    backgroundColor: "#1a1a2e",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "../preload/index.js"),
    },
  });

  // Load the Control UI from Gateway with auto-auth token
  const controlUiUrl = buildGatewayUrl();
  win.loadURL(controlUiUrl);

  // Open external links in system browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Show when ready to prevent white flash
  win.once("ready-to-show", () => {
    win.show();
  });

  // If loading fails, show an error
  win.webContents.on("did-fail-load", (_event, _code, desc) => {
    console.error(`[Main] Failed to load Control UI: ${desc}`);
  });

  // Save bounds on resize/move
  win.on("resized", () => saveWindowBounds(win));
  win.on("moved", () => saveWindowBounds(win));

  return win;
}

// ─── IPC Handlers ────────────────────────────────────────────────────────────

function setupIpc(): void {
  // Language switching
  ipcMain.handle("get-language", (): string => {
    return getLanguage();
  });

  ipcMain.handle("set-language", (_event, lang: string): void => {
    setLanguage(lang);
    const settings = loadSettings();
    settings.language = lang;
    saveSettings(settings);
    // Rebuild menu with new language
    if (mainWindow) {
      const menu = createMenu(mainWindow, lang);
      Menu.setApplicationMenu(menu);
    }
    // Notify renderer to reload
    mainWindow?.webContents.send("language-changed", lang);
  });

  // Gateway management
  ipcMain.handle("gateway:start", async (): Promise<{ ok: boolean; error?: string }> => {
    if (!gatewayManager) {
      return { ok: false, error: "Gateway manager not initialized" };
    }
    return gatewayManager.start();
  });

  ipcMain.handle("gateway:stop", async (): Promise<{ ok: boolean; error?: string }> => {
    if (!gatewayManager) {
      return { ok: false, error: "Gateway manager not initialized" };
    }
    return gatewayManager.stop();
  });

  ipcMain.handle("gateway:status", async (): Promise<{
    running: boolean;
    pid?: number;
    port: number;
  }> => {
    if (!gatewayManager) {
      return { running: false, port: GATEWAY_DEFAULT_PORT };
    }
    return gatewayManager.status();
  });

  // Settings
  ipcMain.handle("get-settings", (): object => {
    return loadSettings();
  });

  ipcMain.handle("save-settings", (_event, settings: object): void => {
    saveSettings(settings as { language: string; autoStartGateway: boolean });
  });

  // App info
  ipcMain.handle("get-app-info", (): object => {
    return {
      name: APP_NAME,
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      electronVersion: process.versions.electron,
      openclawPath: CONTROL_UI_DIST ?? GATEWAY_URL,
    };
  });

  // File dialogs (for config file import/export)
  ipcMain.handle(
    "show-open-dialog",
    (
      _event,
      options,
    ): Promise<Electron.OpenDialogReturnValue> => {
      return dialog.showOpenDialog(mainWindow!, options);
    },
  );

  ipcMain.handle(
    "show-save-dialog",
    (
      _event,
      options,
    ): Promise<Electron.SaveDialogReturnValue> => {
      return dialog.showSaveDialog(mainWindow!, options);
    },
  );

  // Open path in file explorer
  ipcMain.handle("show-item-in-folder", (_event, filePath: string): void => {
    shell.showItemInFolder(filePath);
  });

  // Open config directory
  ipcMain.handle("open-config-dir", (): void => {
    const configDir = app.getPath("userData");
    shell.openPath(configDir);
  });
}

// ─── Tray ────────────────────────────────────────────────────────────────────

function setupTray(): void {
  tray = createTray(mainWindow!, APP_NAME);

  tray.on("double-click", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// ─── App Lifecycle ───────────────────────────────────────────────────────────

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, _commandLine, _workingDirectory) => {
    // Focus existing window
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    const settings = loadSettings();

    // Initialize gateway manager
    gatewayManager = new GatewayManager(GATEWAY_DEFAULT_PORT);

    // Set initial language
    setLanguage(settings.language);

    // Setup IPC
    setupIpc();

    // Create main window — loads Control UI from Gateway
    mainWindow = createWindow();

    // Create application menu (needs window reference)
    const menu = createMenu(mainWindow, settings.language);
    Menu.setApplicationMenu(menu);

    // Setup tray
    setupTray();

    // Auto-start gateway if configured
    if (settings.autoStartGateway) {
      gatewayManager.start().catch(() => {
        // Silently fail — user can start manually
      });
    }
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });

  // Single activate handler (macOS)
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });

  app.on("before-quit", () => {
    // Stop gateway if running
    if (gatewayManager) {
      gatewayManager.stop().catch(() => {});
    }
  });
}
