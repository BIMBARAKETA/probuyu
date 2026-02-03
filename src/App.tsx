import MapScreen from './screen/map/MapScreen';
import { NavigationProvider } from './contexts/NavigationContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import GlobalMainMenuFooter from './components/GlobalMainMenuFooter';
import GlobalUserProfileHeader from './components/GlobalUserProfileHeader';

function App() {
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
