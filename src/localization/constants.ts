export type SupportedLanguage = 'ru' | 'en';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['ru', 'en'];

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export const LANGUAGE_STORAGE_KEY = 'pxl-language';

export const LANGUAGE_METADATA = {
  ru: {
    name: 'Russian',
    flag: '🇷🇺',
    code: 'ru'
  },
  en: {
    name: 'English', 
    flag: '🇺🇸',
    code: 'en'
  }
} as const;

