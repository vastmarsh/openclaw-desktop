/**
 * English translations for OpenClaw Desktop
 */

export const en = {
  // App
  "app.title": "OpenClaw Desktop",
  "app.loading": "Loading...",
  "app.connecting": "Connecting to Gateway...",
  "app.connected": "Connected",
  "app.disconnected": "Disconnected",
  "app.reconnecting": "Reconnecting...",

  // Navigation
  "nav.chat": "Chat",
  "nav.channels": "Channels",
  "nav.sessions": "Sessions",
  "nav.cron": "Cron Jobs",
  "nav.skills": "Skills",
  "nav.nodes": "Nodes",
  "nav.config": "Configuration",
  "nav.debug": "Debug",
  "nav.logs": "Logs",
  "nav.settings": "Settings",

  // Settings
  "settings.title": "Settings",
  "settings.language": "Language",
  "settings.language.en": "English",
  "settings.language.zh": "中文",
  "settings.gateway.url": "Gateway URL",
  "settings.gateway.autoStart": "Auto-start Gateway",
  "settings.gateway.autoStart.desc": "Start the Gateway automatically when the app launches",
  "settings.theme": "Theme",
  "settings.theme.light": "Light",
  "settings.theme.dark": "Dark",
  "settings.theme.system": "System",
  "settings.about": "About",
  "settings.about.version": "Version",
  "settings.about.platform": "Platform",

  // Chat
  "chat.placeholder": "Type a message...",
  "chat.send": "Send",
  "chat.stop": "Stop",
  "chat.history.empty": "No messages yet. Start a conversation!",
  "chat.error.send": "Failed to send message",
  "chat.error.history": "Failed to load chat history",

  // Gateway
  "gateway.start": "Start Gateway",
  "gateway.stop": "Stop Gateway",
  "gateway.running": "Running",
  "gateway.stopped": "Stopped",
  "gateway.starting": "Starting...",
  "gateway.stopping": "Stopping...",
  "gateway.error.start": "Failed to start Gateway",
  "gateway.error.stop": "Failed to stop Gateway",

  // Common
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.add": "Add",
  "common.refresh": "Refresh",
  "common.loading": "Loading...",
  "common.error": "Error",
  "common.success": "Success",
  "common.confirm": "Confirm",
  "common.close": "Close",
  "common.retry": "Retry",
} as const;

export type TranslationKey = keyof typeof en;
