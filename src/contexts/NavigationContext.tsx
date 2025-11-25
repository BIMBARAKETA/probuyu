import React, { createContext, useContext, useState, type ReactNode } from 'react';

export type NavItemKey = 'FACTION' | 'EVENT' | 'MAP' | 'CHEST' | 'SHOP';

interface NavigationContextType {
	activeItem: NavItemKey;
	setActiveItem: (item: NavItemKey) => void;
	showMainMenu: boolean;
	setShowMainMenu: (show: boolean) => void;
	hasNonMainModalOpen: boolean;
	setHasNonMainModalOpen: (has: boolean) => void;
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
	const [activeItem, setActiveItem] = useState<NavItemKey>('MAP');
	const [showMainMenu, setShowMainMenu] = useState(false);
	const [hasNonMainModalOpen, setHasNonMainModalOpen] = useState(false);

	return (
		<NavigationContext.Provider value={{
			activeItem,
			setActiveItem,
			showMainMenu,
			setShowMainMenu,
			hasNonMainModalOpen,
			setHasNonMainModalOpen,
		}}>
			{children}
		</NavigationContext.Provider>
	);
};
