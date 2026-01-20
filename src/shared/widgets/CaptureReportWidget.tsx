import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import LightEffect from './LightEffect';
import skullImage from '../../assets/common/skull.png';
import trophyImage from '../../assets/common/trophy.png';
import { useTranslation } from '../../localization';

interface CaptureReportWidgetProps {
  type: 'win' | 'lose';
  onClose: () => void;
}

export default function CaptureReportWidget({ type, onClose }: CaptureReportWidgetProps): ReactElement {
  const { t } = useTranslation();
  const [imageScale, setImageScale] = useState(0);
  
  // Определяем конфигурацию в зависимости от типа
  const config = type === 'win' 
    ? {
        image: trophyImage,
        imageAlt: 'trophy',
        text1: t('capture_report/you_win'),
        text2: t('capture_report/cell_captured'),
      }
    : {
        image: skullImage,
        imageAlt: 'skull',
        text1: t('capture_report/you_lose'),
        text2: t('capture_report/attack_failed'),
      };

  useEffect(() => {
    // Небольшая задержка перед началом анимации
    const timer = setTimeout(() => {
      setImageScale(1);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Overlay без затемнения */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 200,
          pointerEvents: 'none',
        }}
      >
        {/* Контейнер для эффекта и картинки */}
        <div
          style={{
            position: 'absolute',
            top: 'calc(50% - 28px)',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 560,
            height: 560,
            pointerEvents: 'auto',
          }}
          onClick={onClose}
        >
          <LightEffect
            size={560}
            top={0}
            left={0}
            animate={true}
          />
          
          {/* Картинка поверх эффекта */}
          <img
            src={config.image}
            alt={config.imageAlt}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${imageScale})`,
              width: 140,
              height: 140,
              zIndex: 201,
              pointerEvents: 'none',
              transition: 'transform 0.8s ease-out',
            }}
          />
          
          {/* Первый текст под картинкой */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, calc(-50% + 102px)) scale(${imageScale})`,
              zIndex: 201,
              pointerEvents: 'none',
              transition: 'transform 0.8s ease-out',
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontSize: 32,
              fontWeight: 400,
              WebkitTextStroke: '2px #000000',
              color: '#FFFFFF',
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {config.text1}
          </div>
          
          {/* Второй текст под первым текстом */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, calc(-50% + 140px)) scale(${imageScale})`,
              zIndex: 201,
              pointerEvents: 'none',
              transition: 'transform 0.8s ease-out',
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontSize: 18,
              fontWeight: 400,
              WebkitTextStroke: '1.5px #000000',
              color: '#FFFFFF',
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {config.text2}
          </div>
        </div>
      </div>
    </>
  );
}
