import { useLocalizationContext } from './context';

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

