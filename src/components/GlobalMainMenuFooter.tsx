import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useNavigation } from '../contexts/NavigationContext';
import MainMenuFooter, { type NavItemKey } from '../screen/main_menu/faction/widgets/MainMenuFooter';

export default function GlobalMainMenuFooter(): ReactElement | null {
	const { activeItem, showMainMenu, setActiveItem, setShowMainMenu, hasNonMainModalOpen } = useNavigation();

	const handleNavigate = (item: NavItemKey) => {
		// ЕДИНСТВЕННОЕ МЕСТО где закрываем меню - кнопка MAP
		if (item === 'MAP') {
			setShowMainMenu(false);
			setActiveItem(item);
		} else {
			// При клике на любую другую кнопку открываем меню (если еще не открыто)
			// Это нужно, чтобы модальные окна и блокирующий слой показывались корректно
			// Также открываем меню, если нажали на ту же кнопку, которая уже активна
			// (например, после закрытия модального окна)
			if (!showMainMenu || (showMainMenu && activeItem === item)) {
				setShowMainMenu(true);
			}
			setActiveItem(item);
		}
	};

	// Показываем футер всегда на карте (когда activeItem === 'MAP') или когда открыто меню
	const shouldShow = activeItem === 'MAP' || showMainMenu;

	if (!shouldShow) {
		return null;
	}

	// Если открыто модальное окно, которое не соответствует кнопкам футера, деактивируем все кнопки
	// Иначе показываем реальное значение activeItem
	const effectiveActiveItem = hasNonMainModalOpen ? null : activeItem;

	if (typeof document !== 'undefined') {
		return createPortal(
			<MainMenuFooter 
				activeItem={effectiveActiveItem}
				onNavigate={handleNavigate}
				disableFixedPosition={false}
			/>,
			document.body
		);
	}

	return null;
}