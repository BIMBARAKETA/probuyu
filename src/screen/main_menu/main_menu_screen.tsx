import type { ReactElement } from 'react';
import { useState } from 'react';
import FactionScreen from './faction/faction_screen';
import ChestModal from './chest/ChestModal';
import ChestOpening from './chest/submodals/ChestOpening';
import MainMenuFooter, { type NavItemKey } from './faction/widgets/MainMenuFooter';

interface MainMenuScreenProps {
	onClose: () => void;
}

export default function MainMenuScreen({ onClose }: MainMenuScreenProps): ReactElement {
	const [activeScreen, setActiveScreen] = useState<NavItemKey>('FACTION');
	const [showChestOpening, setShowChestOpening] = useState(false);
	const [chestOpeningKey, setChestOpeningKey] = useState(0); // Ключ для пересоздания компонента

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
					onShowChestOpening={() => {
						setShowChestOpening(true);
						setChestOpeningKey(prev => prev + 1); // Увеличиваем ключ для пересоздания компонента
					}}
				/>
			)}
			
			{/* Модалка открытия сундука */}
			{showChestOpening && (
				<ChestOpening 
					key={chestOpeningKey}
					onClose={() => setShowChestOpening(false)} 
				/>
			)}
			
			{/* Футер показывается только если не открыта модалка сундука */}
			{activeScreen !== 'CHEST' && (
				<MainMenuFooter activeItem={activeScreen} onNavigate={handleNavigation} />
			)}
		</>
	);
}
