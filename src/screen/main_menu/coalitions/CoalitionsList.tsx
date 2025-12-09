import type { ReactElement, ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { TabSwitcher, MemberCardContainer } from '../../../shared/widgets';
import background from '../../../assets/main_menu/menu_background.png';
import type { UserProfile } from '../../../api/game';
import { useTranslation } from '../../../localization';
import { fetchCoalitionsList, type CoalitionListItemResponse } from '../../../api/coalitions';
import { fetchAllUsers, type AdminUser } from '../../../api/game';
import { BoldTitle, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, DonationThinText } from '../../../core/text_styles';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import Button from '../../../shared/widgets/active_elements/Button';
import pactIcon from '../../../assets/main_menu/pact.png';
import whiteflagIcon from '../../../assets/main_menu/whiteflag.png';
import attackIcon from '../../../assets/common/attack.png';
import defenceIcon from '../../../assets/common/defend.png';
import coinIcon from '../../../assets/common/coin.png';
import tasksIcon from '../../../assets/main_menu/tasks.png';
import peopleIcon from '../../../assets/main_menu/faction_screen/people.png';
import mineIcon from '../../../assets/map/illustrations_webp/mine_tiles/east/default_mine.webp';
import cloudIcon from '../../../assets/top-bottom-bar-icons/cloud.svg';
import top1Photo from '../../../assets/profile_photos/top1don.jpg';

interface CoalitionsListProps {
	userProfile?: UserProfile | null;
}

// Компонент карточки участника коалиции
interface MemberCardProps {
	top: number;
	badgeType: 'gold' | 'silver' | 'bronze' | 'common';
	name: string;
	role: string;
	status: string;
	attack: number;
	defence: number;
	mine: number;
	rank: number;
	containerHeight?: number;
}

function MemberCard({
	top,
	badgeType,
	name,
	role,
	status,
	attack,
	defence,
	mine,
	rank,
	containerHeight
}: MemberCardProps): ReactElement {
	
	// Определяем цвета бейджа в зависимости от badgeType
	const getBadgeColors = () => {
		switch (badgeType) {
			case 'gold':
				return {
					gradient: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
					solid: colors.gold
				};
			case 'silver':
				return {
					gradient: `linear-gradient(180deg, ${colors.silver_bright_grad} 0%, ${colors.silver_dark_grad} 100%)`,
					solid: colors.silver
				};
			case 'bronze':
				return {
					gradient: `linear-gradient(180deg, ${colors.bronze_bright_grad} 0%, ${colors.bronze_dark_grad} 100%)`,
					solid: colors.bronze
				};
			case 'common':
				return {
					gradient: colors.green,
					solid: colors.green
				};
		}
	};

	const badgeColors = getBadgeColors();

	return (
		<MemberCardContainer top={top} width={342} height={containerHeight ?? 168}>
	{/* Бейдж с рангом */}
	<div style={{
		position: 'absolute',
		top: 8,
		left: 12,
		width: 40,
		height: 40,
		background: badgeColors.gradient,
		border: `2px solid ${colors.blue_elem_shadow_bright}`,
		borderRadius: 10,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center'
	}}>
	<div style={{
		width: 32,
		height: 32,
		minWidth: 32,
		minHeight: 32,
		maxWidth: 32,
		maxHeight: 32,
		background: badgeColors.solid,
		borderRadius: 8,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		flexShrink: 0
	}}>
			<div style={{
				fontFamily: 'Bowlby One SC',
				fontSize: 20,
				fontWeight: 400,
				letterSpacing: '-1px',
				textAlign: 'center',
				color: colors.white
			} as React.CSSProperties}>
				{rank}
			</div>
		</div>
	</div>

	{/* Иконка герба */}
	<img
		src={gerbIcon}
		alt="Герб"
		style={{
			position: 'absolute',
			top: 8,
			left: 56,
			width: 40,
			height: 40
		}}
	/>

		{/* Текст name - контур */}
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 10,
			left: 104,
			textTransform: 'none',
			fontSize: 16,
			letterSpacing: '1px',
			color: 'transparent',
			WebkitTextStroke: `1px ${colors.black}`
		} as React.CSSProperties}>
			{name}
		</div>
		{/* Текст name - заливка */}
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 10,
			left: 104,
			textTransform: 'none',
			fontSize: 16,
			letterSpacing: '1px',
			WebkitTextStroke: '0 transparent',
			textShadow: 'none'
		} as React.CSSProperties}>
			{name}
		</div>

		{/* Текст role - контур */}
		<div style={{
			...SmallCursiveSubTitle({}),
			position: 'absolute',
			top: 24,
			left: 104,
			fontSize: 14,
			letterSpacing: '1px',
			color: 'transparent',
			WebkitTextStroke: `1px ${colors.black}`
		} as React.CSSProperties}>
			{role}
		</div>
		{/* Текст role - заливка */}
		<div style={{
			...SmallCursiveSubTitle({}),
			position: 'absolute',
			top: 24,
			left: 104,
			fontSize: 14,
			letterSpacing: '1px',
			WebkitTextStroke: '0 transparent',
			textShadow: 'none'
		} as React.CSSProperties}>
			{role}
		</div>

		{/* Прямоугольник для статистики */}
		<div style={{
			position: 'absolute',
			top: 64,
			left: 12,
			width: 318,
			height: 36,
			background: colors.blue_dark_container,
			borderRadius: 8
		}}>
			{/* Четыре внутренних прямоугольника */}
			{/* Левый прямоугольник - Attack */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				width: 80,
				height: 32,
				background: colors.blue_grad_medium,
				borderTopLeftRadius: 8,
				borderBottomLeftRadius: 8,
				borderTopRightRadius: 0,
				borderBottomRightRadius: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={attackIcon} alt="attack" style={{
					width: 20,
					height: 20,
					transform: 'scaleX(-1)',
				}} />
				{/* Контейнер для текста с обводкой */}
				<div style={{ position: 'relative' }}>
					{/* Контур текста */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						{attack}
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						{attack}
					</div>
				</div>
			</div>
			
			{/* Второй прямоугольник - Defence */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 81,
				width: 79,
				height: 32,
				background: colors.blue_grad_medium,
				borderRadius: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={defenceIcon} alt="defence" style={{
					width: 20,
					height: 20,
					objectFit: 'contain',
				}} />
				{/* Контейнер для текста с обводкой */}
				<div style={{ position: 'relative' }}>
					{/* Контур текста */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						{defence}
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						{defence}
					</div>
				</div>
			</div>
			
			{/* Третий прямоугольник - Contribution */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 161,
				width: 79,
				height: 32,
				background: colors.blue_grad_medium,
				borderRadius: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={coinIcon} alt="contribution" style={{
					width: 20,
					height: 20,
					transform: 'scaleX(-1)'
				}} />
				{/* Контейнер для текста с обводкой */}
				<div style={{ position: 'relative' }}>
					{/* Контур текста */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						{status}
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						{status}
					</div>
				</div>
			</div>
			
			{/* Правый прямоугольник - Mine */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 241,
				width: 77,
				height: 32,
				background: colors.blue_grad_medium,
				borderTopLeftRadius: 0,
				borderBottomLeftRadius: 0,
				borderTopRightRadius: 8,
				borderBottomRightRadius: 8,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={mineIcon} alt="mine" style={{
					width: 20,
					height: 20
				}} />
				{/* Контейнер для текста с обводкой */}
				<div style={{ position: 'relative' }}>
					{/* Контур текста */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						{mine}
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						{mine}
					</div>
				</div>
			</div>
		</div>
		
		{/* Кнопка "exclude" */}
		<div style={{
			position: 'absolute',
			bottom: 16,
			left: 12
		}}>
			<Button
				text="EXCLUDE"
				width={155}
				height={36}
				palette="red"
				onClick={() => console.log('Exclude clicked')}
			/>
		</div>
		
		{/* Кнопка "increase" */}
		<div style={{
			position: 'absolute',
			bottom: 16,
			right: 12
		}}>
			<Button
				text="INCREASE"
				width={155}
				height={36}
				palette="green"
				onClick={() => console.log('Increase clicked')}
			/>
		</div>
		</MemberCardContainer>
	);
}

// Внутренний контейнер для коалиции
function CoalitionContainer({ width, height, children }: { width: number; height: number; children?: ReactNode }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 0,
			left: '50%',
			transform: 'translateX(-50%)',
			width,
			height,
			background: colors.blue_bright_container,
			borderRadius: 12,
			border: `1px solid ${colors.black}`,
			overflow: 'hidden',
			zIndex: 2
		}}>
			{children}
		</div>
	);
}

// Герб коалиции
function CoalitionGerb(): ReactElement {
	return (
		<img 
			src={gerbIcon} 
			alt="Gerb" 
			style={{
				position: 'absolute',
				top: 3,
				left: 26,
				width: 70,
				height: 84,
				transform: 'scale(1.1)',
				zIndex: 3
			}}
		/>
	);
}

// Тексты коалиции
function CoalitionTexts({ name, ownerName }: { name: string; ownerName: string }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 22,
			left: 112,
			width: 213,
			height: 50,
			background: 'transparent',
			zIndex: 4
		}}>
			{/* Название коалиции - двухслойное */}
			<>
				<div style={{
					...BoldTitle(),
					marginBottom: 0,
					position: 'absolute',
					top: 0,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					letterSpacing: '0.5px',
					zIndex: 1
				} as React.CSSProperties}>
					{name}
				</div>
				<div style={{
					...BoldTitle(),
					marginBottom: 0,
					position: 'absolute',
					top: 0,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					letterSpacing: '0.5px',
					zIndex: 2
				} as React.CSSProperties}>
					{name}
				</div>
			</>
			
			{/* Имя владельца - двухслойное */}
			<>
				<div style={{
					...SmallCursiveSubTitle(),
					WebkitTextStroke: `2.5px ${colors.blue_font}`,
					textStroke: `2.5px ${colors.blue_font}`,
					transform: 'translateY(-2px)',
					position: 'absolute',
					top: 28,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					color: 'transparent',
					letterSpacing: '0.5px',
					zIndex: 1
				} as React.CSSProperties}>
					{ownerName}
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					transform: 'translateY(-2px)',
					position: 'absolute',
					top: 28,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					color: colors.white,
					letterSpacing: '0.5px',
					zIndex: 2
				} as React.CSSProperties}>
					{ownerName}
				</div>
			</>
		</div>
	);
}

// Блок информации (территория/уровень)
function CoalitionInfoBlock({ leftLabel, leftValue, rightLabel, rightValue }: { leftLabel: string; leftValue: string; rightLabel: string; rightValue: string }): ReactElement {
	const width = 178.5;
	const height = 58;
	const totalWidth = width * 2 + 1;
	
	return (
		<div style={{
			position: 'absolute',
			bottom: 128,
			left: -1,
			width: totalWidth,
			height,
		}}>
			{/* Единый прямоугольник */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: totalWidth,
				height,
				background: colors.blue_container,
				border: `1px solid ${colors.blue_outline}`,
				zIndex: 43,
			}} />
			
			{/* Вертикальная линия по центру */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 1,
				height,
				background: colors.blue_outline,
				zIndex: 45,
			}} />
			
			{/* Горизонтальная линия снизу */}
			<div style={{
				position: 'absolute',
				bottom: -1,
				left: 0,
				width: totalWidth,
				height: 1,
				background: colors.blue_outline,
				zIndex: 45,
			}} />
			
			{/* Левая часть */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: 46,
			}}>
				{/* Label */}
				<div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
					<div style={{
						...SmallTextStroke(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{leftLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{leftLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
					} as React.CSSProperties}>
						{leftLabel}
					</div>
				</div>
				{/* Value */}
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1
					} as React.CSSProperties}>
						{leftValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 2
					} as React.CSSProperties}>
						{leftValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						visibility: 'hidden'
					} as React.CSSProperties}>
						{leftValue}
					</div>
				</div>
			</div>
			
			{/* Правая часть */}
			<div style={{
				position: 'absolute',
				top: 0,
				right: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: 46,
			}}>
				{/* Label */}
				<div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
					<div style={{
						...SmallTextStroke(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{rightLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{rightLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
					} as React.CSSProperties}>
						{rightLabel}
					</div>
				</div>
				{/* Value */}
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1
					} as React.CSSProperties}>
						{rightValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 2
					} as React.CSSProperties}>
						{rightValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						visibility: 'hidden'
					} as React.CSSProperties}>
						{rightValue}
					</div>
				</div>
			</div>
		</div>
	);
}

// Функция для форматирования времени в формат "00:00:00"
function formatTimeRemaining(seconds: number): string {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const secs = seconds % 60;
	
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CoalitionsList({ userProfile }: CoalitionsListProps): ReactElement {
	const { t, language } = useTranslation();
	
	// Размер шрифта в зависимости от языка
	const buttonTextFontSize = language === 'ru' ? 14 : 18;
	
	// Состояние для переключения между COALITIONS и MY_COALITION
	const [activeTab, setActiveTab] = useState<'coalitions' | 'my_coalition'>('my_coalition');
	
	// Состояние для реальных данных коалиций
	const [coalitions, setCoalitions] = useState<CoalitionListItemResponse[]>([]);
	const [isLoadingCoalitions, setIsLoadingCoalitions] = useState(true);
	const [coalitionsError, setCoalitionsError] = useState<string | null>(null);
	
	// Состояние для реальных данных пользователей
	const [users, setUsers] = useState<AdminUser[]>([]);
	const [isLoadingUsers, setIsLoadingUsers] = useState(false);
	const [usersError, setUsersError] = useState<string | null>(null);
	
	// Временные значения таймеров (в секундах) - позже будут приходить с бэка
	const [timeRemaining1] = useState(3600); // 1 час для примера
	const [timeRemaining2] = useState(7200); // 2 часа для примера
	const [timeRemaining3] = useState(1800); // 30 минут для примера
	
	// Загрузка коалиций при монтировании компонента
	useEffect(() => {
		const loadCoalitions = async () => {
			try {
				setIsLoadingCoalitions(true);
				setCoalitionsError(null);
				console.log('📊 Loading coalitions list...');
				
				const coalitionsData = await fetchCoalitionsList(100, 0);
				console.log('✅ Coalitions loaded:', coalitionsData);
				
				// Сортируем коалиции по количеству фракций (от большего к меньшему)
				const sortedCoalitions = [...coalitionsData.coalitions].sort((a, b) => {
					const aMembers = a.members_count || 0;
					const bMembers = b.members_count || 0;
					return bMembers - aMembers;
				});
				
				setCoalitions(sortedCoalitions);
			} catch (error) {
				console.error('❌ Failed to load coalitions:', error);
				setCoalitionsError('Failed to load coalitions');
			} finally {
				setIsLoadingCoalitions(false);
			}
		};
		
		loadCoalitions();
	}, []);
	
	// Загрузка пользователей при переключении на вкладку MY COALITION
	useEffect(() => {
		if (activeTab === 'my_coalition' && users.length === 0) {
			const loadUsers = async () => {
				try {
					setIsLoadingUsers(true);
					setUsersError(null);
					console.log('👥 Loading users list...');
					
					const usersData = await fetchAllUsers();
					console.log('✅ Users loaded:', usersData);
					
					// Сортируем пользователей по атаке (от большего к меньшему)
					const sortedUsers = [...usersData.users].sort((a, b) => b.attack - a.attack);
					
					setUsers(sortedUsers);
			} catch (error) {
				console.error('❌ Failed to load users:', error);
				setUsersError(t('coalitions_list/players/failed_load'));
			} finally {
					setIsLoadingUsers(false);
				}
			};
			
			loadUsers();
		}
	}, [activeTab, users.length, t]);
	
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
			username={userProfile?.first_name || 'Player'}
			level={userProfile?.level || 1}
			avatarUrl={userProfile?.photo_url}
			currencies={[
				{ icon: currencyIcons.icon1, amount: userProfile?.attack || 0, type: 'other' },
				{ icon: currencyIcons.icon2, amount: userProfile?.defense || 0, type: 'other' },
				{ icon: currencyIcons.icon3, amount: userProfile?.gold_balance || 0, type: 'gold' },
			]}
		/>
	</div>
	
	<div style={{
		position: 'fixed',
		top: 84,
		left: 0,
		right: 0,
		bottom: 76, // место под нижний футер
		width: '100vw',
		background: colors.blue_dark_container,
		display: 'flex',
		flexDirection: 'column',
		zIndex: 60,
		overflow: 'hidden',
		borderRadius: '10px 10px 0 0',
	}}>
				<SubmenuHeader title={t('coalitions_list/title')} />

		{/* Переключатель COALITIONS/PLAYERS */}
		<div style={{
			position: 'absolute',
			top: 88,
			left: '50%',
			transform: 'translateX(-50%)',
			zIndex: 10,
		}}>
					<TabSwitcher
				width={358}
				height={44}
				leftLabel={t('coalitions_list/tabs/coalitions')}
				rightLabel={t('coalitions_list/tabs/my_coalition')}
				leftWidth={175}
				rightWidth={175}
				activeTab={activeTab === 'coalitions' ? 'left' : 'right'}
				onTabChange={(tab) => setActiveTab(tab === 'left' ? 'coalitions' : 'my_coalition')}
			/>
		</div>

			{/* Список коалиций или игроков */}
			<div style={{
				position: 'absolute',
				top: 152,
				left: 0,
				right: 0,
				bottom: 0,
				overflowY: 'auto',
				padding: '0 0 140px',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 12,
				pointerEvents: 'auto',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none'
			} as React.CSSProperties}>
				<style>{`
					div::-webkit-scrollbar {
						display: none;
					}
				`}</style>
				{activeTab === 'my_coalition' && (
					<>
					{isLoadingCoalitions && (
						<div style={{
							padding: '40px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 16,
							color: colors.white,
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `1px ${colors.black}`
						}}>
							{t('coalitions_list/loading')}
						</div>
					)}
					{!isLoadingCoalitions && coalitionsError && (
						<div style={{
							padding: '40px 20px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 14,
							color: '#ff6b6b',
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `0.5px ${colors.black}`,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8
						}}>
							{coalitionsError}
						</div>
					)}
					{!isLoadingCoalitions && !coalitionsError && coalitions.length > 0 && (
						<div style={{ display: 'flex', flexDirection: 'column', gap: 0, width: 358 }}>
					<div style={{
						position: 'relative',
						width: 358,
						height: 287,
						marginBottom: 8
					}}>
						<CoalitionContainer width={358} height={287}>
								<CoalitionGerb />
								<CoalitionTexts 
									name={coalitions[0].name} 
									ownerName={coalitions[0].owner_name} 
								/>
								<CoalitionInfoBlock
									leftLabel={t('map/tile_info/territory')}
									leftValue={t('map/tile_info/zone/north')}
									rightLabel={t('map/tile_info/level')}
									rightValue="1"
								/>
								{/* Внутренний прямоугольник внизу */}
								<div style={{
									position: 'absolute',
									bottom: 0,
									left: 0,
									width: '100%',
									height: 127,
									background: colors.blue_container,
									zIndex: 1
								}}>
								{/* Контейнер с прокруткой */}
								<div style={{
									position: 'absolute',
									bottom: 9,
									left: 12,
									width: 334,
									height: 112,
									background: colors.blue_dark_container,
									borderRadius: 8,
									boxShadow: 'inset 0px 3px 0px rgba(0, 0, 0, 0.2)',
									padding: '8px 12px',
									overflowY: 'auto',
									scrollbarWidth: 'none',
									zIndex: 2
								}}>
										{/* Здесь будет контент */}
									</div>
								</div>
							</CoalitionContainer>
						</div>
						
					{/* Второй контейнер */}
					<div style={{
						position: 'relative',
						width: 358,
						height: 328,
						marginBottom: 8
					}}>
						<div style={{
							position: 'absolute',
							top: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 358,
							height: 328,
							background: colors.blue_shadow,
							border: `1px solid ${colors.black}`,
							borderRadius: 12,
							overflow: 'hidden'
						}}>
								{/* Верхняя светлая полоска */}
								<div style={{
									position: 'absolute',
									top: 0,
									left: 0,
									width: '100%',
									height: 44,
									background: colors.blue_light_bright_container,
									zIndex: 5
								}} />
								
							{/* Заголовок */}
							<div style={{
								position: 'absolute',
								top: 12,
								left: 16,
								fontSize: 14,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								color: colors.blue_font_outline,
								textShadow: `0px 1px 0px ${colors.black}`,
								WebkitTextStroke: `1px ${colors.black}`,
								zIndex: 20
							} as React.CSSProperties}>
								{t('coalitions_list/status')}
							</div>
							
						{/* Кнопки */}
						<div style={{
							position: 'absolute',
							top: 52,
							left: '50%',
							transform: 'translateX(-50%)',
							display: 'flex',
							flexDirection: 'column',
							gap: 8,
							width: 342
						}}>
							<Button
								width={342}
								height={84}
								palette="darkblue"
								onClick={() => console.log('Button 1 clicked')}
							>
								<>
									{/* Иконка attack */}
									<img
										src={attackIcon}
										alt="Attack"
										style={{
											position: 'absolute',
											left: 12,
											top: 24,
											width: 28,
											height: 28,
											zIndex: 13
										}}
									/>
									
									{/* Текст - черный контур */}
									<div style={{
										position: 'absolute',
										top: 8,
										left: 48,
										right: 40,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: buttonTextFontSize,
										lineHeight: '22px',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
										zIndex: 11,
										wordWrap: 'break-word',
										overflowWrap: 'break-word'
									}}>
										{t('coalitions_list/diplomacy/war')}
									</div>
									{/* Текст - белая заливка */}
									<div style={{
										position: 'absolute',
										top: 8,
										left: 48,
										right: 40,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: buttonTextFontSize,
										lineHeight: '22px',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 12,
										wordWrap: 'break-word',
										overflowWrap: 'break-word'
									}}>
										{t('coalitions_list/diplomacy/war')}
									</div>
									
									{/* Таймер - черный контур */}
									<div style={{
										position: 'absolute',
										bottom: 12,
										left: 48,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: 14,
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
										zIndex: 11,
										whiteSpace: 'nowrap'
									}}>
										{t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining1) })}
									</div>
									{/* Таймер - синяя заливка */}
									<div style={{
										position: 'absolute',
										bottom: 12,
										left: 48,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: 14,
										color: colors.blue_font_outline,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 12,
										whiteSpace: 'nowrap'
									}}>
										{t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining1) })}
									</div>
									
									{/* Black outline (bigger) */}
									<svg
										width="15" height="21" viewBox="0 0 15 21"
										style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', transition: 'right 0.4s ease-in-out', zIndex: 11 }}
									>
										<polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
									</svg>
									{/* White fill (smaller) */}
									<svg
										width="11" height="17" viewBox="0 0 11 17"
										style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', transition: 'right 0.3s ease-in-out', zIndex: 12 }}
									>
										<polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
									</svg>
								</>
							</Button>
							<Button
								width={342}
								height={84}
								palette="darkblue"
								onClick={() => console.log('Button 2 clicked')}
							>
								<>
									{/* Иконка pact */}
									<img
										src={pactIcon}
										alt="Pact"
										style={{
											position: 'absolute',
											left: 12,
											top: 24,
											width: 28,
											height: 28,
											zIndex: 13
										}}
									/>
									
									{/* Текст - черный контур */}
									<div style={{
										position: 'absolute',
										top: 8,
										left: 48,
										right: 40,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: buttonTextFontSize,
										lineHeight: '22px',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
										zIndex: 11,
										wordWrap: 'break-word',
										overflowWrap: 'break-word'
									}}>
										{t('coalitions_list/diplomacy/defense_pact')}
									</div>
									{/* Текст - белая заливка */}
									<div style={{
										position: 'absolute',
										top: 8,
										left: 48,
										right: 40,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: buttonTextFontSize,
										lineHeight: '22px',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 12,
										wordWrap: 'break-word',
										overflowWrap: 'break-word'
									}}>
										{t('coalitions_list/diplomacy/defense_pact')}
									</div>
									
									{/* Таймер - черный контур */}
									<div style={{
										position: 'absolute',
										bottom: 12,
										left: 48,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: 14,
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
										zIndex: 11,
										whiteSpace: 'nowrap'
									}}>
										{t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining2) })}
									</div>
									{/* Таймер - синяя заливка */}
									<div style={{
										position: 'absolute',
										bottom: 12,
										left: 48,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: 14,
										color: colors.blue_font_outline,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 12,
										whiteSpace: 'nowrap'
									}}>
										{t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining2) })}
									</div>
									
									{/* Black outline (bigger) */}
									<svg
										width="15" height="21" viewBox="0 0 15 21"
										style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', transition: 'right 0.4s ease-in-out', zIndex: 11 }}
									>
										<polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
									</svg>
									{/* White fill (smaller) */}
									<svg
										width="11" height="17" viewBox="0 0 11 17"
										style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', transition: 'right 0.3s ease-in-out', zIndex: 12 }}
									>
										<polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
									</svg>
								</>
							</Button>
							<Button
								width={342}
								height={84}
								palette="darkblue"
								onClick={() => console.log('Button 3 clicked')}
							>
								<>
									{/* Иконка whiteflag */}
									<img
										src={whiteflagIcon}
										alt="White Flag"
										style={{
											position: 'absolute',
											left: 12,
											top: 24,
											width: 28,
											height: 28,
											zIndex: 13
										}}
									/>
									
									{/* Текст - черный контур */}
									<div style={{
										position: 'absolute',
										top: 8,
										left: 48,
										right: 40,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: buttonTextFontSize,
										lineHeight: '22px',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
										zIndex: 11,
										wordWrap: 'break-word',
										overflowWrap: 'break-word'
									}}>
										{t('coalitions_list/diplomacy/truce')}
									</div>
									{/* Текст - белая заливка */}
									<div style={{
										position: 'absolute',
										top: 8,
										left: 48,
										right: 40,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: buttonTextFontSize,
										lineHeight: '22px',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 12,
										wordWrap: 'break-word',
										overflowWrap: 'break-word'
									}}>
										{t('coalitions_list/diplomacy/truce')}
									</div>
									
									{/* Таймер - черный контур */}
									<div style={{
										position: 'absolute',
										bottom: 12,
										left: 48,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: 14,
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
										zIndex: 11,
										whiteSpace: 'nowrap'
									}}>
										{t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining3) })}
									</div>
									{/* Таймер - синяя заливка */}
									<div style={{
										position: 'absolute',
										bottom: 12,
										left: 48,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontSize: 14,
										color: colors.blue_font_outline,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 12,
										whiteSpace: 'nowrap'
									}}>
										{t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining3) })}
									</div>
									
									{/* Black outline (bigger) */}
									<svg
										width="15" height="21" viewBox="0 0 15 21"
										style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', transition: 'right 0.4s ease-in-out', zIndex: 11 }}
									>
										<polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
									</svg>
									{/* White fill (smaller) */}
									<svg
										width="11" height="17" viewBox="0 0 11 17"
										style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', transition: 'right 0.3s ease-in-out', zIndex: 12 }}
									>
										<polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
									</svg>
								</>
							</Button>
							</div>
							</div>
						</div>
						
				{/* Третий контейнер */}
				<div style={{
					position: 'relative',
					width: 358,
					height: 380,
					marginBottom: 8
				}}>
					<div style={{
						position: 'absolute',
						top: 0,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 358,
						height: 380,
						background: colors.blue_shadow,
						border: `1px solid ${colors.black}`,
						borderRadius: 12,
						overflow: 'hidden'
					}}>
						{/* Верхняя светлая полоска */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: 62,
							background: colors.blue_light_bright_container,
							zIndex: 5
						}} />
							
						{/* Заголовок */}
						<div style={{
							position: 'absolute',
							top: 14,
							left: 16,
							fontSize: 12,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							color: colors.blue_font_outline,
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `1px ${colors.black}`,
							zIndex: 20
						} as React.CSSProperties}>
							{t('coalitions_list/participants')}
						</div>
						
						{/* Счетчик - черный контур */}
						<div style={{
							position: 'absolute',
							top: 30,
							left: 16,
							fontSize: 16,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							textStroke: `2px ${colors.black}`,
							zIndex: 20
						}}>
							0/50
						</div>
					{/* Счетчик - белая заливка */}
					<div style={{
						position: 'absolute',
						top: 30,
						left: 16,
						fontSize: 16,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						zIndex: 21
					}}>
						0/50
					</div>
					
				{/* Кнопка CHAT */}
				<div style={{
					position: 'absolute',
					top: 13,
					right: 16,
					zIndex: 22
				}}>
					<Button
						width={101}
						height={36}
						palette="blue"
						onClick={() => console.log('Chat clicked')}
					>
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: '100%',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							zIndex: 13
						}}>
							{/* Иконка cloud */}
							<img
								src={cloudIcon}
								alt="Cloud"
								style={{
									width: 18,
									height: 18,
									marginRight: 6,
									transform: 'translateY(-7px)'
								}}
							/>
							{/* Текст ЧАТ */}
							<div style={{
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontSize: 14,
								color: colors.white,
								textShadow: `0px 1px 0px ${colors.black}`,
								lineHeight: 1,
								transform: 'translateY(-4px)'
							}}>
								{t('coalitions_list/chat')}
							</div>
						</div>
					</Button>
				</div>
				
			{/* Скроллпанель */}
			<div style={{
				position: 'absolute',
				top: 62,
				left: 0,
				width: 358,
				height: 318,
				overflowY: 'auto',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none',
				paddingTop: '16px',
				paddingLeft: '16px',
				paddingRight: '16px',
				paddingBottom: '24px',
				zIndex: 10
			} as React.CSSProperties}>
					<style>{`
						div::-webkit-scrollbar {
							display: none;
						}
					`}</style>
					
				{/* Контейнер с относительным позиционированием для карточек */}
				<div style={{ position: 'relative', width: '100%', height: 344 }}>
				{/* Первая карточка участника */}
				<div style={{ position: 'absolute', top: 0, left: -9, width: 342, height: 168 }}>
					<MemberCard
						top={0}
						badgeType="gold"
						name="Стример"
						role="СТРИМЕР"
						status="24"
						attack={648}
						defence={1555}
						mine={5}
						rank={1}
						containerHeight={168}
					/>
				</div>
				
				{/* Вторая карточка участника */}
				<div style={{ position: 'absolute', top: 176, left: -9, width: 342, height: 168 }}>
					<MemberCard
						top={0}
						badgeType="silver"
						name="Иван"
						role="ОФИЦЕР"
						status="18"
						attack={500}
						defence={1200}
						mine={3}
						rank={2}
						containerHeight={168}
					/>
				</div>
				</div>
				</div>
			</div>
		</div>
				
				{/* Четвертый контейнер */}
						<div style={{
							position: 'relative',
							width: 358,
							height: 240,
							marginBottom: 24
						}}>
							<div style={{
								position: 'absolute',
								top: 0,
								left: '50%',
								transform: 'translateX(-50%)',
								width: 358,
								height: 240,
								background: colors.blue_shadow,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden'
							}}>
								{/* Верхняя светлая полоска */}
								<div style={{
									position: 'absolute',
									top: 0,
									left: 0,
									width: '100%',
									height: 44,
									background: colors.blue_light_bright_container,
									zIndex: 5
								}} />
								
								{/* Заголовок */}
								<div style={{
									position: 'absolute',
									top: 12,
									left: 16,
									fontSize: 14,
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									color: colors.blue_font_outline,
									textShadow: `0px 1px 0px ${colors.black}`,
									WebkitTextStroke: `1px ${colors.black}`,
									zIndex: 20
								} as React.CSSProperties}>
									{t('coalitions_list/bonuses')}
								</div>
								
								{/* Первая карточка */}
								<div style={{ position: 'absolute', top: 56, left: 8, width: 342, height: 53 }}>
									<MemberCardContainer top={0} width={342} height={53}>
										<img src={defenceIcon} alt="defence" style={{ position: 'absolute', top: 8, left: 12, width: 28, height: 28 }} />
										{/* Контур текста */}
										<div style={{
											position: 'absolute',
											top: 10,
											left: 48,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: language === 'ru' ? 15 : 18,
											color: 'transparent',
											WebkitTextStroke: `2px ${colors.black}`,
											zIndex: 11
										} as React.CSSProperties}>
											{t('coalitions_list/bonus/defense')}
										</div>
										{/* Заливка текста */}
										<div style={{
											position: 'absolute',
											top: 10,
											left: 48,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: language === 'ru' ? 15 : 18,
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textShadow: 'none',
											zIndex: 12
										} as React.CSSProperties}>
											{t('coalitions_list/bonus/defense')}
										</div>
									</MemberCardContainer>
								</div>
								
								{/* Вторая карточка */}
								<div style={{ position: 'absolute', top: 117, left: 8, width: 342, height: 53 }}>
									<MemberCardContainer top={0} width={342} height={53}>
										<img src={coinIcon} alt="gold" style={{ position: 'absolute', top: 8, left: 12, width: 28, height: 28 }} />
										{/* Контур текста */}
										<div style={{
											position: 'absolute',
											top: 10,
											left: 48,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: language === 'ru' ? 15 : 18,
											color: 'transparent',
											WebkitTextStroke: `2px ${colors.black}`,
											zIndex: 11
										} as React.CSSProperties}>
											{t('coalitions_list/bonus/gold')}
										</div>
										{/* Заливка текста */}
										<div style={{
											position: 'absolute',
											top: 10,
											left: 48,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: language === 'ru' ? 15 : 18,
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textShadow: 'none',
											zIndex: 12
										} as React.CSSProperties}>
											{t('coalitions_list/bonus/gold')}
										</div>
									</MemberCardContainer>
								</div>
								
								{/* Третья карточка */}
								<div style={{ position: 'absolute', top: 178, left: 8, width: 342, height: 53 }}>
									<MemberCardContainer top={0} width={342} height={53}>
										<img src={attackIcon} alt="attack" style={{ position: 'absolute', top: 8, left: 12, width: 28, height: 28 }} />
										{/* Контур текста */}
										<div style={{
											position: 'absolute',
											top: 10,
											left: 48,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: language === 'ru' ? 15 : 18,
											color: 'transparent',
											WebkitTextStroke: `2px ${colors.black}`,
											zIndex: 11
										} as React.CSSProperties}>
											{t('coalitions_list/bonus/attack')}
										</div>
										{/* Заливка текста */}
										<div style={{
											position: 'absolute',
											top: 10,
											left: 48,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontSize: language === 'ru' ? 15 : 18,
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textShadow: 'none',
											zIndex: 12
										} as React.CSSProperties}>
											{t('coalitions_list/bonus/attack')}
										</div>
									</MemberCardContainer>
								</div>
							</div>
						</div>
						
						{/* Кнопка Leave Coalition */}
						<div style={{
							position: 'relative',
							width: 358,
							height: 44,
							marginTop: 8
						}}>
							<div style={{
								position: 'absolute',
								top: 0,
								left: '50%',
								transform: 'translateX(-50%)'
							}}>
								<Button
									text={t('coalitions_list/leave_coalition')}
									width={358}
									height={44}
									palette="red"
									onClick={() => console.log('Leave coalition clicked')}
								/>
							</div>
						</div>
						</div>
					)}
					{!isLoadingCoalitions && !coalitionsError && coalitions.length === 0 && (
						<div style={{
							padding: '40px 20px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 16,
							color: colors.white,
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `1px ${colors.black}`
						}}>
							{t('coalitions_list/no_coalitions')}
						</div>
					)}
					</>
				)}

			{activeTab === 'coalitions' && (
				<></>
			)}
			</div>
	</div>
	</>
	);
}

