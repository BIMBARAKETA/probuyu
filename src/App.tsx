import MapScreen from './screen/map/MapScreen';
import { NavigationProvider } from './contexts/NavigationContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import GlobalMainMenuFooter from './components/GlobalMainMenuFooter';
import GlobalUserProfileHeader from './components/GlobalUserProfileHeader';
import { useClickAnimation } from './hooks/useClickAnimation';

function App() {
	// Подключаем глобальную анимацию кликов
	useClickAnimation();

	return (
		<NavigationProvider>
			<UserProfileProvider>
				<GlobalUserProfileHeader />
				<MapScreen />
				<GlobalMainMenuFooter />
			</UserProfileProvider>
		</NavigationProvider>
	);
}

export default App;
