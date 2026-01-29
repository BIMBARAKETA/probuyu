import type { ReactElement } from 'react';
import { useState } from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { colors } from '../../../core/app_colors';
import Button from '../../../shared/widgets/active_elements/Button';
import { ButtonText } from '../../../core/text_styles';
import NotifyBanner from '../../../shared/widgets/active_elements/NotifyBanner';
import { useTranslation } from '../../../localization';

interface NotifyDebugScreenProps {
  onClose: () => void;
}

export default function NotifyDebugScreen({ onClose }: NotifyDebugScreenProps): ReactElement {
  const [bannerText, setBannerText] = useState('');
  const [bannerPalette, setBannerPalette] = useState<'green' | 'red'>('green');
  const [showBanner, setShowBanner] = useState(false);
  const { t } = useTranslation();

  const handleButtonClick = (buttonNumber: number) => {
    console.log(`Notify Debug Button ${buttonNumber} clicked`);
    
    // Генерируем текст, который заполнит нужное количество строк
    // Одна строка в баннере ~ 45-50 символов (с учетом ширины 358px и отступов)
    const baseText = 'Это достаточно длинный текст для заполнения строки в баннере уведомлений. ';
    let text = '';
    
    for (let i = 0; i < buttonNumber; i++) {
      text += baseText;
    }
    
    // Убираем лишний пробел в конце
    text = text.trim();
    
    setBannerText(text);
    setBannerPalette('green');
    setShowBanner(true);
  };

  const handleAttackSuccessClick = () => {
    console.log('Attack Success notification clicked');
    // Формируем текст как сервер: "Attack successful! Total damage: {number}"
    const totalDamage = Math.floor(Math.random() * 5000) + 1000; // Случайное число 1000-6000
    setBannerText(`ATTACK SUCCESSFUL! TOTAL DAMAGE: ${totalDamage}`);
    setBannerPalette('green');
    setShowBanner(true);
  };

  return (
    <ModalContainer onClose={onClose} width={358} height={464} title="Notify Debug">
      {/* NotifyBanner */}
      <NotifyBanner 
        text={bannerText}
        palette={bannerPalette}
        isVisible={showBanner}
        onClose={() => setShowBanner(false)}
      />

      {/* Контейнер для кнопок */}
      <div style={{
        position: 'absolute',
        top: 60,
        left: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        {/* Кнопка Attack Success */}
        <Button 
          palette="green" 
          width={326} 
          height={52} 
          onClick={handleAttackSuccessClick}
        >
          <div style={{
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            transform: 'translateY(-50%) translateX(-50%)',
            zIndex: 12,
          }}>
            {/* Outline text */}
            <div style={{
              ...ButtonText(), 
              color: 'transparent', 
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%) translateY(-6px)',
              fontSize: '14px',
            } as React.CSSProperties}>
              Attack Success
            </div>
            {/* Fill text */}
            <div style={{
              ...ButtonText(), 
              color: colors.white, 
              WebkitTextStroke: '0 transparent', 
              textStroke: '0 transparent', 
              textShadow: 'none',
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%) translateY(-6px)',
              fontSize: '14px',
            } as React.CSSProperties}>
              Attack Success
            </div>
          </div>
        </Button>
        
        {[1, 2, 3, 4, 5].map((num) => (
          <Button 
            key={num}
            palette="darkblue" 
            width={326} 
            height={52} 
            onClick={() => handleButtonClick(num)}
          >
            <div style={{
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translateY(-50%) translateX(-50%)',
              zIndex: 12,
            }}>
              {/* Outline text */}
              <div style={{
                ...ButtonText(), 
                color: 'transparent', 
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%) translateY(-6px)',
              } as React.CSSProperties}>
                {num}
              </div>
              {/* Fill text */}
              <div style={{
                ...ButtonText(), 
                color: colors.white, 
                WebkitTextStroke: '0 transparent', 
                textStroke: '0 transparent', 
                textShadow: 'none',
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%) translateY(-6px)',
              } as React.CSSProperties}>
                {num}
              </div>
            </div>
          </Button>
        ))}
      </div>
    </ModalContainer>
  );
}

