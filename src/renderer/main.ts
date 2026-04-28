/**
 * Renderer process — lightweight overlay
 *
 * Runs as the main window's initial content. Shows a loading screen
 * while the Control UI loads, then provides a thin status bar at the
 * bottom of the window.
 *
 * When running outside Electron (regular browser), it degrades gracefully.
 */

import { initI18n, t, setLocale, getLocale } from "../i18n/index.js";

// ─── State ──────────────────────────────────────────────────────────────────

const isElectron = typeof window.electronAPI !== "undefined";

// ─── DOM References ─────────────────────────────────────────────────────────

const loadingOverlay = document.getElementById("loading-overlay");
const loadingText = document.getElementById("loading-text");
const loadingSub = document.getElementById("loading-sub");
const gwDot = document.getElementById("gw-dot");
const gwStatus = document.getElementById("gw-status");
const versionLabel = document.getElementById("version-label");
const langBtn = document.getElementById("lang-btn");

// ─── i18n ───────────────────────────────────────────────────────────────────

function updateLangButton(): void {
  if (!langBtn) return;
  langBtn.textContent = getLocale() === "en" ? "中文" : "EN";
  langBtn.title = getLocale() === "en" ? "Switch to Chinese" : "Switch to English";
}

function toggleLanguage(): void {
  const newLang = getLocale() === "en" ? "zh" : "en";
  setLocale(newLang);
  updateLangButton();

  if (isElectron) {
    window.electronAPI.setLanguage(newLang);
  }
}

// ─── Gateway Status ─────────────────────────────────────────────────────────

async function updateGatewayStatus(): Promise<void> {
  if (!isElectron || !window.electronAPI.gatewayStatus) {
    if (gwDot) gwDot.className = "status-dot";
    if (gwStatus) gwStatus.textContent = "Gateway: N/A (browser mode)";
    return;
  }

  try {
    const status = await window.electronAPI.gatewayStatus();
    if (gwDot) {
      gwDot.className = `status-dot ${status.running ? "connected" : "disconnected"}`;
    }
    if (gwStatus) {
      const label = getLocale() === "zh"
        ? (status.running ? "网关：运行中" : "网关：已停止")
        : (status.running ? "Gateway: Running" : "Gateway: Stopped");
      gwStatus.textContent = label;
    }
  } catch {
    if (gwDot) gwDot.className = "status-dot disconnected";
    if (gwStatus) gwStatus.textContent = getLocale() === "zh" ? "网关：未知" : "Gateway: Unknown";
  }
}

// ─── App Info ───────────────────────────────────────────────────────────────

async function showAppInfo(): Promise<void> {
  if (!isElectron || !window.electronAPI.getAppInfo) return;
  try {
    const info = await window.electronAPI.getAppInfo();
    if (versionLabel) versionLabel.textContent = `v${info.version}`;
  } catch {
    // ignore
  }
}

// ─── Initialization ─────────────────────────────────────────────────────────

async function init(): Promise<void> {
  // Initialize i18n
  initI18n();

  // If running in Electron, sync language from main process
  if (isElectron) {
    try {
      const savedLang = await window.electronAPI.getLanguage();
      if (savedLang) {
        setLocale(savedLang as "en" | "zh");
      }

      // Listen for language changes from native menu
      window.electronAPI.onLanguageChanged((lang: string) => {
        setLocale(lang as "en" | "zh");
        updateLangButton();
      });
    } catch {
      // ignore
    }
  }

  updateLangButton();

  // Language toggle button
  langBtn?.addEventListener("click", toggleLanguage);

  // Show app info
  await showAppInfo();

  // Check gateway status
  await updateGatewayStatus();

  // Refresh gateway status periodically
  setInterval(updateGatewayStatus, 10000);

  // Hide loading overlay (Control UI is loading in the background)
  // The overlay fades out after a brief delay to avoid flicker
  setTimeout(() => {
    loadingOverlay?.classList.add("hidden");
  }, 800);

  // If loading takes too long, update the message
  setTimeout(() => {
    if (loadingOverlay && !loadingOverlay.classList.contains("hidden")) {
      if (loadingText) loadingText.textContent = getLocale() === "zh" ? "仍在加载..." : "Still loading...";
      if (loadingSub) loadingSub.textContent = getLocale() === "zh" ? "如果长时间无响应，请检查 Gateway 是否运行" : "If this persists, check that the Gateway is running";
    }
  }, 5000);
}

init();
