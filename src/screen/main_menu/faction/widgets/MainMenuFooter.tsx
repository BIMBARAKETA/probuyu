import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';
import { colors } from '../../../../core/app_colors';
import factionIcon from '../../../../assets/main_menu/faction_icon.svg';
import mapIcon from '../../../../assets/main_menu/map_icon.svg';
import shopIcon from '../../../../assets/main_menu/shop_icon.svg';
import chestIcon from '../../../../assets/main_menu/chest_icon.svg';
import eventIcon from '../../../../assets/main_menu/event_icon.svg';
import triangleIcon from '../../../../assets/main_menu/triangle.svg';

const navItems = [
	{ key: 'FACTION', label: 'FACTION', icon: factionIcon },
	{ key: 'EVENT', label: 'EVENT', icon: eventIcon },
	{ key: 'MAP', label: 'MAP', icon: mapIcon },
	{ key: 'CHEST', label: 'CHEST', icon: chestIcon },
	{ key: 'SHOP', label: 'SHOP', icon: shopIcon },
] as const;

export type NavItemKey = typeof navItems[number]['key'];

interface MainMenuFooterProps {
	activeItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
	disableFixedPosition?: boolean;
}

export default function MainMenuFooter({ activeItem, onNavigate, disableFixedPosition = false }: MainMenuFooterProps): ReactElement {
    const [isAnimating, setIsAnimating] = useState(false);
    const [previousActiveItem, setPreviousActiveItem] = useState<NavItemKey | null>(null);
    const [hasInitialized, setHasInitialized] = useState(false);

    useEffect(() => {
        // Инициализация при первом рендере
        if (!hasInitialized) {
            setPreviousActiveItem(activeItem);
            setHasInitialized(true);
            return;
        }

        // Анимация при изменении activeItem
        if (previousActiveItem !== activeItem) {
            setIsAnimating(true);
            const timer = setTimeout(() => {
                setIsAnimating(false);
                setPreviousActiveItem(activeItem);
            }, 300); // Длительность анимации (соответствует CSS)
            return () => clearTimeout(timer);
        }
    }, [activeItem, previousActiveItem, hasInitialized]);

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
			position: disableFixedPosition ? 'relative' : 'fixed',
			bottom: disableFixedPosition ? 'auto' : 0,
            left: disableFixedPosition ? 'auto' : 0,
            right: disableFixedPosition ? 'auto' : 0,
            transform: 'none',
            width: '100%',
            maxWidth: 'none',
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			background: colors.blue_panel, // Main background color
			paddingBottom: '16px', // Space for home area
            zIndex: disableFixedPosition ? 'auto' : 40,
		}}>
			{/* Main Nav Bar */}
			<div style={{
				width: '100%',
				height: 60,
				display: 'flex',
				alignItems: 'flex-end',
				position: 'relative',
			}}>
				{navItems.map((item, index) => {
					const isActive = activeItem === item.key;
					const wasActive = previousActiveItem === item.key;
					const shouldAnimate = isAnimating;

					// Активная кнопка: 30%, остальные равномерно делят 70% (по 17.5% каждая)
					const itemWidth = isActive ? 30 : (70 / (navItems.length - 1));

					return (
						<div key={item.key} style={{ 
							width: `${itemWidth}%`,
							display: 'flex', 
							justifyContent: 'center', 
							position: 'relative', 
							height: '100%',
							borderTop: `1px solid ${colors.blue_divider}`,
							transition: shouldAnimate ? 'width 0.3s ease-out' : 'none',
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
							<button onClick={() => onNavigate(item.key)} style={{
								background: isActive ? colors.blue_active_highlight : 'transparent',
								border: 'none',
								cursor: 'pointer',
								width: '100%',
								height: '100%',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								opacity: 1,
								filter: isActive ? 'brightness(1.2)' : 'brightness(1)',
								position: 'relative',
								transition: shouldAnimate ? 'background 0.3s ease-out, filter 0.3s ease-out' : 'none',
							}}>
								<img src={item.icon} alt={item.label} style={{ width: 42, height: 42 }} />
								
								{/* Треугольники - всегда присутствуют, но анимируются */}
								{/* Левый треугольник - смотрит влево */}
								<img 
									src={triangleIcon} 
									alt="Left triangle" 
									style={{
										position: 'absolute',
										left: isActive ? 12 : '50%',
										bottom: '50%',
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
    );

    if (!disableFixedPosition && typeof document !== 'undefined') {
        return createPortal(content, document.body);
    }
    return content;
}
