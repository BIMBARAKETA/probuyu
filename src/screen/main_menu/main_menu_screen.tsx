import type { ReactElement } from 'react';
import { useState } from 'react';
import { useNavigation } from '../../contexts/NavigationContext';
import FactionScreen from './faction/faction_screen';
import ChestModal from './chest/ChestModal';
import ChestOpening from './chest/submodals/ChestOpening';
// import ShopModal from './shop/ShopModal';
import ShopModal from './coming_soon/CommingSoonScreen'; // Временно заменено на Coming Soon
import HelpModal from './help/HelpModal';
import EventsModal from './events/EventsModal';
import SettingsModal from './settings/SettingsModal';
import EconomyModal from './economy/EconomyModal';
import ReferalModal from './referal/ReferalModal';
import TalentModal from './talent/TalentModal';
import { type NavItemKey } from './faction/widgets/MainMenuFooter';

interface MainMenuScreenProps {
	onClose: () => void;
}

export default function MainMenuScreen({ onClose }: MainMenuScreenProps): ReactElement {
	const { activeItem: activeScreen, setActiveItem: setActiveScreen, currentScreen, setCurrentScreen } = useNavigation();
	const [showChestOpening, setShowChestOpening] = useState(false);
	const [chestOpeningKey, setChestOpeningKey] = useState(0); // Ключ для пересоздания компонента

	const handleNavigation = (screen: NavItemKey) => {
		if (screen === 'MAP') {
			onClose(); // Close main menu when navigating to map
		} else {
			setActiveScreen(screen);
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
				<ShopModal />
			)}
			
		{/* Модалка открытия сундука */}
		{showChestOpening && (
			<ChestOpening 
				key={chestOpeningKey}
				onClose={() => setShowChestOpening(false)} 
			/>
		)}
		
	{/* Модальные экраны, открываемые из профиля */}
	{currentScreen === 'HELP' && (
		<HelpModal 
			onClose={() => setCurrentScreen(activeScreen)}
		/>
	)}
	{currentScreen === 'EVENTS' && (
		<EventsModal />
	)}
	{currentScreen === 'SETTINGS' && (
		<SettingsModal 
			activeMenuItem={activeScreen}
			onNavigate={handleNavigation}
		/>
	)}
	{currentScreen === 'ECONOMY' && (
		<EconomyModal />
	)}
	{currentScreen === 'REFERRAL' && (
		<ReferalModal />
	)}
	{currentScreen === 'TALENT' && (
		<TalentModal 
			onClose={() => setCurrentScreen(activeScreen)}
		/>
	)}
		
		{/* Футер теперь рендерится глобально через GlobalMainMenuFooter */}
	</>
	);
}
