import MapScreen from './screen/map/MapScreen';
import { NavigationProvider } from './contexts/NavigationContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import GlobalMainMenuFooter from './components/GlobalMainMenuFooter';

function App() {
	return (
		<NavigationProvider>
			<UserProfileProvider>
				<MapScreen />
				<GlobalMainMenuFooter />
			</UserProfileProvider>
		</NavigationProvider>
	);
}

export default App;
