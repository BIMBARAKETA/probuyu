import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { 
  SupportedLanguage, 
  TranslationFunction
} from './types';
import { 
  DEFAULT_LANGUAGE, 
  SUPPORTED_LANGUAGES 
} from './constants';
import { 
  saveLanguageToStorage, 
  loadLanguageFromStorage,
  isValidLanguage
} from './utils';
import { Localizator } from './localizator';
import { csvContent } from './data/texts';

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
    // Приоритет: сохраненный язык -> переданный по умолчанию -> дефолтный (английский)
    return loadLanguageFromStorage() || 
           defaultLanguage || 
           DEFAULT_LANGUAGE;
  });
  
  const [localizator, setLocalizator] = useState<Localizator | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Функция загрузки переводов из встроенного CSV
  const loadTranslations = (): Localizator => {
    try {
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
    
    // Обновляем CSS класс на html элементе для CSS переменных
    document.documentElement.className = document.documentElement.className
      .replace(/lang-\w+/g, '') // Удаляем старые языковые классы
      .trim();
    document.documentElement.classList.add(`lang-${newLanguage}`);
    
    // Принудительно обновляем стили
    document.documentElement.style.display = 'none';
    document.documentElement.offsetHeight; // Trigger reflow
    document.documentElement.style.display = '';
    
    // Отладка для проверки CSS переменных
    setTimeout(() => {
      console.log(`Language changed to: ${newLanguage}`);
      console.log(`HTML classes: ${document.documentElement.className}`);
      console.log(`CSS variable --font-size-title:`, getComputedStyle(document.documentElement).getPropertyValue('--font-size-title'));
      console.log(`CSS variable --font-size-medium:`, getComputedStyle(document.documentElement).getPropertyValue('--font-size-medium'));
    }, 50);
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
    try {
      const localizatorInstance = loadTranslations();
      setLocalizator(localizatorInstance);
      
      // Устанавливаем начальный CSS класс языка
      document.documentElement.className = document.documentElement.className
        .replace(/lang-\w+/g, '') // Удаляем старые языковые классы
        .trim();
      document.documentElement.classList.add(`lang-${language}`);
      
      // Отладка для проверки CSS переменных
      console.log(`Initial language: ${language}`);
      console.log(`Initial HTML classes: ${document.documentElement.className}`);
      setTimeout(() => {
        console.log(`Initial CSS variable --font-size-title:`, getComputedStyle(document.documentElement).getPropertyValue('--font-size-title'));
        console.log(`Initial CSS variable --font-size-medium:`, getComputedStyle(document.documentElement).getPropertyValue('--font-size-medium'));
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load translations');
      console.error('Failed to load initial translations:', err);
    } finally {
      setIsLoading(false);
    }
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
