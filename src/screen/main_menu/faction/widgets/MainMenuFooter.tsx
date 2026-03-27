import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useState, useEffect, useRef } from 'react';
import { colors } from '../../../../core/app_colors';
import factionIcon from '../../../../assets/main_menu/faction_icon.png';
import mapIcon from '../../../../assets/main_menu/map_icon.png';
import shopIcon from '../../../../assets/main_menu/shop_icon.png';
import chestIcon from '../../../../assets/main_menu/chest_icon.png';
import eventIcon from '../../../../assets/main_menu/event_icon.png';
import triangleIcon from '../../../../assets/main_menu/triangle.png';
import { useTranslation } from '../../../../localization';

const navItems = [
	{ key: 'FACTION', label: 'FACTION', icon: factionIcon, textKey: 'footer_menu/main_footer/faction' as const },
	{ key: 'REFERRAL', label: 'REFERRAL', icon: eventIcon, textKey: 'footer_menu/main_footer/referral' as const },
	// { key: 'COALITIONS', label: 'COALITIONS', icon: eventIcon, textKey: 'footer_menu/main_footer/coalitions' as const },
	{ key: 'MAP', label: 'MAP', icon: mapIcon, textKey: 'footer_menu/main_footer/map' as const },
	{ key: 'CHEST', label: 'CHEST', icon: chestIcon, textKey: 'footer_menu/main_footer/chests' as const },
	{ key: 'SHOP', label: 'SHOP', icon: shopIcon, textKey: 'footer_menu/main_footer/shop' as const },
] as const;

export type NavItemKey = typeof navItems[number]['key'];

interface MainMenuFooterProps {
	activeItem: NavItemKey | null; // null означает, что ни одна кнопка не активна
	onNavigate: (item: NavItemKey) => void;
	disableFixedPosition?: boolean;
	/** Рендер без portal на body: position:absolute внутри оверлея GlobalMainMenuFooter (#root), чтобы клавиатура не поднимала панель */
	embedInLayoutOverlay?: boolean;
}

// Порог (px): если палец сдвинулся больше — считаем это драгом, а не тапом.
// Предотвращает случайный переход при скролле карты на iPhone (touch заканчивается на футере).
const TAP_VS_DRAG_THRESHOLD_PX = 12;

export default function MainMenuFooter({
	activeItem,
	onNavigate,
	disableFixedPosition = false,
	embedInLayoutOverlay = false,
}: MainMenuFooterProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
    const [isAnimating, setIsAnimating] = useState(false);
    const previousActiveItemRef = useRef<NavItemKey | null>(null);
    const [hasInitialized, setHasInitialized] = useState(false);
    const pointerDownRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
    const ignoreNextClickRef = useRef(false);

    useEffect(() => {
        // Инициализация при первом рендере
        if (!hasInitialized) {
            previousActiveItemRef.current = activeItem;
            setHasInitialized(true);
            return;
        }

        // Анимация при изменении activeItem
        if (previousActiveItemRef.current !== activeItem) {
            setIsAnimating(true);
            const timer = setTimeout(() => {
                setIsAnimating(false);
                previousActiveItemRef.current = activeItem;
            }, 300); // Длительность анимации (соответствует CSS)
            return () => clearTimeout(timer);
        }
    }, [activeItem, hasInitialized]);

    // Принудительная анимация при первом показе меню
    useEffect(() => {
        if (hasInitialized && !isAnimating) {
            setIsAnimating(true);
            const timer = setTimeout(() => {
                setIsAnimating(false);
            }, 50); // Очень короткая анимация для первого показа
            return () => clearTimeout(timer);
        }
    }, [hasInitialized, isAnimating]);

    const content = (
        <div style={{
			position: disableFixedPosition
				? 'relative'
				: embedInLayoutOverlay
					? 'absolute'
					: 'fixed',
			bottom: disableFixedPosition ? 'auto' : 34,
            left: disableFixedPosition ? 'auto' : 0,
            right: disableFixedPosition ? 'auto' : 0,
            transform: 'none',
            width: '100%',
            maxWidth: 'none',
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'flex-end', // прижимаем панель к низу
			alignItems: 'center',
			background: 'transparent', // сверху прозрачная область
			paddingTop: 18, // прозрачная зона над панелью для поднятой иконки
			paddingBottom: 0,
            zIndex: disableFixedPosition ? 'auto' : 102,
			pointerEvents: 'auto',
			// iOS Safari: не обрезать transform у иконок при смене ширины колонок
			overflow: 'visible',
		}}>
		{/* Непрозрачный блок футера у нижнего края */}
		<div style={{
			width: '100%',
			background: colors.blue_panel,
			overflow: 'visible',
		}}>
				{/* Main Nav Bar */}
				<div style={{
					width: '100%',
					height: 60,
					display: 'flex',
					alignItems: 'flex-end',
					position: 'relative',
					overflow: 'visible',
				}}>
				{navItems.map((item, index) => {
					const isActive = activeItem !== null && activeItem === item.key;
					const shouldAnimate = isAnimating;

					// Если нет активной кнопки (activeItem === null), все кнопки делят 100% поровну
					// Иначе активная кнопка: 30%, остальные равномерно делят 70% (по 17.5% каждая)
					const itemWidth = activeItem === null 
						? (100 / navItems.length) 
						: (isActive ? 30 : (70 / (navItems.length - 1)));

					return (
						<div key={item.key} style={{ 
							width: `${itemWidth}%`,
							display: 'flex', 
							justifyContent: 'center', 
							position: 'relative', 
							height: '100%',
							borderTop: `1px solid ${colors.blue_divider}`,
							transition: shouldAnimate ? 'width 0.3s ease-out' : 'none',
							overflow: 'visible',
						}}>
							{/* Divider */}
							{index > 0 && (
								<div style={{
									position: 'absolute',
									left: 0,
									top: 0,
									width: 1,
									height: '100%',
									background: colors.blue_divider,
								}} />
							)}

						{/* All items rendered the same way */}
						<button
							onPointerDown={(e) => {
								pointerDownRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
							}}
							onPointerUp={(e) => {
								if (pointerDownRef.current?.pointerId === e.pointerId) {
									const dx = e.clientX - pointerDownRef.current.x;
									const dy = e.clientY - pointerDownRef.current.y;
									const dist = Math.sqrt(dx * dx + dy * dy);
									if (dist > TAP_VS_DRAG_THRESHOLD_PX) {
										ignoreNextClickRef.current = true; // Драг — не навигировать
									}
									pointerDownRef.current = null;
								}
							}}
							onClick={() => {
								if (ignoreNextClickRef.current) {
									ignoreNextClickRef.current = false;
									return;
								}
								onNavigate(item.key);
							}}
							style={{
							/* фон и filter только на отдельном слое — иначе WebKit/iOS после анимации
							   «сплющивает» детей с transform и фон оказывается поверх иконки */
							background: 'transparent',
							border: 'none',
							cursor: 'pointer',
							width: '100%',
							height: '100%',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							opacity: 1,
							position: 'relative',
							overflow: 'visible',
							WebkitAppearance: 'none',
							appearance: 'none',
							touchAction: 'manipulation',
						} as React.CSSProperties}
						>
								<div
									aria-hidden
									style={{
										position: 'absolute',
										inset: 0,
										zIndex: 0,
										pointerEvents: 'none',
										background: isActive ? colors.blue_active_highlight : 'transparent',
										filter: isActive ? 'brightness(1.2)' : 'none',
										transition: shouldAnimate ? 'background 0.3s ease-out, filter 0.3s ease-out' : 'none',
									} as React.CSSProperties}
								/>
								<img 
									src={item.icon} 
									alt={item.label} 
									style={{ 
										position: 'relative',
										zIndex: 1,
										width: 42, 
										height: 42,
										flexShrink: 0,
										transform: isActive ? 'translateY(-18px)' : 'translateY(0px)',
										transition: shouldAnimate ? 'transform 0.3s ease-out' : 'none',
									}} 
								/>
								
								{/* Текст под иконкой - появляется после поднятия иконки */}
								{isActive && (
									<>
										{/* Outline text - черный нижний слой */}
										<div style={{
											position: 'absolute',
											top: 36,
											left: '50%',
											zIndex: 2,
											transform: isActive 
												? 'translateX(-50%) scale(1)' 
												: 'translateX(-50%) scale(0)',
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: isRussian ? 10 : 12,
											color: 'transparent',
											WebkitTextStroke: `1.5px ${colors.black}`,
											textStroke: `1.5px ${colors.black}`,
											opacity: isActive ? 1 : 0,
											transition: shouldAnimate 
												? 'transform 0.3s ease-out 0.15s, opacity 0.3s ease-out 0.15s' 
												: 'none',
											pointerEvents: 'none',
											textTransform: 'uppercase',
										} as React.CSSProperties}>
											{t(item.textKey)}
										</div>
										{/* Fill text - белый верхний слой */}
										<div style={{
											position: 'absolute',
											top: 36,
											left: '50%',
											zIndex: 2,
											transform: isActive 
												? 'translateX(-50%) scale(1)' 
												: 'translateX(-50%) scale(0)',
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: isRussian ? 10 : 12,
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: 'none',
											opacity: isActive ? 1 : 0,
											transition: shouldAnimate 
												? 'transform 0.3s ease-out 0.15s, opacity 0.3s ease-out 0.15s' 
												: 'none',
											pointerEvents: 'none',
											textTransform: 'uppercase',
										} as React.CSSProperties}>
											{t(item.textKey)}
										</div>
									</>
								)}
								
								{/* Треугольники - всегда присутствуют, но анимируются */}
								{/* Левый треугольник - смотрит влево */}
								<img 
									src={triangleIcon} 
									alt="Left triangle" 
									style={{
										position: 'absolute',
										left: isActive ? 12 : '50%',
										bottom: '50%',
										zIndex: 2,
										transform: isActive 
											? 'translateY(50%) translateX(0%) scale(1)' 
											: 'translateY(50%) translateX(-50%) scale(0)',
										width: 12,
										height: 14,
										opacity: isActive ? 1 : 0,
										transition: shouldAnimate 
											? 'left 0.3s ease-out 0.05s, transform 0.3s ease-out 0.05s, opacity 0.3s ease-out 0.05s'
											: 'none',
										pointerEvents: 'none',
									}} 
								/>
								
								{/* Правый треугольник - смотрит вправо */}
								<img 
									src={triangleIcon} 
									alt="Right triangle" 
									style={{
										position: 'absolute',
										right: isActive ? 12 : '50%',
										bottom: '50%',
										zIndex: 2,
										transform: isActive 
											? 'translateY(50%) translateX(0%) scaleX(-1) scaleY(1)' 
											: 'translateY(50%) translateX(50%) scaleX(-1) scaleY(0)',
										width: 12,
										height: 14,
										opacity: isActive ? 1 : 0,
										transition: shouldAnimate 
											? 'right 0.3s ease-out 0.05s, transform 0.3s ease-out 0.05s, opacity 0.3s ease-out 0.05s'
											: 'none',
										pointerEvents: 'none',
									}} 
								/>
							</button>
						</div>
					);
				})}
			</div>
			</div>
        </div>
    );

    if (embedInLayoutOverlay) {
        return content;
    }
    if (!disableFixedPosition && typeof document !== 'undefined') {
        return createPortal(content, document.body);
    }
    return content;
}
