import React, { createContext, useContext, useState, type ReactNode } from 'react';

// export type NavItemKey = 'FACTION' | 'COALITIONS' | 'MAP' | 'CHEST' | 'SHOP';
export type NavItemKey = 'FACTION' | 'REFERRAL' | 'MAP' | 'CHEST' | 'SHOP';

export type FlashNotification = { text: string; palette: 'green' | 'red' };

// Полный список экранов приложения (без модалок)
export type ScreenKey =
	| 'MAP'
	| 'EVENT' // экран задач (TasksScreen)
	| 'EVENTS' // экран с правилами сезона / EventsModal
	| 'CHEST'
	| 'SHOP'
	| 'FACTION'
	| 'CHAT' // экран чата
	| 'COALITIONS_LIST' // экран списка коалиций
	| 'SEASONAL_PRIZE'
	| 'TALENT'
	| 'ECONOMY' // экран экономики
	| 'REFERRAL' // экран рефералок
	| 'SETTINGS' // экран настроек
	| 'HELP' // экран помощи
	| 'COMING_SOON'; // экран "скоро будет"

interface NavigationContextType {
	// Текущий экран (единственный активный экран в каждый момент)
	currentScreen: ScreenKey;
	setCurrentScreen: (screen: ScreenKey) => void;

	// Текущая активная кнопка в нижнем меню
	activeItem: NavItemKey;
	setActiveItem: (item: NavItemKey) => void;

	// Одноразовое уведомление, которое переживает смену экранов (например, редирект MAP -> FACTION)
	flashNotification: FlashNotification | null;
	setFlashNotification: (notification: FlashNotification | null) => void;

	// Старый флаг "меню открыто" – теперь производный от currentScreen !== 'MAP'
	showMainMenu: boolean;
	setShowMainMenu: (show: boolean) => void;

	// Есть ли открытая модалка, не соответствующая футеру
	hasNonMainModalOpen: boolean;
	setHasNonMainModalOpen: (has: boolean) => void;

	// Нужно ли скрыть футер (например, во время анимации открытия сундука)
	isBottomBarHidden: boolean;
	setIsBottomBarHidden: (hidden: boolean) => void;

	/**
	 * Пользовательский intent "открыть карту" (клик по вкладке MAP).
	 * Нужен, чтобы показывать уведомление "Сначала вступите во фракцию" только по клику на карту,
	 * а не при авто-редиректах (например, при старте приложения со stale fraction_id).
	 */
	requestMapOpen: () => void;
	clearMapOpenRequest: () => void;
	consumeMapOpenRequest: () => boolean;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const useNavigation = () => {
	const context = useContext(NavigationContext);
	if (!context) {
		throw new Error('useNavigation must be used within a NavigationProvider');
	}
	return context;
};

interface NavigationProviderProps {
	children: ReactNode;
}

export const NavigationProvider: React.FC<NavigationProviderProps> = ({ children }) => {
	const initialFactionId = (() => {
		try {
			if (typeof window === 'undefined') return null;
			return localStorage.getItem('fraction_id');
		} catch {
			return null;
		}
	})();
	const [currentScreen, setCurrentScreenState] = useState<ScreenKey>(initialFactionId ? 'MAP' : 'FACTION');
	const [activeItem, setActiveItemState] = useState<NavItemKey>(initialFactionId ? 'MAP' : 'FACTION');
	const [flashNotification, setFlashNotification] = useState<FlashNotification | null>(null);
	const [hasNonMainModalOpen, setHasNonMainModalOpen] = useState(false);
	const [isBottomBarHidden, setIsBottomBarHidden] = useState(false);
	const [mapOpenRequested, setMapOpenRequested] = useState(false);

	// showMainMenu теперь вычисляется из currentScreen
	const showMainMenu = currentScreen !== 'MAP';

	const setCurrentScreen = (screen: ScreenKey) => {
		// Глобальная защита: нельзя открыть карту, если пользователь не во фракции
		if (screen === 'MAP') {
			let factionId: string | null = null;
			try {
				if (typeof window !== 'undefined') {
					factionId = localStorage.getItem('fraction_id');
				}
			} catch {
				factionId = null;
			}
			if (!factionId) {
				// Уведомление показываем только если это было явное действие пользователя (клик по MAP)
				if (mapOpenRequested) {
					setFlashNotification({ text: 'Сначала вступите во фракцию', palette: 'red' });
				}
				setMapOpenRequested(false);
				setActiveItemState('FACTION');
				setCurrentScreenState('FACTION');
				return;
			}
		}

		setCurrentScreenState((prev) => {
			if (prev !== screen) {
				// console.log(`💛 закрыт экран ${prev}`);
				// console.log(`💛 открыт экран ${screen}`);
			}
			return screen;
		});
	};

	const setActiveItem = (item: NavItemKey) => {
		setActiveItemState(item);
	};

	const setShowMainMenu = (show: boolean) => {
		// Для обратной совместимости: управляем currentScreen через showMainMenu
		if (show) {
		// Переходим на экран, соответствующий активной кнопке футера
		if (activeItem === 'MAP') {
			setCurrentScreen('MAP');
		} else if (activeItem === 'REFERRAL') {
			setCurrentScreen('REFERRAL');
		// } else if (activeItem === 'COALITIONS') {
		// 	setCurrentScreen('COALITIONS_LIST');
		} else if (activeItem === 'CHEST') {
			setCurrentScreen('CHEST');
		} else if (activeItem === 'SHOP') {
			setCurrentScreen('SHOP');
		} else if (activeItem === 'FACTION') {
			setCurrentScreen('FACTION');
		}
		} else {
			// showMainMenu = false означает возврат на карту
			setCurrentScreen('MAP');
		}
	};

	return (
		<NavigationContext.Provider value={{
			currentScreen,
			setCurrentScreen,
			activeItem,
			setActiveItem,
			flashNotification,
			setFlashNotification,
			showMainMenu,
			setShowMainMenu,
			hasNonMainModalOpen,
			setHasNonMainModalOpen,
			isBottomBarHidden,
			setIsBottomBarHidden,
			requestMapOpen: () => setMapOpenRequested(true),
			clearMapOpenRequest: () => setMapOpenRequested(false),
			consumeMapOpenRequest: () => {
				if (!mapOpenRequested) return false;
				setMapOpenRequested(false);
				return true;
			},
		}}>
			{children}
		</NavigationContext.Provider>
	);
};
