import type { ReactElement } from 'react';
import { useState } from 'react';
import FactionScreen from './faction/faction_screen';
import ChestModal from './chest/ChestModal';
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
			console.log(`Navigating to ${screen}`);
		}
	};

	return (
		<>
			{/* Рендерим разные экраны в зависимости от активной вкладки */}
			{activeScreen === 'FACTION' && <FactionScreen />}
			{activeScreen === 'CHEST' && (
				<ChestModal 
					onClose={() => setActiveScreen('FACTION')}
					activeMenuItem={activeScreen}
					onNavigate={handleNavigation}
				/>
			)}
			
			{/* Футер показывается только если не открыта модалка сундука */}
			{activeScreen !== 'CHEST' && (
				<MainMenuFooter activeItem={activeScreen} onNavigate={handleNavigation} />
			)}
		</>
	);
}
