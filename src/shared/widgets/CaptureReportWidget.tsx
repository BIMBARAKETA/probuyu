import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import LightEffect from './LightEffect';
import skullImage from '../../assets/common/skull.webp';
import trophyImage from '../../assets/common/trophy.webp';
import { useTranslation } from '../../localization';
import { getStableLayoutHeightPx } from '../../utils/stableLayoutViewport';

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
  /** Левый верх canvas карты в координатах viewport (getBoundingClientRect), если карта не на весь экран. */
  canvasScreenOffset?: { left: number; top: number };
  onIconShow?: () => void; // Вызывается перед закрытием для показа иконки на карте
  onClose: () => void;
}

export default function CaptureReportWidget({ type, apiX, apiY, tileWidth, tileHeight, rows, viewX, viewY, viewScale, canvasScreenOffset, onIconShow, onClose }: CaptureReportWidgetProps): ReactElement {
  const { t } = useTranslation();
  const [imageScale, setImageScale] = useState(0);
  const [shrinkToTile, setShrinkToTile] = useState(false);
  const [isDisappearing, setIsDisappearing] = useState(false); // Финальное исчезновение
  const timerRef = React.useRef<{ shrink?: number; disappear?: number; iconShow?: number; close?: number }>({});
  
  // Храним актуальные колбеки в ref
  const onIconShowRef = React.useRef(onIconShow);
  const onCloseRef = React.useRef(onClose);
  
  React.useEffect(() => {
    onIconShowRef.current = onIconShow;
    onCloseRef.current = onClose;
  }, [onIconShow, onClose]);
  
  // Логируем изменения состояний
  React.useEffect(() => {
    console.log(`🎬 [CaptureReport State] shrinkToTile: ${shrinkToTile}, isDisappearing: ${isDisappearing}`);
  }, [shrinkToTile, isDisappearing]);
  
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
    
    const ox = canvasScreenOffset?.left ?? 0;
    const oy = canvasScreenOffset?.top ?? 0;
    return { x: screenX + ox, y: screenY + offsetY + oy };
  }, [apiX, apiY, tileWidth, tileHeight, rows, viewX, viewY, viewScale, canvasScreenOffset?.left, canvasScreenOffset?.top]);

  // Функция для скипа к финальной фазе анимации
  const skipToShrink = React.useCallback(() => {
    // Отменяем существующие таймеры
    if (timerRef.current.shrink) clearTimeout(timerRef.current.shrink);
    if (timerRef.current.disappear) clearTimeout(timerRef.current.disappear);
    if (timerRef.current.iconShow) clearTimeout(timerRef.current.iconShow);
    if (timerRef.current.close) clearTimeout(timerRef.current.close);
    
    // Немедленно показываем иконку на карте
    if (onIconShowRef.current) {
      onIconShowRef.current();
    }
    
    // Сразу переходим к фазе исчезновения
    setShrinkToTile(true);
    setIsDisappearing(true);
    
  // Закрываем через 0.25s (длительность анимации уменьшения)
  timerRef.current.close = setTimeout(() => {
    onCloseRef.current();
  }, 250) as any as number;
  }, []);

  useEffect(() => {
    // Фаза 1: Увеличение (без задержки + 0.5s анимация)
    setImageScale(1);
    console.log('🎬 [CaptureReport] Phase 1: START - showing at center');

  // Фаза 2: Уменьшение и перемещение к клетке (начинается через 1s, длится 250ms)
  // Scale: 1 → 0.5
  timerRef.current.shrink = setTimeout(() => {
    console.log('🎬 [CaptureReport] Phase 2: SHRINK - flying to tile (scale 1→0.5)');
    setShrinkToTile(true);
  }, 1000) as any as number;

  // Фаза 3: Финальное исчезновение после прилета (начинается через 1250ms, длится 250ms)
  // Scale: 0.5 → 0
  timerRef.current.disappear = setTimeout(() => {
    console.log('🎬 [CaptureReport] Phase 3: DISAPPEAR - arrived, fading out (scale 0.5→0)');
    setIsDisappearing(true);
  }, 1250) as any as number;

  // Показ иконки на карте ПОСЛЕ закрытия виджета (через 1500ms)
  timerRef.current.iconShow = setTimeout(() => {
    console.log('🎬 [CaptureReport] Showing icon on map (after widget closed)');
    if (onIconShowRef.current) {
      onIconShowRef.current();
    }
  }, 1500) as any as number; // Показываем иконку одновременно с закрытием

  // Автозакрытие через 1.5s (1s показ + 0.25s полет + 0.25s исчезновение)
  timerRef.current.close = setTimeout(() => {
    console.log('🎬 [CaptureReport] CLOSE - removing widget');
    onCloseRef.current();
  }, 1500) as any as number;

    return () => {
      if (timerRef.current.shrink) clearTimeout(timerRef.current.shrink);
      if (timerRef.current.disappear) clearTimeout(timerRef.current.disappear);
      if (timerRef.current.iconShow) clearTimeout(timerRef.current.iconShow);
      if (timerRef.current.close) clearTimeout(timerRef.current.close);
    };
  }, []); // ВАЖНО: пустой массив зависимостей!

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
          height: 'calc(var(--vh, 1vh) * 100)',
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
            // Всегда двигаемся к клетке
            top: '50%',
            left: '50%',
            width: shrinkToTile ? 48 * viewScale : 560,
            height: shrinkToTile ? 48 * viewScale : 560,
            pointerEvents: shrinkToTile ? 'none' : 'auto',
            // Transform: плавное движение к клетке БЕЗ scale (scale только для содержимого!)
            transform: shrinkToTile
              ? `translate(-50%, -50%) translate(${tileScreenPosition.x - window.innerWidth / 2}px, ${tileScreenPosition.y - getStableLayoutHeightPx() / 2 + 28}px)`
              : 'translate(-50%, calc(-50% - 28px))',
            // Плавная анимация всех изменений (250ms для фазы 2)
            transition: 'all 0.25s ease-in-out',
            overflow: 'visible',
            opacity: 1, // Контейнер всегда видим, содержимое исчезает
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
              // Scale: начальное 1 → полет 0.5 → исчезновение 0
              transform: `translate(-50%, -50%) scale(${
                isDisappearing ? 0 : (shrinkToTile ? 0.5 : imageScale)
              })`,
              // Size: начальный 140px → полет 70px → исчезновение 0
              width: isDisappearing ? 0 : (shrinkToTile ? 35 * viewScale : 140),
              height: isDisappearing ? 0 : (shrinkToTile ? 35 * viewScale : 140),
              zIndex: 201,
              pointerEvents: 'none',
              transition: 'all 0.25s ease-in-out',
              // Opacity: начальная появление → полет 1 → исчезновение 0
              opacity: isDisappearing ? 0 : (shrinkToTile ? 1 : imageScale),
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
