import { API_URL } from '../config';

export interface LoginRequest {
  init_data: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

// Mock flag for design-only work
const USE_MOCKS = false; // Use real API for auth

export async function login(initData: string, signal?: AbortSignal): Promise<LoginResponse> {
  if (USE_MOCKS) {
    // Mock implementation - but log real data for debugging
    // console.log('🔧 Using MOCK auth (server auth not working)');
    // console.log('📝 Real init data would be:', initData.substring(0, 50) + '...');
    
    await new Promise(r => setTimeout(r, 200));
    const mockToken = 'mock_jwt_token_' + Date.now();
    
    // console.log('✅ Mock auth successful, token:', mockToken.substring(0, 20) + '...');
    
    return {
      access_token: mockToken,
      token_type: 'Bearer',
      expires_in: 3600
    };
  }

  const url = `${API_URL}/api/auth/login`;
  
  // console.log('🔐 Authenticating with:', url);
  // console.log('📝 Init data:', initData);
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ init_data: initData }),
      signal,
    });

    // console.log('🔐 Auth response status:', res.status, res.statusText);
    // console.log('📋 Auth response headers:', Object.fromEntries(res.headers.entries()));

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('❌ Auth Error Response:', text);
      console.error('🔍 Error details:');
      console.error('  - Status:', res.status);
      console.error('  - Status Text:', res.statusText);
      console.error('  - Response Body:', text);
      console.error('  - Request URL:', url);
      console.error('  - Init Data Length:', initData.length);
      
      // Try to parse error response
      try {
        const errorData = JSON.parse(text);
        console.error('  - Parsed Error:', errorData);
        if (errorData.detail) {
          console.error('  - Error Detail:', errorData.detail);
        }
      } catch (e) {
        console.error('  - Could not parse error response as JSON');
      }
      
      throw new Error(`Authentication failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data = await res.json();
    // console.log('✅ Auth Response data:', data);
    
    // Store JWT token in localStorage
    if (data.access_token) {
      localStorage.setItem('jwt', data.access_token);
      // console.log('💾 JWT token stored in localStorage:', `${data.access_token.substring(0, 20)}...`);
      
      // Verify token was saved
      const savedToken = localStorage.getItem('jwt');
      // console.log('✅ Token verification - saved successfully:', savedToken === data.access_token);
    } else {
      console.warn('⚠️ No access_token in response data');
    }

    return data;
  } catch (error) {
    console.error('💥 Auth error:', error);
    throw error;
  }
}

// Fake Telegram init data for testing (fallback)
export const FAKE_TELEGRAM_INIT_DATA = 'user=%7B%22id%22%3A123456789%2C%22first_name%22%3A%22Test%22%2C%22last_name%22%3A%22User%22%2C%22username%22%3A%22testuser%22%2C%22language_code%22%3A%22en%22%7D&chat_instance=-1234567890123456789&chat_type=sender&auth_date=1710000000&hash=fake_hash_for_testing';

// Parse and analyze Telegram init data
function parseInitData(initData: string) {
  const params = new URLSearchParams(initData);
  const parsed: any = {};
  
  for (const [key, value] of params.entries()) {
    if (key === 'user') {
      try {
        parsed.user = JSON.parse(decodeURIComponent(value));
      } catch (e) {
        parsed.user = value;
      }
    } else {
      parsed[key] = value;
    }
  }
  
  return parsed;
}

// Get real Telegram WebApp init data
export function getTelegramInitData(): string {
  // Check if we're running in Telegram WebApp
  if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
    const tg = window.Telegram.WebApp;
    
    // console.log('📱 Telegram WebApp detected');
    // console.log('🔍 WebApp initData:', tg.initData);
    // console.log('👤 WebApp initDataUnsafe:', tg.initDataUnsafe);
    
    // Use real initData if available
    if (tg.initData && tg.initData.trim() !== '') {
      // console.log('✅ Using real Telegram initData');
      
      // Parse and analyze the data
      const parsed = parseInitData(tg.initData);
      // console.log('🔍 Parsed init data:', parsed);
      // console.log('📅 Auth date:', new Date(parsed.auth_date * 1000).toISOString());
      // console.log('🔐 Has hash:', !!parsed.hash);
      // console.log('✍️ Has signature:', !!parsed.signature);
      // console.log('👤 User ID:', parsed.user?.id);
      // console.log('📏 Data length:', tg.initData.length);
      
      return tg.initData;
    } else {
      console.warn('⚠️ Telegram initData is empty, using fake data');
      return FAKE_TELEGRAM_INIT_DATA;
    }
  } else {
    console.warn('⚠️ Not running in Telegram WebApp, using fake data');
    return FAKE_TELEGRAM_INIT_DATA;
  }
}

// Auto-login function to be called on page load
export async function autoLogin(): Promise<void> {
  try {
    // console.log('🚀 Starting auto-login...');
    
    const initData = getTelegramInitData();
    // console.log('📋 Using init data:', initData.substring(0, 50) + '...');
    
    await login(initData);
    // console.log('✅ Auto-login successful');
  } catch (error) {
    console.error('❌ Auto-login failed:', error);
    // Don't throw - let the app continue with mock data
  }
}
