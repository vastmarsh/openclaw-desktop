/**
 * System tray integration
 */

import { Tray, BrowserWindow, Menu, app, nativeImage } from "electron";
import path from "node:path";

const trayLabels: Record<string, { open: string; reload: string; devtools: string; quit: string }> = {
  en: { open: "Open", reload: "Reload", devtools: "Toggle DevTools", quit: "Quit" },
  zh: { open: "打开", reload: "重新加载", devtools: "切换开发者工具", quit: "退出" },
};

function getLabels(lang: string) {
  return trayLabels[lang] ?? trayLabels.en;
}

export function createTray(
  win: BrowserWindow,
  appName: string,
): Tray {
  // Try to load a custom tray icon, fall back to default
  let trayIcon: Electron.NativeImage | undefined;

  const iconPaths = [
    path.join(app.getAppPath(), "build", "icon.png"),
    path.join(app.getAppPath(), "public", "tray-icon.png"),
    path.join(app.getAppPath(), "public", "favicon.svg"),
  ];

  for (const iconPath of iconPaths) {
    try {
      const img = nativeImage.createFromPath(iconPath);
      if (!img.isEmpty()) {
        trayIcon = img.resize({ width: 16, height: 16 });
        break;
      }
    } catch {
      // continue
    }
  }

  const lang = process.env.OPENCLAW_LANG ?? "en";
  const labels = getLabels(lang);

  const tray = new Tray(trayIcon || nativeImage.createEmpty());
  tray.setToolTip(appName);

  function buildContextMenu() {
    const l = getLabels(lang);
    return Menu.buildFromTemplate([
      {
        label: l.open,
        click: () => {
          if (win.isMinimized()) win.restore();
          win.show();
          win.focus();
        },
      },
      { type: "separator" },
      {
        label: l.reload,
        click: () => win.reload(),
      },
      {
        label: l.devtools,
        click: () => win.webContents.toggleDevTools(),
      },
      { type: "separator" },
      {
        label: l.quit,
        click: () => app.quit(),
      },
    ]);
  }

  tray.setContextMenu(buildContextMenu());

  // Click to toggle window visibility
  tray.on("click", () => {
    if (win.isVisible()) {
      win.hide();
    } else {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });

  return tray;
}
