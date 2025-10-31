import MapScreen from './screen/map/MapScreen';
import { NavigationProvider } from './contexts/NavigationContext';
import GlobalMainMenuFooter from './components/GlobalMainMenuFooter';

function App() {
	return (
		<NavigationProvider>
			<MapScreen />
			<GlobalMainMenuFooter />
		</NavigationProvider>
	);
}

export default App;
