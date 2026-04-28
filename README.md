# OpenClaw Desktop

OpenClaw 桌面端 — 基于 Electron 的原生客户端，为 [OpenClaw Gateway](https://github.com/openclaw/openclaw) 提供原生菜单栏、系统托盘、窗口管理和自动认证。

## 特性

- **原生体验**：自定义菜单栏 + 系统托盘 + 窗口状态持久化
- **中英双语**：界面语言一键切换（English / 中文）
- **自动认证**：自动从 `~/.openclaw/openclaw.json` 读取 Gateway token，无需手动输入
- **网关管理**：通过菜单直接启动/停止 OpenClaw Gateway
- **跨平台打包**：支持 Windows (NSIS + Portable)、macOS (DMG)、Linux (AppImage + deb)

## 技术栈

| 组件 | 版本 |
|---|---|
| Electron | ^35.0.0 |
| Vite | ^6.2.0 |
| TypeScript | ^5.7.0 |
| electron-builder | ^25.1.8 |

## 项目结构

```
openclaw-desktop/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── electron-builder.yml
├── src/
│   ├── main/
│   │   ├── index.ts      # 主进程：窗口、IPC、菜单、托盘、生命周期
│   │   ├── gateway.ts    # Gateway 进程管理（启动/停止/健康检查）
│   │   ├── menu.ts       # 原生菜单栏（EN/ZH 双语）
│   │   └── tray.ts       # 系统托盘
│   ├── preload/
│   │   ├── index.ts      # contextBridge 安全 IPC 桥接
│   │   └── electron.d.ts # TypeScript 类型定义
│   ├── renderer/
│   │   ├── index.html    # 加载状态覆盖层 + 底部状态栏
│   │   └── main.ts       # 国际化初始化 + Gateway 状态轮询
│   └── i18n/
│       ├── index.ts      # 本地化管理 (en/zh)
│       ├── en.ts         # 英文翻译
│       └── zh.ts         # 中文翻译
```

## 工作原理

```
┌──────────────────────────────────────────────┐
│              Electron BrowserWindow          │
│                                              │
│  ┌─────────────────────────────────────┐     │
│  │     OpenClaw Control UI (SPA)       │     │
│  │     http://127.0.0.1:18789/         │     │
│  │     #token=<auto-read>              │     │
│  │                                     │     │
│  │  Chat · Channels · Sessions · Cron  │     │
│  │  Skills · Nodes · Config · Logs     │     │
│  └──────────────┬──────────────────────┘     │
│                 │ WebSocket (ws://)           │
└─────────────────┼────────────────────────────┘
                  │
         ┌────────▼────────┐
         │  OpenClaw Gateway │
         │  port 18789       │
         └─────────────────┘
```

桌面应用将窗口直接加载到 Gateway 提供的 Control UI 页面（`http://127.0.0.1:18789`），并通过 URL fragment 自动注入认证 token。Electron 主进程在外部提供原生菜单栏、系统托盘和窗口管理，两者通过 preload 脚本的 IPC 桥接通信。

## 开发

```bash
# 安装依赖
npm install

# 开发模式（热重载）
npm run dev

# TypeScript 类型检查
npm run typecheck
```

## 生产构建与打包

### 1. 构建产物

```bash
npm run build
```

将 TypeScript 编译并通过 Vite 打包到 `dist/` 目录，生成三个独立的产物：
- `dist/main/index.js` — Electron 主进程
- `dist/preload/index.js` — 预加载脚本
- `dist/renderer/` — 渲染层（状态栏 + 加载界面）

### 2. 打包安装包

#### Windows

```bash
# 完整打包（NSIS 安装程序 + 便携版）
npm run package

# 仅打包目录（不创建安装程序，用于快速测试）
npm run package:dir
```

输出在 `release/` 目录：
- `release/OpenClaw Desktop Setup X.X.X.exe` — NSIS 安装程序
- `release/OpenClaw Desktop-X.X.X-portable.exe` — 便携版（单文件，免安装）

NSIS 安装程序特性：
- 支持选择安装路径
- 自动创建桌面快捷方式和开始菜单
- 支持管理员权限安装

#### macOS

```bash
npm run package
```

输出：`release/OpenClaw Desktop-X.X.X.dmg`

构建前需将 `build/icon.icns` 放到项目根目录的 `build/` 文件夹下。

#### Linux

```bash
npm run package
```

输出：`release/OpenClaw Desktop-X.X.X.AppImage` 和 `.deb` 包

### 构建图标

打包前需在 `build/` 目录下准备图标文件：

| 平台 | 文件名 | 格式 |
|---|---|---|
| Windows | `build/icon.ico` | ICO（多尺寸，最小 256×256） |
| macOS | `build/icon.icns` | ICNS |
| 托盘 | `public/tray-icon.png` | PNG（16×16 或 32×32） |

使用 [electron-icon-builder](https://github.com/nwjs-community/electron-icon-builder) 或其他工具从单张 PNG 生成各平台图标。

## 许可证

MIT
