import MapScreen from './screen/map/MapScreen';
import { NavigationProvider } from './contexts/NavigationContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import { MyFactionProvider } from './contexts/MyFactionContext';
import GlobalMainMenuFooter from './components/GlobalMainMenuFooter';
import GlobalUserProfileHeader from './components/GlobalUserProfileHeader';
import { useClickAnimation } from './hooks/useClickAnimation';

function App() {
	// Подключаем глобальную анимацию кликов
	useClickAnimation();

	return (
		<NavigationProvider>
			<UserProfileProvider>
				<MyFactionProvider>
					<GlobalUserProfileHeader />
					<MapScreen />
					<GlobalMainMenuFooter />
				</MyFactionProvider>
			</UserProfileProvider>
		</NavigationProvider>
	);
}

export default App;
