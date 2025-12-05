import type { TranslationParams } from './types';

export class Localizator {
  private __langs: Record<string, Record<string, string>> = {};

  constructor(csvContent: string) {
    this.__langs = this.__parseCsv(csvContent);
  }

  /**
   * Статический метод для создания Localizator из файла
   */
  static async fromFile(filePath: string): Promise<Localizator> {
    try {
      const response = await fetch(filePath);
      if (!response.ok) {
        throw new Error(`Failed to load CSV file: ${response.statusText}`);
      }
      const csvContent = await response.text();
      return new Localizator(csvContent);
    } catch (error) {
      console.error('Error loading CSV file:', error);
      throw error;
    }
  }

  /**
   * Парсит CSV контент и создает структуру переводов
   */
  private __parseCsv(csvContent: string): Record<string, Record<string, string>> {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }

    // Первая строка содержит языки
    const headerLine = lines[0];
    const headers = this.__parseCsvLine(headerLine);
    
    if (headers[0].trim() !== 'locale') {
      throw new Error(`First column must be "locale", but got "${headers[0]}"`);
    }

    // Извлекаем языки (пропускаем первую колонку 'locale')
    const languages = headers.slice(1).map(lang => lang.trim());
    
    // Инициализируем структуру для каждого языка
    const langs: Record<string, Record<string, string>> = {};
    languages.forEach(lang => {
      const lowerLang = lang.toLowerCase();
      langs[lowerLang] = {};
    });

    // Парсим остальные строки
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = this.__parseCsvLine(line);
      if (values.length !== headers.length) {
        console.warn(`Line ${i + 1} has incorrect number of columns`);
        continue;
      }

      const key = values[0].trim();
      
      // Добавляем переводы для каждого языка
      languages.forEach((lang, index) => {
        const translation = (values[index + 1] || '').trim();
        langs[lang.toLowerCase()][key] = translation;
      });
    }

    return langs;
  }

  /**
   * Парсит одну строку CSV с учетом кавычек
   */
  private __parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // Экранированная кавычка
          current += '"';
          i++; // Пропускаем следующую кавычку
        } else {
          // Начало или конец кавычек
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        // Разделитель вне кавычек
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }

  /**
   * Получает перевод по ключу и языку
   */
  getText(key: string, lang: string, ...args: any[]): string {
    const normalizedLang = lang.toLowerCase();
    
    if (!this.__langs[normalizedLang] || !this.__langs[normalizedLang][key]) {
      return key; // Fallback на ключ
    }
    
    let text = this.__langs[normalizedLang][key];
    
    // Форматирование с параметрами
    if (args.length > 0) {
      text = this.__formatString(text, args);
    }
    
    return text;
  }

  /**
   * Форматирует строку с параметрами
   * Поддерживает как позиционные {0}, {1}, так и именованные {name} параметры
   */
  private __formatString(template: string, args: any[]): string {
    return template.replace(/\{(\w+)\}/g, (match, key) => {
      // Если ключ - число, используем позиционный параметр
      const index = parseInt(key, 10);
      if (!isNaN(index) && args[index] !== undefined) {
        return String(args[index]);
      }
      
      // Если первый аргумент - объект, ищем именованный параметр
      if (args.length > 0 && typeof args[0] === 'object' && args[0] !== null) {
        const params = args[0] as TranslationParams;
        if (params[key] !== undefined) {
          return String(params[key]);
        }
      }
      
      return match; // Возвращаем исходную строку если параметр не найден
    });
  }

  /**
   * Получает все доступные языки
   */
  getAvailableLanguages(): string[] {
    return Object.keys(this.__langs);
  }

  /**
   * Проверяет, поддерживается ли язык
   */
  isLanguageSupported(lang: string): boolean {
    const lowerLang = lang.toLowerCase();
    return this.__langs.hasOwnProperty(lowerLang);
  }
}
