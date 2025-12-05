import type { SupportedLanguage } from './constants';

// Реэкспортируем SupportedLanguage для удобства
export type { SupportedLanguage };

// Параметры для форматирования строк
export interface TranslationParams {
  [key: string]: string | number;
}

// Ключи переводов - теперь любая строка (для поддержки динамических ключей из CSV)
export type TranslationKey = string;

// Тип для функции перевода
export type TranslationFunction = (
  key: string, 
  params?: TranslationParams
) => string;
