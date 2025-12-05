import type { SupportedLanguage } from './types';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from './constants';

/**
 * Определяет язык браузера
 */
export function getBrowserLanguage(): SupportedLanguage {
  const browserLang = navigator.language.split('-')[0] as SupportedLanguage;
  return SUPPORTED_LANGUAGES.includes(browserLang) ? browserLang : DEFAULT_LANGUAGE;
}

/**
 * Валидирует язык
 */
export function isValidLanguage(lang: string): lang is SupportedLanguage {
  return SUPPORTED_LANGUAGES.includes(lang as SupportedLanguage);
}

/**
 * Сохраняет язык в localStorage
 */
export function saveLanguageToStorage(language: SupportedLanguage): void {
  try {
    localStorage.setItem('pxl-language', language);
  } catch (error) {
    console.warn('Failed to save language to localStorage:', error);
  }
}

/**
 * Загружает язык из localStorage
 */
export function loadLanguageFromStorage(): SupportedLanguage | null {
  try {
    const saved = localStorage.getItem('pxl-language');
    return saved && isValidLanguage(saved) ? saved : null;
  } catch (error) {
    console.warn('Failed to load language from localStorage:', error);
    return null;
  }
}

/**
 * Загружает CSV файл
 */
export async function loadCsvFile(filePath: string = '/localization/texts.csv'): Promise<string> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load CSV file: ${response.statusText}`);
    }
    return await response.text();
  } catch (error) {
    console.error('Error loading CSV file:', error);
    throw error;
  }
}

/**
 * Путь к файлу локализации
 */
export const LOCALIZATION_FILE_PATH = '/localization/texts.csv';
