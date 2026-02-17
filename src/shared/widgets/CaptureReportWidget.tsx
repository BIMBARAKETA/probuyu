import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import LightEffect from './LightEffect';
import skullImage from '../../assets/common/skull.webp';
import trophyImage from '../../assets/common/trophy.webp';
import { useTranslation } from '../../localization';

interface CaptureReportWidgetProps {
  type: 'win' | 'lose';
  apiX: number;
  apiY: number;
  tileWidth: number;
  tileHeight: number;
  rows: number;
  viewX: number;
  viewY: number;
  viewScale: number;
  onIconShow?: () => void; // Вызывается перед закрытием для показа иконки на карте
  onClose: () => void;
}

export default function CaptureReportWidget({ type, apiX, apiY, tileWidth, tileHeight, rows, viewX, viewY, viewScale, onIconShow, onClose }: CaptureReportWidgetProps): ReactElement {
  const { t } = useTranslation();
  const [imageScale, setImageScale] = useState(0);
  const [shrinkToTile, setShrinkToTile] = useState(false);
  const [anchoredToTile, setAnchoredToTile] = useState(false); // Переключение в систему координат клетки
  const timerRef = React.useRef<{ shrink?: number; anchor?: number; iconShow?: number; close?: number }>({});
  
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

  // Вычисляем экранные координаты клетки (используя ту же логику что в PixiHexGrid.apiCoordsToScreen)
  // Постоянно пересчитывается для отслеживания движения камеры
  const tileScreenPosition = React.useMemo(() => {
    const DIAG_DX = 79.06;
    const DIAG_DY = 12.19;
    const LINE_DX = 22.61;
    const LINE_DY = 67.0;
    const ROW_SHIFT_X = -tileWidth * 1.35;
    const ROW_SHIFT_Y = -tileHeight / 1.5;
    const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
    const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);
    
    // Мировые координаты клетки
    const worldX = ORIGIN_X + apiX * DIAG_DX + apiY * LINE_DX + apiY * ROW_SHIFT_X;
    const worldY = ORIGIN_Y + apiX * DIAG_DY + apiY * LINE_DY + apiY * ROW_SHIFT_Y;
    
    // Преобразуем в экранные координаты с учетом viewport
    const screenX = (worldX * viewScale) - viewX;
    const screenY = (worldY * viewScale) - viewY;
    
    // Компенсируем смещение иконки на клетке (UI_ICON_OFFSET_Y_FACTOR = 0.12)
    const UI_ICON_OFFSET_Y_FACTOR = 0.12;
    const offsetY = -(tileHeight * UI_ICON_OFFSET_Y_FACTOR) * viewScale;
    
    return { x: screenX, y: screenY + offsetY };
  }, [apiX, apiY, tileWidth, tileHeight, rows, viewX, viewY, viewScale]);

  // Функция для скипа к финальной фазе анимации
  const skipToShrink = React.useCallback(() => {
    // Отменяем существующие таймеры
    if (timerRef.current.shrink) clearTimeout(timerRef.current.shrink);
    if (timerRef.current.anchor) clearTimeout(timerRef.current.anchor);
    if (timerRef.current.iconShow) clearTimeout(timerRef.current.iconShow);
    if (timerRef.current.close) clearTimeout(timerRef.current.close);
    
    // Немедленно показываем иконку на карте
    if (onIconShow) {
      onIconShow();
    }
    
    // Сразу переходим к фазе уменьшения и якоря
    setShrinkToTile(true);
    setAnchoredToTile(true);
    
  // Закрываем через 0.5s (длительность анимации уменьшения)
  timerRef.current.close = setTimeout(() => {
    onClose();
  }, 500) as any as number;
  }, [onClose, onIconShow]);

  useEffect(() => {
    // Фаза 1: Увеличение (без задержки + 0.5s анимация)
    setImageScale(1);

  // Фаза 2: Уменьшение и перемещение к клетке (начинается через 0.5s + 0.5s показа = 1s)
  timerRef.current.shrink = setTimeout(() => {
    setShrinkToTile(true);
  }, 1000) as any as number;

  // Фаза 3: "Переселение" к клетке (через 1.5s = конец анимации движения)
  timerRef.current.anchor = setTimeout(() => {
    setAnchoredToTile(true);
  }, 1500) as any as number;

  // Показ иконки на карте через 1.4s (за 100ms до закрытия)
  timerRef.current.iconShow = setTimeout(() => {
    if (onIconShow) {
      onIconShow();
    }
  }, 1400) as any as number;

  // Автозакрытие через 1.5s (1s + 0.5s анимация уменьшения)
  timerRef.current.close = setTimeout(() => {
    onClose();
  }, 1500) as any as number;

    return () => {
      if (timerRef.current.shrink) clearTimeout(timerRef.current.shrink);
      if (timerRef.current.anchor) clearTimeout(timerRef.current.anchor);
      if (timerRef.current.iconShow) clearTimeout(timerRef.current.iconShow);
      if (timerRef.current.close) clearTimeout(timerRef.current.close);
    };
  }, [onClose, onIconShow]);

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
          zIndex: 25,
          pointerEvents: shrinkToTile ? 'none' : 'auto',
          overflow: 'visible',
        }}
        onClick={!shrinkToTile ? skipToShrink : undefined}
      >
        {/* Контейнер для эффекта и картинки */}
        <div
          style={{
            position: 'fixed',
            // До якоря: центр экрана. После якоря: привязан к клетке
            top: anchoredToTile ? `${tileScreenPosition.y}px` : '50%',
            left: anchoredToTile ? `${tileScreenPosition.x}px` : '50%',
            width: shrinkToTile ? 48 * viewScale : 560,
            height: shrinkToTile ? 48 * viewScale : 560,
            pointerEvents: shrinkToTile ? 'none' : 'auto',
            // Transform: до якоря - сдвиг вверх, после якоря - центрирование
            transform: anchoredToTile 
              ? 'translate(-50%, -50%)' 
              : shrinkToTile
                ? `translate(-50%, -50%) translate(${tileScreenPosition.x - window.innerWidth / 2}px, ${tileScreenPosition.y - window.innerHeight / 2 + 28}px)`
                : 'translate(-50%, calc(-50% - 28px))',
            // До якоря: анимируем всё. После якоря: не анимируем позицию (мгновенно следуем за картой)
            transition: anchoredToTile 
              ? 'width 0.5s ease-in-out, height 0.5s ease-in-out, transform 0.5s ease-in-out' 
              : 'all 0.5s ease-in-out',
            overflow: 'visible',
          }}
        >
          {!shrinkToTile && (
            <LightEffect
              size={560}
              top={0}
              left={0}
              animate={true}
            />
          )}
          
          {/* Картинка поверх эффекта */}
          <img
            src={config.image}
            alt={config.imageAlt}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${imageScale})`,
              width: shrinkToTile ? 48 * viewScale : 140,
              height: shrinkToTile ? 48 * viewScale : 140,
              zIndex: 201,
              pointerEvents: 'none',
              transition: 'all 0.5s ease-in-out',
              opacity: shrinkToTile ? 1 : imageScale,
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
              transition: 'all 0.5s ease-out',
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontSize: 32,
              fontWeight: 400,
              WebkitTextStroke: '2px #000000',
              color: '#FFFFFF',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              opacity: shrinkToTile ? 0 : 1,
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
              transition: 'all 0.5s ease-out',
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontSize: 18,
              fontWeight: 400,
              WebkitTextStroke: '1.5px #000000',
              color: '#FFFFFF',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              opacity: shrinkToTile ? 0 : 1,
            }}
          >
            {config.text2}
          </div>
        </div>
      </div>
    </>
  );
}
