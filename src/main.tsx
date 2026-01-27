// TEMPORARILY DISABLED FOR DEBUGGING:
// import './disable-console'; // Disable all console logs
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
function setViewportHeight() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}

// Set initial viewport height
setViewportHeight();

// Update viewport height on resize (orientation change, keyboard show/hide)
window.addEventListener('resize', setViewportHeight);
window.addEventListener('orientationchange', () => {
  // Delay to account for browser UI changes
  setTimeout(setViewportHeight, 100);
});

// TEMPORARILY DISABLED StrictMode for debugging infinite re-renders
createRoot(document.getElementById('root')!).render(
  <LocalizationProvider defaultLanguage="en">
    <App />
  </LocalizationProvider>
);
