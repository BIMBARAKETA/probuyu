import type { ReactElement } from 'react';
import { useState } from 'react';
import FactionScreen from './faction/faction_screen';
import MainMenuFooter, { type NavItemKey } from './faction/widgets/MainMenuFooter';

interface MainMenuScreenProps {
	onClose: () => void;
}

export default function MainMenuScreen({ onClose }: MainMenuScreenProps): ReactElement {
	const [activeScreen, setActiveScreen] = useState<NavItemKey>('FACTION');

	const handleNavigation = (screen: NavItemKey) => {
		if (screen === 'MAP') {
			onClose(); // Close main menu when navigating to map
		} else {
			setActiveScreen(screen);
			// Here you can add logic to render different screen components
			// based on the activeScreen state. For now, it only changes the footer.
			console.log(`Navigating to ${screen}`);
		}
	};

	return (
		<>
			{/* 
				This component will eventually handle routing between different main menu screens.
				For now, it just displays the FactionScreen.
			*/}
			<FactionScreen />
			
			{/* The footer is shared across all main menu screens */}
			<MainMenuFooter activeItem={activeScreen} onNavigate={handleNavigation} />
		</>
	);
}
