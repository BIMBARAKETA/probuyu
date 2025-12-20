// API Configuration with CORS proxy support
const isDevelopment = import.meta.env.DEV;
const envApiUrl = import.meta.env.VITE_API_URL;

// In development, use relative paths to leverage Vite proxy
// In production, use full URL
export const API_URL = isDevelopment && !envApiUrl 
  ? '' // Empty string for relative paths in development
  : envApiUrl || 'https://api.1xpixelbattle.ru';

// Mock mode configuration
// Установите в true чтобы использовать моковые данные карты 50x100 без подключения к серверу
export const MOCK_MODE = false;

// Debug logging
// console.log('🔧 API Configuration:');
// console.log('  - Environment:', isDevelopment ? 'Development' : 'Production');
// console.log('  - VITE_API_URL env var:', envApiUrl);
// console.log('  - Final API_URL:', API_URL);
// console.log('  - Using proxy:', isDevelopment && !envApiUrl ? 'Yes' : 'No');
// console.log('  - Mock mode:', MOCK_MODE ? '✅ ENABLED' : '❌ Disabled');
