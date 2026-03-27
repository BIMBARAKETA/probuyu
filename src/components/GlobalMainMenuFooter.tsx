import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useNavigation, type ScreenKey } from '../contexts/NavigationContext';
import MainMenuFooter, { type NavItemKey } from '../screen/main_menu/faction/widgets/MainMenuFooter';
import { colors } from '../core/app_colors';

export default function GlobalMainMenuFooter(): ReactElement | null {
	const {
		currentScreen,
		setCurrentScreen,
		activeItem,
		setActiveItem,
		setFlashNotification,
		requestMapOpen,
		clearMapOpenRequest,
		hasNonMainModalOpen,
		isBottomBarHidden,
	} = useNavigation();

	const handleNavigate = (item: NavItemKey) => {
		// intent: пользователь кликнул вкладку карты
		if (item === 'MAP') {
			requestMapOpen();
		}
		// Если пользователь не во фракции — не даём открыть карту, а ведём на вкладку фракций + уведомление
		if (item === 'MAP') {
			const factionId = (() => {
				try {
					return localStorage.getItem('fraction_id');
				} catch {
					return null;
				}
			})();
			if (!factionId) {
				setFlashNotification({ text: 'Сначала вступите во фракцию', palette: 'red' });
				clearMapOpenRequest();
				setActiveItem('FACTION');
				setCurrentScreen('FACTION');
				return;
			}
		}

		setActiveItem(item);

		// Кнопка MAP всегда возвращает на карту
		if (item === 'MAP') {
			setCurrentScreen('MAP');
			return;
		}

	// Остальные кнопки открывают соответствующий экран
	const screenMap: Record<NavItemKey, ScreenKey> = {
		MAP: 'MAP',
		// COALITIONS: 'COALITIONS_LIST',
		REFERRAL: 'REFERRAL',  // Кнопка REFERRAL открывает экран рефералов
		FACTION: 'FACTION',
		CHEST: 'CHEST',
		SHOP: 'SHOP',
	};

	const nextScreen = screenMap[item];

	// Если уже на этом экране – ничего не делаем
	if (currentScreen === nextScreen) {
		return;
	}

	setCurrentScreen(nextScreen);
};

// Футер теперь всегда виден, кроме случаев, когда его нужно скрыть явно (например, OpenChest)
if (isBottomBarHidden) {
	return null;
}

// Экраны, которые "принадлежат" футеру (открываются по его кнопкам)
// const footerScreens: ScreenKey[] = ['MAP', 'COALITIONS_LIST', 'FACTION', 'CHEST', 'SHOP'];
const footerScreens: ScreenKey[] = ['MAP', 'REFERRAL', 'FACTION', 'CHEST', 'SHOP'];
	const isFooterScreen = footerScreens.includes(currentScreen);

	// Если открыт экран, не принадлежащий футеру, или "нестандартная" модалка,
	// деактивируем все кнопки (но оставляем их кликабельными)
	const effectiveActiveItem = (!isFooterScreen || hasNonMainModalOpen) ? null : activeItem;

	if (typeof document !== 'undefined') {
		const appRoot = document.getElementById('root');
		const portalHost = appRoot ?? document.body;
		/* absolute внутри #root: нижний край привязан к стабильной высоте приложения (--vh), а не к visual viewport при клавиатуре */
		const overlayPosition = appRoot ? 'absolute' : 'fixed';
		return createPortal(
			<div
				style={{
					position: overlayPosition,
					inset: 0,
					pointerEvents: 'none',
					zIndex: 102,
				}}
			>
				<div
					style={{
						position: 'absolute',
						bottom: 0,
						left: 0,
						right: 0,
						height: 34,
						background: colors.blue_panel,
						zIndex: 101,
						pointerEvents: 'auto',
					}}
				/>
				<MainMenuFooter
					activeItem={effectiveActiveItem}
					onNavigate={handleNavigate}
					disableFixedPosition={false}
					embedInLayoutOverlay
				/>
			</div>,
			portalHost
		);
	}

	return null;
}