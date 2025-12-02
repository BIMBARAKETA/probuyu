import { useLanguage } from '../hooks';
import type { SupportedLanguage } from '../types';

interface LanguageSwitcherOptions {
  onLanguageChange?: (language: SupportedLanguage) => void;
}

/**
 * Хук для работы с переключателем языка
 * Возвращает данные для Selector компонента
 */
export const useLanguageSwitcher = (options: LanguageSwitcherOptions = {}) => {
  const { language, setLanguage, isLoading } = useLanguage();
  const { onLanguageChange } = options;

  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    if (newLanguage !== language && !isLoading) {
      setLanguage(newLanguage);
      onLanguageChange?.(newLanguage);
    }
  };

  // Фиксированные опции для избежания проблем с переводами
  const languageOptions = [
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Русский' }
  ];

  const getCurrentLanguageDisplayName = () => {
    const option = languageOptions.find(opt => opt.key === language);
    return option?.label || 'English';
  };

  const getLanguageOptions = () => {
    return languageOptions.map(opt => opt.label);
  };

  return {
    currentLanguage: getCurrentLanguageDisplayName(),
    options: getLanguageOptions(),
    onChange: (selectedOption: string) => {
      // Определяем язык по выбранной опции
      const selectedLanguage = languageOptions.find(opt => opt.label === selectedOption);
      if (selectedLanguage) {
        handleLanguageChange(selectedLanguage.key as SupportedLanguage);
      }
    },
    disabled: isLoading
  };
};
