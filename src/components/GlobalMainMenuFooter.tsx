import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useNavigation } from '../contexts/NavigationContext';
import MainMenuFooter, { type NavItemKey } from '../screen/main_menu/faction/widgets/MainMenuFooter';

export default function GlobalMainMenuFooter(): ReactElement | null {
	const { activeItem, showMainMenu, setActiveItem, setShowMainMenu } = useNavigation();

	const handleNavigate = (item: NavItemKey) => {
		setActiveItem(item);
		console.log(`Global navigation to: ${item}`);
		
		// ЕДИНСТВЕННОЕ МЕСТО где закрываем меню - кнопка MAP
		if (item === 'MAP') {
			setShowMainMenu(false);
		}
	};

	if (!showMainMenu) {
		return null;
	}

	if (typeof document !== 'undefined') {
		return createPortal(
			<MainMenuFooter 
				activeItem={activeItem}
				onNavigate={handleNavigate}
				disableFixedPosition={false}
			/>,
			document.body
		);
	}

	return null;
}