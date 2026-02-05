import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useNavigation } from '../contexts/NavigationContext';
import UserProfileHeader from '../shared/widgets/UserProfileHeader';

export default function GlobalUserProfileHeader(): ReactElement | null {
	const {
		currentScreen,
		setCurrentScreen,
		isBottomBarHidden,
	} = useNavigation();

	// Скрываем header на экране MAP (там используется свой TopBar) и CHAT
	if (currentScreen === 'MAP' || currentScreen === 'CHAT' || isBottomBarHidden) {
		return null;
	}

	if (typeof document !== 'undefined') {
		// Опускаем header на 54px для всех экранов (кроме MAP, который скрыт)
		const topOffset = 54;
		
		return createPortal(
			<div style={{
				position: 'fixed',
				top: topOffset,
				left: 0,
				right: 0,
				zIndex: 61,
				overflow: 'visible',
			}}>
			<UserProfileHeader 
				currentScreen={currentScreen}
				onOpenTalent={() => setCurrentScreen('TALENT')}
				onOpenEconomy={() => setCurrentScreen('ECONOMY')}
				onOpenSettings={() => setCurrentScreen('SETTINGS')}
				onOpenHelp={() => setCurrentScreen('HELP')}
				onOpenClans={() => setCurrentScreen('CHAT')}
			/>
			</div>,
			document.body
		);
	}

	return null;
}
