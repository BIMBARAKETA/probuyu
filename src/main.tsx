import './disable-console';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LocalizationProvider } from './localization';

// Telegram WebApp initialization
if (window.Telegram?.WebApp) {
  const tg = window.Telegram.WebApp;
  
  // Expand app to full screen
  tg.expand();
  
  // Disable vertical swipes (if available in newer version)
  if ('disableVerticalSwipes' in tg && typeof (tg as any).disableVerticalSwipes === 'function') {
    (tg as any).disableVerticalSwipes();
  }
  
  // Enable closing confirmation (optional)
  tg.enableClosingConfirmation();
  
  // console.log('🚀 Telegram WebApp initialized');
  // console.log('Platform:', tg.platform);
  // console.log('Version:', tg.version);
}

// Mobile viewport height fix for iOS Safari and Android Chrome
let stableViewportHeightPx: number | null = null;

function isTextInputFocused(): boolean {
  const ae = document.activeElement as HTMLElement | null;
  if (!ae) return false;
  const tag = ae.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || ae.isContentEditable;
}

function getPreferredViewportHeightPx(): number {
  const tg = window.Telegram?.WebApp as any;
  const tgStable = typeof tg?.viewportStableHeight === 'number' ? tg.viewportStableHeight : null;
  if (tgStable && tgStable > 0) return tgStable;

  return window.visualViewport?.height ?? window.innerHeight;
}

function setViewportHeight() {
  // В Telegram WebView / мобильных браузерах `window.resize` не всегда срабатывает на hide клавиатуры.
  // `visualViewport.height` надёжнее отражает реальную видимую область.
  //
  // Но при открытии клавиатуры высота может резко "просесть" (и иногда resize прилетает раньше, чем focus),
  // из‑за чего игра сжимается/ломает карту. Поэтому:
  // - держим стабильную высоту (max/последняя нормальная)
  // - не уменьшаем её на "клавиатурных" просадках
  const viewportHeightPx = getPreferredViewportHeightPx();

  if (stableViewportHeightPx == null) {
    stableViewportHeightPx = viewportHeightPx;
  }

  const keyboardLikeDrop =
    isTextInputFocused() ||
    viewportHeightPx < stableViewportHeightPx - 120; // порог: отличаем клавиатуру от мелких колебаний UI

  const heightToUsePx = keyboardLikeDrop ? stableViewportHeightPx : viewportHeightPx;

  if (!keyboardLikeDrop) {
    stableViewportHeightPx = viewportHeightPx;
  }

  const vh = heightToUsePx * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}

// Set initial viewport height
setViewportHeight();

// Update viewport height on resize (orientation change, keyboard show/hide)
window.addEventListener('resize', setViewportHeight);
window.addEventListener('orientationchange', () => {
  // Delay to account for browser UI changes
  stableViewportHeightPx = null;
  setTimeout(setViewportHeight, 100);
});

// VisualViewport: более надёжные события для появления/скрытия клавиатуры
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', setViewportHeight);
  // Некоторые WebView меняют высоту через scroll без resize.
  // Debounce scroll: на iOS при паннинге карты scroll может срабатывать часто и вызывать
  // лишние обновления --vh → ResizeObserver → ресайз. 150ms снижает флаттер.
  let scrollDebounceId: ReturnType<typeof setTimeout> | null = null;
  window.visualViewport.addEventListener('scroll', () => {
    if (scrollDebounceId) clearTimeout(scrollDebounceId);
    scrollDebounceId = setTimeout(() => {
      scrollDebounceId = null;
      setViewportHeight();
    }, 150);
  });
}

// Telegram Mini Apps: viewportChanged событие тоже может приходить без window.resize
if (window.Telegram?.WebApp && typeof (window.Telegram.WebApp as any).onEvent === 'function') {
  (window.Telegram.WebApp as any).onEvent('viewportChanged', setViewportHeight);
}

// TEMPORARILY DISABLED StrictMode for debugging infinite re-renders
createRoot(document.getElementById('root')!).render(
  <LocalizationProvider defaultLanguage="en">
    <App />
  </LocalizationProvider>
);
