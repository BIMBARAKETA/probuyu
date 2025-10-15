// Mock tokens for development and testing
export interface MockToken {
  id: string;
  name: string;
  token: string;
  description: string;
  icon: string;
  factionColor?: 'green' | 'red' | 'neutral'; // Цвет фракции для UI
  factionName?: string; // Название фракции
}

export const MOCK_TOKENS: MockToken[] = [
  {
    id: 'streamer',
    name: 'Стример',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImQxZDhhNTliLWI4MmItNDEyNC04NWUwLWViZTU5NmY2M2UxNCIsImNyZWF0ZWRfYXQiOiIyMDI1LTEwLTEwIDE2OjQzOjEwLjgxNjI2OSJ9.lNNSoUP0JVX5W5Ny4Hq9bZLa5G3L4qmVlQy7-XH5O9M',
    description: 'JWT токен для пользователя "Стример" (telegram_id: 3)',
    icon: '🎮',
    factionColor: 'green',
    factionName: 'Test Faction'
  },
  {
    id: 'dmitry',
    name: 'Дмитрий',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjcyNzU3YzVjLWRhNGQtNGJmNS1iZmJjLWNkNGI4OGZmNTBhZCIsImNyZWF0ZWRfYXQiOiIyMDI1LTEwLTEwIDE2OjQzOjMxLjQ4OTAyNSJ9.4IlFNHJ3X3fVwA97sf_tK1lHAGAyz4Rsl7-LZmuWkJQ',
    description: 'JWT токен для пользователя "Дмитрий" (telegram_id: 2)',
    icon: '👨‍💼',
    factionColor: 'green',
    factionName: 'Test Faction'
  },
  {
    id: 'ivan',
    name: 'Иван',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImUwMmM3ZmY0LTExNmUtNGVhNi1iZGEwLTk1ODVjODQ2MDA0ZSIsImNyZWF0ZWRfYXQiOiIyMDI1LTEwLTEwIDE2OjQ0OjQwLjI5ODk1MiJ9.WOfvsiQURkfmmLUjs5AK7WXrnmJWZrR5Yf2HFHRWHls',
    description: 'JWT токен для пользователя "Иван" (telegram_id: 1)',
    icon: '👨‍🔧',
    factionColor: 'red',
    factionName: 'Первая фракция'
  },
  {
    id: 'alexander',
    name: 'Александр',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImRlNGUwNDMwLTI2YWYtNGFkMi1iODgzLTZiZDAxZGJhODE1YiIsImNyZWF0ZWRfYXQiOiIyMDI1LTEwLTEwIDE2OjQ1OjAyLjgyMjU0NiJ9.tOUrmvzfPgXG3z2dlJb4x-KA6zHNthGNHC1YrOVntEQ',
    description: 'JWT токен для пользователя "Александр" (telegram_id: 0, username: op1alex)',
    icon: '👑',
    factionColor: 'red',
    factionName: 'Первая фракция'
  },
  {
    id: 'test',
    name: 'Test User',
    token: 'test',
    description: 'Тестовый токен (владелец "Первая фракция")',
    icon: '🧪',
    factionColor: 'red',
    factionName: 'Первая фракция'
  },
  {
    id: 'neutral',
    name: 'Neutral User',
    token: 'neutral_mock',
    description: 'Пользователь без фракции (мок)',
    icon: '⚪',
    factionColor: 'neutral',
    factionName: 'Без фракции'
  }
];

// Current active token storage key
const ACTIVE_TOKEN_KEY = 'pxl_active_token';

// Token management class
export class TokenManager {
  private static instance: TokenManager;
  private currentTokenIndex: number = 0;
  private listeners: Array<(token: MockToken) => void> = [];

  private constructor() {
    // Load saved token index from localStorage
    const savedIndex = localStorage.getItem(ACTIVE_TOKEN_KEY);
    if (savedIndex !== null) {
      const index = parseInt(savedIndex, 10);
      if (index >= 0 && index < MOCK_TOKENS.length) {
        this.currentTokenIndex = index;
      }
    }
    
    const currentToken = this.getCurrentToken();
    console.log(`🔐 TokenManager initialized:`);
    console.log(`  Active token: ${currentToken.name} (${currentToken.description})`);
    console.log(`  Authorization: ${this.getAuthHeader()}`);
  }

  public static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  // Get current active token
  public getCurrentToken(): MockToken {
    return MOCK_TOKENS[this.currentTokenIndex];
  }

  // Switch to next token
  public switchToNextToken(): MockToken {
    const oldToken = this.getCurrentToken();
    this.currentTokenIndex = (this.currentTokenIndex + 1) % MOCK_TOKENS.length;
    
    // Save to localStorage
    localStorage.setItem(ACTIVE_TOKEN_KEY, this.currentTokenIndex.toString());
    
    const newToken = this.getCurrentToken();
    
    // Notify all listeners
    this.listeners.forEach(listener => listener(newToken));
    
    console.log(`🔄 Token switched:`);
    console.log(`  From: ${oldToken.name} (${oldToken.description})`);
    console.log(`  To: ${newToken.name} (${newToken.description})`);
    console.log(`  New Authorization: ${this.getAuthHeader()}`);
    
    return newToken;
  }

  // Set specific token by ID
  public setTokenById(tokenId: string): MockToken | null {
    const oldToken = this.getCurrentToken();
    const index = MOCK_TOKENS.findIndex(token => token.id === tokenId);
    if (index === -1) {
      console.error(`❌ Token with ID "${tokenId}" not found`);
      return null;
    }

    this.currentTokenIndex = index;
    localStorage.setItem(ACTIVE_TOKEN_KEY, this.currentTokenIndex.toString());
    
    const newToken = this.getCurrentToken();
    this.listeners.forEach(listener => listener(newToken));
    
    console.log(`🎯 Token set by ID:`);
    console.log(`  From: ${oldToken.name} (${oldToken.description})`);
    console.log(`  To: ${newToken.name} (${newToken.description})`);
    console.log(`  New Authorization: ${this.getAuthHeader()}`);
    
    return newToken;
  }

  // Subscribe to token changes
  public onTokenChange(listener: (token: MockToken) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Get all available tokens
  public getAllTokens(): MockToken[] {
    return [...MOCK_TOKENS];
  }

  // Get token for API requests
  public getAuthHeader(): string {
    const token = this.getCurrentToken().token;
    return token === 'test' ? 'Bearer test' : `Bearer ${token}`;
  }
}

// Convenience functions
export const tokenManager = TokenManager.getInstance();

export const getCurrentToken = () => tokenManager.getCurrentToken();
export const switchToken = () => tokenManager.switchToNextToken();
export const getAuthHeader = () => tokenManager.getAuthHeader();
