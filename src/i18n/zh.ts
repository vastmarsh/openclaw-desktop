/**
 * 中文翻译 — OpenClaw 桌面端
 */

import type { TranslationKey } from "./en.js";

export const zh: Record<TranslationKey, string> = {
  // App
  "app.title": "OpenClaw 桌面端",
  "app.loading": "加载中...",
  "app.connecting": "正在连接网关...",
  "app.connected": "已连接",
  "app.disconnected": "未连接",
  "app.reconnecting": "重新连接中...",

  // Navigation
  "nav.chat": "对话",
  "nav.channels": "通道",
  "nav.sessions": "会话",
  "nav.cron": "定时任务",
  "nav.skills": "技能",
  "nav.nodes": "节点",
  "nav.config": "配置",
  "nav.debug": "调试",
  "nav.logs": "日志",
  "nav.settings": "设置",

  // Settings
  "settings.title": "设置",
  "settings.language": "语言",
  "settings.language.en": "English",
  "settings.language.zh": "中文",
  "settings.gateway.url": "网关地址",
  "settings.gateway.autoStart": "自动启动网关",
  "settings.gateway.autoStart.desc": "应用启动时自动运行 Gateway",
  "settings.theme": "主题",
  "settings.theme.light": "浅色",
  "settings.theme.dark": "深色",
  "settings.theme.system": "跟随系统",
  "settings.about": "关于",
  "settings.about.version": "版本",
  "settings.about.platform": "平台",

  // Chat
  "chat.placeholder": "输入消息...",
  "chat.send": "发送",
  "chat.stop": "停止",
  "chat.history.empty": "暂无消息，开始对话吧！",
  "chat.error.send": "发送消息失败",
  "chat.error.history": "加载聊天记录失败",

  // Gateway
  "gateway.start": "启动网关",
  "gateway.stop": "停止网关",
  "gateway.running": "运行中",
  "gateway.stopped": "已停止",
  "gateway.starting": "启动中...",
  "gateway.stopping": "停止中...",
  "gateway.error.start": "启动网关失败",
  "gateway.error.stop": "停止网关失败",

  // Common
  "common.save": "保存",
  "common.cancel": "取消",
  "common.delete": "删除",
  "common.edit": "编辑",
  "common.add": "添加",
  "common.refresh": "刷新",
  "common.loading": "加载中...",
  "common.error": "错误",
  "common.success": "成功",
  "common.confirm": "确认",
  "common.close": "关闭",
  "common.retry": "重试",
};
