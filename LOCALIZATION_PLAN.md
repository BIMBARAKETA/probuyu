# План реализации системы локализации для PXL Frontend

## Обзор проекта

**Проект:** PXL Frontend - React/TypeScript игровое приложение с Vite  
**Цель:** Реализация полноценной системы локализации для поддержки множественных языков  
**Стек:** React 19.1.1, TypeScript 5.8.3, Vite 7.1.2  

## Архитектурные решения

### Выбранный подход
- **React Context API** - для глобального управления состоянием языка
- **CSV файл** - для хранения переводов (как в проекте IPS, удобно для редактирования)
- **TypeScript типизация** - для безопасности переводов и автодополнения
- **Синхронная загрузка** - CSV парсится при инициализации приложения
- **localStorage** - для персистентности выбранного языка

### Структура файлов
```
src/
├── localization/
│   ├── data/
│   │   └── texts.csv        # CSV файл с переводами (как в IPS)
│   ├── types.ts             # TypeScript типы
│   ├── context.tsx          # React Context
│   ├── hooks.ts             # Хуки для работы с локализацией
│   ├── localizator.ts       # Класс для работы с CSV (адаптированный из IPS)
│   ├── utils.ts             # Утилиты
│   └── constants.ts         # Константы (поддерживаемые языки, ключи)
```

---

## Детальный план реализации

### Этап 1: Базовая инфраструктура (2-3 часа)

#### 1.1 Создание TypeScript типов (`src/localization/types.ts`)

**Задачи:**
- Определить поддерживаемые языки
- Создать интерфейс структуры переводов
- Типизировать ключи переводов
- Создать типы для параметров форматирования

**Детали реализации:**
```typescript
// Поддерживаемые языки
export type SupportedLanguage = 'ru' | 'en';

// Структура переводов (вложенные объекты)
export interface Translations {
  common: {
    buttons: {
      save: string;
      cancel: string;
      delete: string;
      confirm: string;
      back: string;
    };
    messages: {
      loading: string;
      error: string;
      success: string;
      noData: string;
    };
  };
  game: {
    map: {
      title: string;
      zoomIn: string;
      zoomOut: string;
      center: string;
    };
    profile: {
      level: string;
      experience: string;
      faction: string;
    };
    actions: {
      attack: string;
      defend: string;
      upgrade: string;
      capture: string;
    };
  };
  menu: {
    main: {
      map: string;
      profile: string;
      shop: string;
      tasks: string;
      events: string;
    };
    settings: {
      language: string;
      sound: string;
      notifications: string;
    };
  };
}

// Ключи переводов в формате CSV (слэши вместо точек)
export type TranslationKey = 
  | 'common/buttons/save'
  | 'common/buttons/cancel'
  | 'game/map/title'
  | 'game/profile/level'
  // ... и так далее

// Параметры для форматирования строк
export interface TranslationParams {
  [key: string]: string | number;
}

// Тип для функции перевода
export type TranslationFunction = (
  key: TranslationKey, 
  params?: TranslationParams
) => string;
```

#### 1.2 Создание констант (`src/localization/constants.ts`)

**Задачи:**
- Определить список поддерживаемых языков
- Создать константы для localStorage ключей
- Определить язык по умолчанию

**Детали реализации:**
```typescript
import { SupportedLanguage } from './types';

// Поддерживаемые языки
export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['ru', 'en'];

// Язык по умолчанию
export const DEFAULT_LANGUAGE: SupportedLanguage = 'ru';

// Ключ для localStorage
export const LANGUAGE_STORAGE_KEY = 'pxl-language';

// Метаданные языков для UI
export const LANGUAGE_METADATA = {
  ru: {
    name: 'Русский',
    flag: '🇷🇺',
    code: 'ru'
  },
  en: {
    name: 'English',
    flag: '🇺🇸',
    code: 'en'
  }
} as const;
```

#### 1.3 Создание CSV файла переводов (`src/localization/data/texts.csv`)

**Задачи:**
- Создать CSV файл по образцу из проекта IPS
- Структура: первая строка - языки, остальные - ключ и переводы
- Поддержка форматирования через `{параметр}`

**Структура CSV файла:**
```csv
locale,RU,EN
common/buttons/save,Сохранить,Save
common/buttons/cancel,Отмена,Cancel
common/buttons/delete,Удалить,Delete
common/buttons/confirm,Подтвердить,Confirm
common/buttons/back,Назад,Back
common/messages/loading,Загрузка...,Loading...
common/messages/error,Произошла ошибка,An error occurred
common/messages/success,Успешно,Success
common/messages/noData,Нет данных,No data
game/map/title,Карта,Map
game/map/zoomIn,Приблизить,Zoom In
game/map/zoomOut,Отдалить,Zoom Out
game/map/center,Центрировать,Center
game/profile/level,Уровень: {level},Level: {level}
game/profile/experience,Опыт: {current}/{total},Experience: {current}/{total}
game/profile/faction,Фракция: {name},Faction: {name}
game/actions/attack,Атаковать,Attack
game/actions/defend,Защищать,Defend
game/actions/upgrade,Улучшить,Upgrade
game/actions/capture,Захватить,Capture
menu/main/map,Карта,Map
menu/main/profile,Профиль,Profile
menu/main/shop,Магазин,Shop
menu/main/tasks,Задания,Tasks
menu/main/events,События,Events
menu/settings/language,Язык,Language
menu/settings/sound,Звук,Sound
menu/settings/notifications,Уведомления,Notifications
```

**Преимущества CSV подхода:**
- ✅ Легко редактировать в Excel/Google Sheets
- ✅ Все переводы в одном файле
- ✅ Простое добавление новых языков (новая колонка)
- ✅ Удобно для переводчиков
- ✅ Версионирование в Git

#### 1.4 Класс Localizator (`src/localization/localizator.ts`)

**Задачи:**
- Адаптировать класс Localizator из проекта IPS для React
- Парсинг CSV файла
- Получение переводов по ключу с форматированием

**Детали реализации:**
```typescript
import { SupportedLanguage, TranslationParams } from './types';

export class Localizator {
  private __langs: Record<string, Record<string, string>> = {};
  private __csvContent: string = '';

  constructor(csvContent: string) {
    this.__csvContent = csvContent;
    this.__langs = this.__parseCsv(csvContent);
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
    
    if (headers[0] !== 'locale') {
      throw new Error('First column must be "locale"');
    }

    // Извлекаем языки (пропускаем первую колонку 'locale')
    const languages = headers.slice(1);
    
    // Инициализируем структуру для каждого языка
    const langs: Record<string, Record<string, string>> = {};
    languages.forEach(lang => {
      langs[lang.toLowerCase()] = {};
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

      const key = values[0];
      
      // Добавляем переводы для каждого языка
      languages.forEach((lang, index) => {
        const translation = values[index + 1] || '';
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
      console.warn(`Translation not found for key "${key}" in language "${lang}"`);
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
      
      // Если первый аргument - объект, ищем именованный параметр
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
    return this.__langs.hasOwnProperty(lang.toLowerCase());
  }
}
```

#### 1.5 Утилиты (`src/localization/utils.ts`)

**Задачи:**
- Функции для работы с браузером и localStorage
- Загрузка CSV файла
- Валидация языка

**Детали реализации:**
```typescript
import { SupportedLanguage } from './types';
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
export async function loadCsvFile(filePath: string): Promise<string> {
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
```

---

### Этап 2: React Context и хуки (3-4 часа)

#### 2.1 LocalizationContext (`src/localization/context.tsx`)

**Задачи:**
- Создать контекст для хранения состояния локализации
- Реализовать Provider с загрузкой переводов
- Обеспечить типобезопасность

**Детали реализации:**
```typescript
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  SupportedLanguage, 
  Translations, 
  TranslationFunction,
  TranslationParams 
} from './types';
import { 
  DEFAULT_LANGUAGE, 
  SUPPORTED_LANGUAGES 
} from './constants';
import { 
  getTranslation, 
  getBrowserLanguage, 
  saveLanguageToStorage, 
  loadLanguageFromStorage,
  isValidLanguage 
} from './utils';

// Интерфейс контекста
interface LocalizationContextType {
  language: SupportedLanguage;
  localizator: Localizator | null;
  isLoading: boolean;
  error: string | null;
  setLanguage: (language: SupportedLanguage) => void;
  t: TranslationFunction;
  availableLanguages: SupportedLanguage[];
}

// Создание контекста
const LocalizationContext = createContext<LocalizationContextType | null>(null);

// Интерфейс пропсов Provider
interface LocalizationProviderProps {
  children: ReactNode;
  defaultLanguage?: SupportedLanguage;
}

// Provider компонент
export const LocalizationProvider: React.FC<LocalizationProviderProps> = ({
  children,
  defaultLanguage
}) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    // Приоритет: сохраненный язык -> переданный по умолчанию -> язык браузера -> дефолтный
    return loadLanguageFromStorage() || 
           defaultLanguage || 
           getBrowserLanguage() || 
           DEFAULT_LANGUAGE;
  });
  
  const [localizator, setLocalizator] = useState<Localizator | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Функция загрузки переводов из CSV
  const loadTranslations = async (): Promise<Localizator> => {
    try {
      // Загружаем CSV файл
      const csvContent = await loadCsvFile('/src/localization/data/texts.csv');
      return new Localizator(csvContent);
    } catch (err) {
      console.error('Failed to load translations from CSV:', err);
      throw new Error('Failed to load translations from CSV');
    }
  };

  // Функция смены языка (синхронная, так как переводы уже загружены)
  const setLanguage = (newLanguage: SupportedLanguage): void => {
    if (!isValidLanguage(newLanguage)) {
      console.warn(`Invalid language: ${newLanguage}`);
      return;
    }

    if (!localizator?.isLanguageSupported(newLanguage)) {
      console.warn(`Language not supported: ${newLanguage}`);
      return;
    }

    setLanguageState(newLanguage);
    saveLanguageToStorage(newLanguage);
  };

  // Функция перевода
  const t: TranslationFunction = (key, params) => {
    if (!localizator) {
      return key; // Fallback если локализатор не загружен
    }
    
    if (params) {
      return localizator.getText(key, language, params);
    }
    
    return localizator.getText(key, language);
  };

  // Загрузка переводов при монтировании
  useEffect(() => {
    loadTranslations()
      .then(setLocalizator)
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Failed to load translations');
        console.error('Failed to load initial translations:', err);
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Значение контекста
  const contextValue: LocalizationContextType = {
    language,
    localizator,
    isLoading,
    error,
    setLanguage,
    t,
    availableLanguages: SUPPORTED_LANGUAGES
  };

  return (
    <LocalizationContext.Provider value={contextValue}>
      {children}
    </LocalizationContext.Provider>
  );
};

// Хук для использования контекста
export const useLocalizationContext = (): LocalizationContextType => {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalizationContext must be used within LocalizationProvider');
  }
  return context;
};
```

#### 2.2 Хуки (`src/localization/hooks.ts`)

**Задачи:**
- Создать удобные хуки для различных случаев использования
- Обеспечить простоту использования в компонентах

**Детали реализации:**
```typescript
import { useCallback } from 'react';
import { useLocalizationContext } from './context';
import { SupportedLanguage, TranslationFunction, TranslationParams } from './types';

/**
 * Основной хук для работы с переводами
 * Возвращает функцию перевода и метаданные
 */
export const useTranslation = () => {
  const { t, language, isLoading, error } = useLocalizationContext();
  
  return {
    t,
    language,
    isLoading,
    error
  };
};

/**
 * Хук для работы с языком
 * Возвращает текущий язык и функцию его смены
 */
export const useLanguage = () => {
  const { language, setLanguage, availableLanguages, isLoading } = useLocalizationContext();
  
  return {
    language,
    setLanguage,
    availableLanguages,
    isLoading
  };
};

/**
 * Хук для создания функции перевода с предустановленным префиксом
 * Полезно для компонентов с множественными переводами из одной секции
 */
export const useScopedTranslation = (scope: string) => {
  const { t } = useTranslation();
  
  const scopedT = useCallback((key: string, params?: TranslationParams) => {
    return t(`${scope}.${key}` as any, params);
  }, [t, scope]);
  
  return scopedT;
};

/**
 * Хук для получения переводов с автоматическим обновлением
 * Возвращает объект с переводами для удобного деструктурирования
 */
export const useTranslations = <T extends Record<string, string>>(
  keys: T
): Record<keyof T, string> => {
  const { t } = useTranslation();
  
  const translations = {} as Record<keyof T, string>;
  
  for (const [alias, key] of Object.entries(keys)) {
    translations[alias as keyof T] = t(key as any);
  }
  
  return translations;
};

/**
 * Хук для форматированного перевода
 * Возвращает функцию, которая автоматически применяет параметры
 */
export const useFormattedTranslation = (key: string, params: TranslationParams) => {
  const { t } = useTranslation();
  
  return useCallback(() => {
    return t(key as any, params);
  }, [t, key, params]);
};
```

---

### Этап 3: Компоненты (2-3 часа)

#### 3.1 Компонент переключения языка (`src/localization/components/LanguageSwitcher.tsx`)

**Задачи:**
- Создать UI для переключения языка
- Поддержать разные варианты отображения (dropdown, кнопки)
- Интегрировать с системой локализации

**Детали реализации:**
```typescript
import React from 'react';
import { useLanguage, useTranslation } from '../hooks';
import { LANGUAGE_METADATA } from '../constants';
import { SupportedLanguage } from '../types';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'buttons';
  className?: string;
  showFlags?: boolean;
  showNames?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  className = '',
  showFlags = true,
  showNames = true
}) => {
  const { language, setLanguage, availableLanguages, isLoading } = useLanguage();
  const { t } = useTranslation();

  const handleLanguageChange = async (newLanguage: SupportedLanguage) => {
    if (newLanguage !== language && !isLoading) {
      await setLanguage(newLanguage);
    }
  };

  if (variant === 'dropdown') {
    return (
      <select
        value={language}
        onChange={(e) => handleLanguageChange(e.target.value as SupportedLanguage)}
        disabled={isLoading}
        className={`language-switcher-dropdown ${className}`}
        aria-label={t('menu.settings.language')}
      >
        {availableLanguages.map((lang) => {
          const metadata = LANGUAGE_METADATA[lang];
          return (
            <option key={lang} value={lang}>
              {showFlags && metadata.flag} {showNames && metadata.name}
            </option>
          );
        })}
      </select>
    );
  }

  return (
    <div className={`language-switcher-buttons ${className}`}>
      {availableLanguages.map((lang) => {
        const metadata = LANGUAGE_METADATA[lang];
        const isActive = lang === language;
        
        return (
          <button
            key={lang}
            onClick={() => handleLanguageChange(lang)}
            disabled={isLoading || isActive}
            className={`language-button ${isActive ? 'active' : ''}`}
            aria-label={`${t('menu.settings.language')}: ${metadata.name}`}
          >
            {showFlags && metadata.flag}
            {showNames && <span className="language-name">{metadata.name}</span>}
          </button>
        );
      })}
    </div>
  );
};
```

#### 3.2 Компонент Text (`src/localization/components/Text.tsx`)

**Задачи:**
- Создать компонент для автоматического перевода
- Поддержать параметры форматирования
- Обеспечить fallback на ключ

**Детали реализации:**
```typescript
import React from 'react';
import { useTranslation } from '../hooks';
import { TranslationParams } from '../types';

interface TextProps {
  tKey: string; // Ключ перевода
  params?: TranslationParams; // Параметры для форматирования
  fallback?: string; // Fallback текст
  className?: string;
  as?: keyof JSX.IntrinsicElements; // HTML тег
  children?: React.ReactNode; // Дети компонента (если нужны)
}

export const Text: React.FC<TextProps> = ({
  tKey,
  params,
  fallback,
  className,
  as: Component = 'span',
  children,
  ...props
}) => {
  const { t, error } = useTranslation();
  
  // Получаем перевод
  let text: string;
  try {
    text = t(tKey as any, params);
  } catch (err) {
    console.warn(`Translation error for key "${tKey}":`, err);
    text = fallback || tKey;
  }
  
  // Если есть ошибка загрузки переводов, показываем fallback
  if (error && fallback) {
    text = fallback;
  }

  return (
    <Component className={className} {...props}>
      {text}
      {children}
    </Component>
  );
};

// Специализированные компоненты для удобства
export const TextSpan: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text {...props} as="span" />
);

export const TextDiv: React.FC<Omit<TextProps, 'as'>> = (props) => (
  <Text {...props} as="div" />
);

export const TextButton: React.FC<Omit<TextProps, 'as'> & { onClick?: () => void }> = (props) => (
  <Text {...props} as="button" />
);
```

#### 3.3 Компонент загрузки (`src/localization/components/LocalizationLoader.tsx`)

**Задачи:**
- Показать состояние загрузки переводов
- Обработать ошибки загрузки
- Предоставить fallback UI

**Детали реализации:**
```typescript
import React from 'react';
import { useTranslation } from '../hooks';

interface LocalizationLoaderProps {
  children: React.ReactNode;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  showErrorDetails?: boolean;
}

export const LocalizationLoader: React.FC<LocalizationLoaderProps> = ({
  children,
  loadingComponent,
  errorComponent,
  showErrorDetails = false
}) => {
  const { isLoading, error } = useTranslation();

  // Показываем загрузку
  if (isLoading) {
    return (
      <div className="localization-loading">
        {loadingComponent || <div>Loading translations...</div>}
      </div>
    );
  }

  // Показываем ошибку
  if (error) {
    return (
      <div className="localization-error">
        {errorComponent || (
          <div>
            <p>Failed to load translations</p>
            {showErrorDetails && <p>Error: {error}</p>}
          </div>
        )}
      </div>
    );
  }

  // Показываем контент
  return <>{children}</>;
};
```

---

### Этап 4: Интеграция в приложение (4-6 часов)

#### 4.1 Обновление главного файла (`src/main.tsx`)

**Задачи:**
- Обернуть приложение в LocalizationProvider
- Настроить начальную загрузку

**Детали реализации:**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Импорт провайдера локализации
import { LocalizationProvider } from './localization/context';
import { LocalizationLoader } from './localization/components/LocalizationLoader';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LocalizationProvider defaultLanguage="ru">
      <LocalizationLoader
        loadingComponent={<div className="app-loading">Загрузка...</div>}
        errorComponent={<div className="app-error">Ошибка загрузки переводов</div>}
      >
        <App />
      </LocalizationLoader>
    </LocalizationProvider>
  </React.StrictMode>
);
```

#### 4.2 Создание индексного файла (`src/localization/index.ts`)

**Задачи:**
- Создать единую точку экспорта всех компонентов локализации
- Упростить импорты в других файлах

**Детали реализации:**
```typescript
// Экспорт основных компонентов
export { LocalizationProvider, useLocalizationContext } from './context';
export { 
  useTranslation, 
  useLanguage, 
  useScopedTranslation, 
  useTranslations,
  useFormattedTranslation 
} from './hooks';

// Экспорт UI компонентов
export { LanguageSwitcher } from './components/LanguageSwitcher';
export { Text, TextSpan, TextDiv, TextButton } from './components/Text';
export { LocalizationLoader } from './components/LocalizationLoader';

// Экспорт типов
export type { 
  SupportedLanguage, 
  Translations, 
  TranslationKey, 
  TranslationParams,
  TranslationFunction 
} from './types';

// Экспорт констант
export { 
  SUPPORTED_LANGUAGES, 
  DEFAULT_LANGUAGE, 
  LANGUAGE_METADATA 
} from './constants';

// Экспорт утилит
export { 
  getTranslation, 
  formatString, 
  getBrowserLanguage,
  isValidLanguage 
} from './utils';
```

#### 4.3 Обновление существующих компонентов

**4.3.1 Пример обновления NavigationBar (`src/shared/widgets/NavigationBar.tsx`)**

```typescript
// Было:
const NavigationBar = () => {
  return (
    <nav>
      <button>Карта</button>
      <button>Профиль</button>
      <button>Магазин</button>
    </nav>
  );
};

// Стало:
import { useTranslation } from '../../localization';

const NavigationBar = () => {
  const { t } = useTranslation();
  
  return (
    <nav>
      <button>{t('menu/main/map')}</button>
      <button>{t('menu/main/profile')}</button>
      <button>{t('menu/main/shop')}</button>
    </nav>
  );
};
```

**4.3.2 Пример с компонентом Text**

```typescript
import { Text, useTranslation } from '../../localization';

const GameProfile = ({ level, currentExp, totalExp }) => {
  const { t } = useTranslation();
  
  return (
    <div className="game-profile">
      <Text tKey="game/profile/level" params={{ level }} />
      <Text 
        tKey="game/profile/experience" 
        params={{ current: currentExp, total: totalExp }} 
      />
    </div>
  );
};
```

#### 4.4 Добавление переключателя языка в настройки

**Задачи:**
- Интегрировать LanguageSwitcher в существующий UI настроек
- Обеспечить сохранение выбора

**Детали реализации:**
```typescript
// В компоненте настроек
import { LanguageSwitcher, useTranslation } from '../../localization';

const SettingsModal = () => {
  const { t } = useTranslation();
  
  return (
    <div className="settings-modal">
      <h2>{t('menu/settings/language')}</h2>
      
      <div className="setting-item">
        <label>{t('menu/settings/language')}:</label>
        <LanguageSwitcher 
          variant="dropdown"
          showFlags={true}
          showNames={true}
        />
      </div>
      
      {/* Другие настройки */}
    </div>
  );
};
```

---

### Этап 5: Тестирование и оптимизация (2-3 часа)

#### 5.1 Создание тестовых компонентов

**Задачи:**
- Создать компоненты для тестирования всех функций локализации
- Проверить корректность переводов
- Тестировать смену языка

#### 5.2 Оптимизация производительности

**Задачи:**
- Реализовать мемоизацию переводов
- Оптимизировать ре-рендеры
- Добавить lazy loading для больших файлов переводов

**Детали реализации:**
```typescript
// Мемоизация в контексте
const contextValue = useMemo<LocalizationContextType>(() => ({
  language,
  translations,
  isLoading,
  error,
  setLanguage,
  t,
  availableLanguages: SUPPORTED_LANGUAGES
}), [language, translations, isLoading, error, setLanguage, t]);

// Мемоизация функции перевода
const t = useCallback<TranslationFunction>((key, params) => {
  if (!translations) return key;
  return getTranslation(translations, key, params);
}, [translations]);
```

#### 5.3 Валидация переводов

**Задачи:**
- Создать скрипт для проверки полноты переводов
- Проверить корректность ключей
- Найти неиспользуемые переводы

---

### Этап 6: Документация и финализация (1-2 часа)

#### 6.1 Создание документации по использованию

**Задачи:**
- Документировать все хуки и компоненты
- Создать примеры использования
- Описать лучшие практики

#### 6.2 Создание скриптов для разработчиков

**Задачи:**
- Скрипт для извлечения текстов из компонентов
- Скрипт для проверки переводов
- Автоматизация обновления типов

---

## Примеры использования

### Базовое использование
```typescript
import { useTranslation } from './localization';

const MyComponent = () => {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('game/map/title')}</h1>
      <button>{t('common/buttons/save')}</button>
    </div>
  );
};
```

### Использование с параметрами
```typescript
const ProfileComponent = ({ user }) => {
  const { t } = useTranslation();
  
  return (
    <div>
      <p>{t('game/profile/level', { level: user.level })}</p>
      <p>{t('game/profile/experience', { 
        current: user.exp, 
        total: user.maxExp 
      })}</p>
    </div>
  );
};
```

### Использование компонента Text
```typescript
import { Text } from './localization';

const GameUI = ({ playerLevel }) => (
  <div>
    <Text tKey="game/map/title" as="h1" />
    <Text 
      tKey="game/profile/level" 
      params={{ level: playerLevel }}
      fallback={`Level: ${playerLevel}`}
    />
  </div>
);
```

### Переключение языка
```typescript
import { LanguageSwitcher } from './localization';

const Header = () => (
  <header>
    <h1>PXL Game</h1>
    <LanguageSwitcher variant="buttons" showFlags={true} />
  </header>
);
```

---

## Временные затраты

| Этап | Описание | Время |
|------|----------|-------|
| 1 | Базовая инфраструктура | 2-3 часа |
| 2 | React Context и хуки | 3-4 часа |
| 3 | Компоненты | 2-3 часа |
| 4 | Интеграция в приложение | 4-6 часов |
| 5 | Тестирование и оптимизация | 2-3 часа |
| 6 | Документация | 1-2 часа |
| **Итого** | | **14-21 час** |

---

## Преимущества реализации

✅ **Типобезопасность** - TypeScript проверит все ключи переводов  
✅ **Производительность** - lazy loading и мемоизация  
✅ **Простота использования** - один хук для всех случаев  
✅ **Масштабируемость** - легко добавлять новые языки  
✅ **Совместимость** - работает с существующим кодом  
✅ **Персистентность** - сохранение языка в localStorage  
✅ **Гибкость** - поддержка различных форматов и параметров  
✅ **Отказоустойчивость** - fallback на ключи при ошибках  

---

## Следующие шаги

После завершения базовой реализации можно добавить:

1. **Плюрализация** - поддержка множественных форм
2. **Интерполяция JSX** - вставка React компонентов в переводы
3. **Namespace** - группировка переводов по модулям
4. **Автоматическое извлечение** - скрипты для поиска текстов в коде
5. **Серверная локализация** - поддержка SSR
6. **Кеширование** - более продвинутые стратегии кеширования
7. **A/B тестирование** - поддержка разных вариантов переводов

---

*Этот план обеспечивает создание современной, производительной и удобной системы локализации для React приложения PXL Frontend.*
