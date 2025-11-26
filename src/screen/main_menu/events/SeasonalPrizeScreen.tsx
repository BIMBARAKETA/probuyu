import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import { colors } from '../../../core/app_colors';
import type { NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { UserProfileHeader, currencyIcons } from '../../../shared/widgets';
import type { UserProfile } from '../../../api/game';
import { fetchUserProfile } from '../../../api/game';
import background from '../../../assets/main_menu/menu_background.png';
import SeasonalPrizeModal from '../seasonal_prize/SeasonalPrizeModal';
import { useNavigation } from '../../../contexts/NavigationContext';

interface SeasonalPrizeScreenProps {
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
	onClose: () => void;
	userProfile?: UserProfile | null;
}

export default function SeasonalPrizeScreen({
	userProfile: _userProfile,
	activeMenuItem: _activeMenuItem,
	onNavigate: _onNavigate,
	onClose,
}: SeasonalPrizeScreenProps): ReactElement {
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const { activeItem } = useNavigation();

	useEffect(() => {
		const controller = new AbortController();

		const loadData = async () => {
			try {
				const userProfile = await fetchUserProfile(controller.signal);
				setProfile(userProfile);
			} catch (error) {
				if (error instanceof Error && error.name !== 'AbortError') {
					console.error('❌ SeasonalPrizeScreen: Failed to load data', error);
				}
			}
		};

		loadData();

		return () => {
			controller.abort();
		};
	}, []);

	// Если пользователь переключился на другой экран через нижнее меню (EVENT, CHEST, SHOP и т.п.),
	// автоматически закрываем экран Seasonal Prize
	useEffect(() => {
		if (activeItem !== 'MAP') {
			onClose();
		}
	}, [activeItem, onClose]);

	return (
		<>
			{/* Синий фон сверху, чтобы перекрыть карту */}
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				backgroundColor: colors.blue_dark_container,
				background: `url(${background}) repeat`,
				backgroundSize: 'contain',
				zIndex: 59,
			}} />

			{/* User Profile Header */}
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				zIndex: 61,
				overflow: 'visible',
			}}>
				<UserProfileHeader
					username={profile?.first_name || 'Player'}
					level={profile?.level || 1}
					avatarUrl={profile?.photo_url}
					currencies={[
						{ icon: currencyIcons.icon1, amount: profile?.attack || 0, type: 'other' },
						{ icon: currencyIcons.icon2, amount: profile?.defense || 0, type: 'other' },
						{ icon: currencyIcons.icon3, amount: profile?.gold_balance || 0, type: 'gold' },
					]}
				/>
			</div>

			{/* Основной контент Seasonal Prize */}
			<div style={{
				position: 'fixed',
				top: 84,
				left: 0,
				right: 0,
				bottom: 0,
				width: '100vw',
				background: colors.blue_dark_container,
				display: 'flex',
				flexDirection: 'column',
				zIndex: 60,
				overflow: 'hidden',
			}}>
				<SubmenuHeader title="Seasonal Prize" />

				{/* Внутри экрана используем контент SeasonalPrizeModal как блок (без внешнего оверлея) */}
				<div style={{
					position: 'absolute',
					top: 64,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 390,
					maxWidth: '100vw',
					bottom: 0,
					overflow: 'hidden',
				}}>
					<SeasonalPrizeModal onClose={onClose} />
				</div>
			</div>
		</>
	);
}


