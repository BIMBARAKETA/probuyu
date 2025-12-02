import { useState } from 'react';
import { useLanguage } from '../localization/hooks';
import { LANGUAGE_METADATA } from '../localization/constants';

interface LanguageSwitcherProps {
  className?: string;
}

export default function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();
  const [showTooltip, setShowTooltip] = useState(false);

  const handleClick = () => {
    // Переключаем между ru и en
    const newLanguage = language === 'ru' ? 'en' : 'ru';
    setLanguage(newLanguage);
    
    // Показываем тултип на 2 секунды
    setShowTooltip(true);
    setTimeout(() => setShowTooltip(false), 2000);
  };

  const currentLangMeta = LANGUAGE_METADATA[language];
  const nextLangMeta = LANGUAGE_METADATA[language === 'ru' ? 'en' : 'ru'];

  return (
    <div 
      className={className}
      style={{
        position: 'fixed',
        top: '95px',
        right: '20px', // Справа вместо слева
        zIndex: 1000,
      }}
    >
      <div
        onClick={handleClick}
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)', // Синий градиент для языка
          border: '2px solid rgba(74, 144, 226, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '20px',
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        }}
        title={`Current: ${currentLangMeta.name}. Click to switch to ${nextLangMeta.name}`}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
        }}
      >
        {currentLangMeta.flag}
      </div>
      
      {/* Tooltip */}
      {showTooltip && (
        <div
          style={{
            position: 'absolute',
            top: '55px',
            right: '0',
            background: 'rgba(0, 0, 0, 0.9)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            zIndex: 1001,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          }}
        >
          🌐 Switched to {LANGUAGE_METADATA[language].name}
        </div>
      )}
    </div>
  );
}

