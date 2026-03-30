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

// Высота layout: на тач-мобилках не даём ей уменьшаться при клавиатуре (и innerHeight, и visualViewport часто проседают вместе).
let stableViewportHeightPx: number | null = null;

/** Телефоны/планшеты без hover — фиксируем высоту только вверх; на десктопе окно можно уменьшать. */
function shouldLockLayoutHeightToMaxSeen(): boolean {
  if (typeof window.matchMedia !== 'function') return false;
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return true;
  // Часть WebView даёт pointer: fine — всё равно сжимают layout под клавиатуру
  if (typeof window.innerWidth === 'number' && window.innerWidth <= 600) return true;
  return false;
}

function getPreferredViewportHeightPx(): number {
  const tg = window.Telegram?.WebApp as any;
  const tgStable = typeof tg?.viewportStableHeight === 'number' ? tg.viewportStableHeight : null;
  if (tgStable && tgStable > 0) return tgStable;

  const inner = window.innerHeight;
  const vv = window.visualViewport?.height ?? 0;
  return Math.max(inner, vv || 0) || inner;
}

function setViewportHeight() {
  const raw = getPreferredViewportHeightPx();
  const lock = shouldLockLayoutHeightToMaxSeen();

  if (stableViewportHeightPx == null) {
    stableViewportHeightPx = raw;
  } else if (lock) {
    stableViewportHeightPx = Math.max(stableViewportHeightPx, raw);
  } else {
    stableViewportHeightPx = raw;
  }

  const heightPx = stableViewportHeightPx;
  const vh = heightPx * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);

  // Явный px на корне документа: иначе WebKit/Android часто сжимают layout между верхом экрана и клавиатурой,
  // даже если в CSS стоит calc(var(--vh)*100).
  document.documentElement.style.height = `${heightPx}px`;
  document.documentElement.style.minHeight = `${heightPx}px`;
  document.body.style.height = `${heightPx}px`;
  document.body.style.minHeight = `${heightPx}px`;
  const root = document.getElementById('root');
  if (root) {
    root.style.height = `${heightPx}px`;
    root.style.minHeight = `${heightPx}px`;
  }
}

// Chrome 108+: клавиатура поверх страницы, layout не сжимается (дублирует meta interactive-widget)
if (typeof navigator !== 'undefined' && 'virtualKeyboard' in navigator) {
  try {
    (navigator as unknown as { virtualKeyboard: { overlaysContent: boolean } }).virtualKeyboard.overlaysContent = true;
  } catch {
    /* ignore */
  }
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
