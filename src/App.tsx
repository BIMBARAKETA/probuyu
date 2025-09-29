import { useEffect, useState } from 'react';
import MapScreen from './screen/map/MapScreen';
import { autoLogin } from './api/auth';

function App() {
	const [isAuthReady, setIsAuthReady] = useState(false);

	// Auto-login on app start
	useEffect(() => {
		const performAuth = async () => {
			try {
				await autoLogin();
				console.log('✅ Authentication completed, ready to load map');
			} catch (error) {
				console.error('❌ Authentication failed, but continuing:', error);
			} finally {
				setIsAuthReady(true);
			}
		};
		
		performAuth();
	}, []);

	// Don't render MapScreen until auth is complete
	if (!isAuthReady) {
		return (
			<div style={{
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center',
				height: '100vh',
				backgroundColor: '#0E254D',
				color: 'white',
				fontSize: '18px'
			}}>
				🔐 Authenticating...
			</div>
		);
	}

	return (
		<>
			<MapScreen />
		</>
	);
}

export default App;
