/**
 * Native application menu with EN / ZH bilingual support
 */

import { app, BrowserWindow, Menu, shell } from "electron";
import type { MenuItemConstructorOptions } from "electron";
import path from "node:path";

let currentLanguage = "en";

export function getLanguage(): string {
  return currentLanguage;
}

export function setLanguage(lang: string): void {
  currentLanguage = lang;
}

// ─── Translation Strings ────────────────────────────────────────────────────

const t: Record<string, Record<string, string>> = {
  en: {
    app: "OpenClaw Desktop",
    about: "About OpenClaw Desktop",
    services: "Services",
    hide: "Hide OpenClaw Desktop",
    hideOthers: "Hide Others",
    showAll: "Show All",
    quit: "Quit OpenClaw Desktop",
    file: "File",
    edit: "Edit",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    copy: "Copy",
    paste: "Paste",
    pasteAndMatchStyle: "Paste and Match Style",
    delete: "Delete",
    selectAll: "Select All",
    view: "View",
    reload: "Reload",
    forceReload: "Force Reload",
    toggleDevTools: "Toggle Developer Tools",
    toggleFullscreen: "Toggle Full Screen",
    zoomIn: "Zoom In",
    zoomOut: "Zoom Out",
    resetZoom: "Actual Size",
    window: "Window",
    minimize: "Minimize",
    close: "Close",
    bringAllToFront: "Bring All to Front",
    help: "Help",
    learnMore: "Learn More",
    documentation: "Documentation",
    community: "Community (Discord)",
    reportIssue: "Report Issue",
    language: "Language",
    english: "English",
    chinese: "中文",
    settings: "Settings",
    openConfigDir: "Open Config Directory",
    openDataDir: "Open Data Directory",
    gateway: "Gateway",
    startGateway: "Start Gateway",
    stopGateway: "Stop Gateway",
    gatewayStatus: "Gateway Status",
  },
  zh: {
    app: "OpenClaw 桌面端",
    about: "关于 OpenClaw 桌面端",
    services: "服务",
    hide: "隐藏 OpenClaw 桌面端",
    hideOthers: "隐藏其他",
    showAll: "显示全部",
    quit: "退出 OpenClaw 桌面端",
    file: "文件",
    edit: "编辑",
    undo: "撤销",
    redo: "重做",
    cut: "剪切",
    copy: "复制",
    paste: "粘贴",
    pasteAndMatchStyle: "粘贴并匹配样式",
    delete: "删除",
    selectAll: "全选",
    view: "查看",
    reload: "重新加载",
    forceReload: "强制重新加载",
    toggleDevTools: "切换开发者工具",
    toggleFullscreen: "切换全屏",
    zoomIn: "放大",
    zoomOut: "缩小",
    resetZoom: "实际大小",
    window: "窗口",
    minimize: "最小化",
    close: "关闭",
    bringAllToFront: "全部置顶",
    help: "帮助",
    learnMore: "了解更多",
    documentation: "文档",
    community: "社区 (Discord)",
    reportIssue: "报告问题",
    language: "语言",
    english: "English",
    chinese: "中文",
    settings: "设置",
    openConfigDir: "打开配置目录",
    openDataDir: "打开数据目录",
    gateway: "网关",
    startGateway: "启动网关",
    stopGateway: "停止网关",
    gatewayStatus: "网关状态",
  },
};

function tr(key: string): string {
  return t[currentLanguage]?.[key] ?? t.en[key] ?? key;
}

// ─── Language Injection ─────────────────────────────────────────────────────

/**
 * Sync language preference to the Control UI's localStorage.
 */
function injectLanguage(win: BrowserWindow, lang: string): void {
  const localeMap: Record<string, string> = {
    en: "en",
    zh: "zh-CN",
  };
  const controlUiLocale = localeMap[lang] ?? "en";

  win.webContents.executeJavaScript(
    `(function() {
      try {
        localStorage.setItem('lang', '${controlUiLocale}');
        localStorage.setItem('openclaw-desktop.locale', '${lang}');
      } catch(e) {}
    })();`,
  );
}

// ─── Menu Template ───────────────────────────────────────────────────────────

function separator(): MenuItemConstructorOptions {
  return { type: "separator" };
}

export function createMenu(
  win: BrowserWindow,
  lang: string = "en",
): Menu {
  if (lang) {
    currentLanguage = lang;
  }

  const isMac = process.platform === "darwin";

  const appMenu: MenuItemConstructorOptions = isMac
    ? {
        label: tr("app"),
        submenu: [
          { label: tr("about"), role: "about" },
          separator(),
          { label: tr("services"), role: "services" },
          separator(),
          { label: tr("hide"), role: "hide" },
          { label: tr("hideOthers"), role: "hideOthers" },
          { label: tr("showAll"), role: "unhide" },
          separator(),
          { label: tr("quit"), role: "quit" },
        ],
      }
    : {
        label: tr("file"),
        submenu: [
          {
            label: tr("settings"),
            click: () => {
              win.webContents.executeJavaScript(
                "window.location.hash = '#/settings';",
              );
            },
          },
          separator(),
          {
            label: tr("openConfigDir"),
            click: () => {
              const configDir =
                process.env.OPENCLAW_HOME ??
                path.join(
                  process.env.APPDATA ??
                    path.join(process.env.HOME ?? "", ".openclaw"),
                );
              shell.openPath(configDir);
            },
          },
          {
            label: tr("openDataDir"),
            click: () => {
              shell.openPath(app.getPath("userData"));
            },
          },
          separator(),
          { label: tr("quit"), role: "quit" },
        ],
      };

  const editSubmenu: MenuItemConstructorOptions[] = [
    { label: tr("undo"), role: "undo" },
    { label: tr("redo"), role: "redo" },
    separator(),
    { label: tr("cut"), role: "cut" },
    { label: tr("copy"), role: "copy" },
    { label: tr("paste"), role: "paste" },
  ];

  if (isMac) {
    editSubmenu.push(
      { label: tr("pasteAndMatchStyle"), role: "pasteAndMatchStyle" },
      { label: tr("delete"), role: "delete" },
      { label: tr("selectAll"), role: "selectAll" },
    );
  } else {
    editSubmenu.push(separator(), { label: tr("selectAll"), role: "selectAll" });
  }

  const editMenu: MenuItemConstructorOptions = {
    label: tr("edit"),
    submenu: editSubmenu,
  };

  const viewMenu: MenuItemConstructorOptions = {
    label: tr("view"),
    submenu: [
      { label: tr("reload"), role: "reload" },
      { label: tr("forceReload"), role: "forceReload" },
      separator(),
      { label: tr("toggleDevTools"), role: "toggleDevTools" },
      separator(),
      { label: tr("toggleFullscreen"), role: "togglefullscreen" },
      separator(),
      { label: tr("zoomIn"), role: "zoomIn" },
      { label: tr("zoomOut"), role: "zoomOut" },
      { label: tr("resetZoom"), role: "resetZoom" },
    ],
  };

  const windowSubmenu: MenuItemConstructorOptions[] = [
    { label: tr("minimize"), role: "minimize" },
    { label: tr("close"), role: "close" },
  ];
  if (isMac) {
    windowSubmenu.push(separator(), { label: tr("bringAllToFront"), role: "front" });
  }

  const windowMenu: MenuItemConstructorOptions = {
    label: tr("window"),
    submenu: windowSubmenu,
  };

  const languageMenu: MenuItemConstructorOptions = {
    label: tr("language"),
    submenu: [
      {
        label: tr("english"),
        type: "radio",
        checked: currentLanguage === "en",
        click: () => {
          setLanguage("en");
          injectLanguage(win, "en");
          win.reload();
        },
      },
      {
        label: tr("chinese"),
        type: "radio",
        checked: currentLanguage === "zh",
        click: () => {
          setLanguage("zh");
          injectLanguage(win, "zh");
          win.reload();
        },
      },
    ],
  };

  const gatewayMenu: MenuItemConstructorOptions = {
    label: tr("gateway"),
    submenu: [
      {
        label: tr("startGateway"),
        click: async () => {
          const result = await win.webContents.executeJavaScript(
            "window.electronAPI?.gatewayStart()",
          );
          if (result && !result.ok) {
            console.error("[Gateway] Start failed:", result.error);
          }
        },
      },
      {
        label: tr("stopGateway"),
        click: async () => {
          await win.webContents.executeJavaScript(
            "window.electronAPI?.gatewayStop()",
          );
        },
      },
      separator(),
      {
        label: tr("gatewayStatus"),
        click: async () => {
          const status = await win.webContents.executeJavaScript(
            "window.electronAPI?.gatewayStatus()",
          );
          console.log("[Gateway] Status:", status);
        },
      },
    ],
  };

  const helpMenu: MenuItemConstructorOptions = {
    label: tr("help"),
    submenu: [
      {
        label: tr("learnMore"),
        click: () => shell.openExternal("https://docs.openclaw.ai"),
      },
      {
        label: tr("documentation"),
        click: () => shell.openExternal("https://docs.openclaw.ai"),
      },
      {
        label: tr("community"),
        click: () => shell.openExternal("https://discord.com/invite/clawd"),
      },
      separator(),
      {
        label: tr("reportIssue"),
        click: () =>
          shell.openExternal("https://github.com/openclaw/openclaw/issues"),
      },
    ],
  };

  const template: MenuItemConstructorOptions[] = [
    appMenu,
    editMenu,
    viewMenu,
    windowMenu,
    languageMenu,
    gatewayMenu,
    helpMenu,
  ];

  return Menu.buildFromTemplate(template);
}
