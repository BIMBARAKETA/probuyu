// Экспорт основных компонентов
export { LocalizationProvider, useLocalizationContext } from './context';
export { useTranslation, useLanguage } from './hooks';
export { useLanguageSwitcher } from './components/LanguageSwitcher';

// Экспорт типов
export type { 
  SupportedLanguage, 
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
  getBrowserLanguage,
  isValidLanguage 
} from './utils';
