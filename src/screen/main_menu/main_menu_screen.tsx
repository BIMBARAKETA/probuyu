import type { ReactElement } from 'react';
import { useState } from 'react';
import { useNavigation } from '../../contexts/NavigationContext';
import FactionScreen from './faction/faction_screen';
import ChestModal from './chest/ChestModal';
import ChestOpening from './chest/submodals/ChestOpening';
import ShopModal from './shop/ShopModal';
import { type NavItemKey } from './faction/widgets/MainMenuFooter';

interface MainMenuScreenProps {
	onClose: () => void;
}

export default function MainMenuScreen({ onClose }: MainMenuScreenProps): ReactElement {
	const { activeItem: activeScreen, setActiveItem: setActiveScreen } = useNavigation();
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
			{activeScreen === 'SHOP' && (
				<ShopModal 
					onClose={() => setActiveScreen('FACTION')}
				/>
			)}
			
			{/* Модалка открытия сундука */}
			{showChestOpening && (
				<ChestOpening 
					key={chestOpeningKey}
					onClose={() => setShowChestOpening(false)} 
				/>
			)}
			
			{/* Футер теперь рендерится глобально через GlobalMainMenuFooter */}
		</>
	);
}
