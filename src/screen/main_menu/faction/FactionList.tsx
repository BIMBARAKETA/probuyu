import type { ReactElement } from 'react';
import { useState, useRef, useEffect } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import type { NavItemKey } from './widgets/MainMenuFooter';
import { addFontStyles } from '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { DonationThinText, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { ScrollPanel, Selector, Button, MemberCardContainer, ButtonMaskOverlay, TabSwitcher } from '../../../shared/widgets';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { Notification } from '../../../shared/widgets/status';
import top1Photo from '../../../assets/profile_photos/top1don.jpg';
import top2Photo from '../../../assets/profile_photos/top2don.jpg';
import top3Photo from '../../../assets/profile_photos/top3don.jpg';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import tilesIcon from '../../../assets/main_menu/faction_screen/tiles.svg';
import defaultMineIcon from '../../../assets/mines/default_mine.svg';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';
import peopleIcon from '../../../assets/main_menu/faction_screen/people.png';
import attackIcon from '../../../assets/tile-info/attack.svg';
import defenceIcon from '../../../assets/tile-info/defend.svg';
import tasksIcon from '../../../assets/main_menu/tasks.svg';
import JoinFaction from './submodals/JoinFaction';
import LeaveFaction from './submodals/LeaveFaction';

interface FactionListProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction') => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
}

// Компонент карточки фракции для вкладки FACTIONS
interface FactionCardProps {
	top: number;
	name: string;
	role: string;
	attack: number;
	defence: number;
	topOffset?: number;
	onJoinClick: (factionName: string) => void;
	onLeaveClick: (factionName: string) => void;
	isJoined: boolean;
	factionState: 'notinfraction' | 'infraction' | 'timeout';
	onBlockedClick: () => void;
}

function FactionCard({
	top,
	name,
	role,
	attack,
	defence,
	topOffset = 0,
	onJoinClick,
	onLeaveClick,
	isJoined,
	factionState,
	onBlockedClick
}: FactionCardProps): ReactElement {
	return (
		<MemberCardContainer top={top} width={358} height={182}>
		{/* Изображение gerb */}
		<img 
			src={gerbIcon} 
			alt="gerb" 
			style={{
				position: 'absolute',
				top: 8 + topOffset,
				left: 8,
				width: 39,
				height: 48
			}} 
		/>

		{/* Текст name - контур */}
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 14 + topOffset,
			left: 55,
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
			top: 14 + topOffset,
			left: 55,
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
			top: 28 + topOffset,
			left: 55,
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
			top: 28 + topOffset,
			left: 55,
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
			top: 72 + topOffset,
			left: 12,
			width: 334,
			height: 48,
			background: colors.blue_dark_container,
			borderRadius: 8
		}}>
			{/* Левый прямоугольник - Tiles */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				width: 85,
				height: 44,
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
				<img src={tilesIcon} alt="tiles" style={{
					width: 20,
					height: 20
				}} />
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						{attack}
					</div>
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
			
			{/* Второй прямоугольник - Mine */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 86,
				width: 84,
				height: 44,
				background: colors.blue_grad_medium,
				borderRadius: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={defaultMineIcon} alt="mine" style={{
					width: 20,
					height: 20
				}} />
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						{defence}
					</div>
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
			
			{/* Третий прямоугольник - Coin */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 171,
				width: 81,
				height: 44,
				background: colors.blue_grad_medium,
				borderRadius: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={coinIcon} alt="coin" style={{
					width: 20,
					height: 20
				}} />
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						24
					</div>
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						24
					</div>
				</div>
			</div>
			
			{/* Правый прямоугольник - People */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 253,
				width: 81,
				height: 44,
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
				<img src={peopleIcon} alt="people" style={{
					width: 20,
					height: 20
				}} />
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 16
					} as React.CSSProperties}>
						+36
					</div>
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						+36
					</div>
				</div>
			</div>
		</div>

		{/* Кнопка Join/Leave */}
		<div style={{
			position: 'absolute',
			bottom: 14,
			left: 10,
			width: 338,
			height: 36,
			borderRadius: 10,
			overflow: 'hidden'
		}}>
			<Button
				text={isJoined ? "leave" : "join"}
				width={338}
				height={36}
				palette={isJoined ? "red" : "green"}
				onClick={() => isJoined ? onLeaveClick(name) : onJoinClick(name)}
			/>
			{/* Маска, если в другой фракции или timeout */}
			<ButtonMaskOverlay
				top={0}
				left={0}
				width={338}
				height={36}
				isVisible={(factionState === 'infraction' && !isJoined) || factionState === 'timeout'}
				zIndex={10}
				onClick={onBlockedClick}
			/>
		</div>
		</MemberCardContainer>
	);
}

// Компонент карточки члена фракции для FactionList (упрощенная версия)
interface FactionListMemberCardProps {
	top: number;
	badgeType: 'gold' | 'silver' | 'bronze' | 'common';
	avatar: string;
	name: string;
	role: string;
	level: number;
	status: string;
	attack: number;
	defence: number;
	contribution: number;
	rank: number;
	onNavigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction') => void;
	topOffset?: number;
	height?: number;
}

function FactionListMemberCard({
	top,
	badgeType,
	avatar,
	name,
	role,
	level,
	attack,
	defence,
	rank,
	topOffset = 0,
	height = 134
}: FactionListMemberCardProps): ReactElement {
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
		<MemberCardContainer top={top} width={358} height={height}>
		{/* Бейдж с рангом */}
		<div style={{
			position: 'absolute',
			top: 8 + topOffset,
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

		{/* Квадрат с фото */}
		<div style={{
			position: 'absolute',
			top: 8 + topOffset,
			left: 56,
			width: 40,
			height: 40,
			border: `2px solid ${colors.blue_elem_shadow_bright}`,
			borderRadius: 10,
			backgroundImage: `url(${avatar})`,
			backgroundSize: 'cover',
			backgroundPosition: 'center',
			backgroundRepeat: 'no-repeat'
		}}>
			{/* Прямоугольник с уровнем на рамке */}
			<div style={{
				position: 'absolute',
				bottom: -7,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 19,
				height: 12,
				background: colors.blue_cyan_grad_dark,
				border: `1px solid ${colors.black}`,
				borderBottom: `2px solid ${colors.black}`,
				borderRadius: 4,
				overflow: 'hidden',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center'
			}}>
				{/* Белая полупрозрачная область сверху */}
				<div style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '50%',
					background: 'rgba(255, 255, 255, 0.5)',
					borderBottomLeftRadius: '50%',
					borderBottomRightRadius: '50%',
					pointerEvents: 'none'
				}} />
				{/* Текст - контур */}
				<div style={{
					position: 'absolute',
					fontFamily: 'Bowlby One SC',
					fontSize: 8,
					fontWeight: 400,
					color: 'transparent',
					WebkitTextStroke: `1px ${colors.black}`,
					zIndex: 1
				} as React.CSSProperties}>
					{level}
				</div>
				{/* Текст - заливка */}
				<div style={{
					position: 'relative',
					fontFamily: 'Bowlby One SC',
					fontSize: 8,
					fontWeight: 400,
					color: colors.white,
					zIndex: 2
				}}>
					{level}
				</div>
			</div>
		</div>

		{/* Текст name - контур */}
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 10 + topOffset,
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
			top: 10 + topOffset,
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
			top: 24 + topOffset,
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
			top: 24 + topOffset,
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
			top: 64 + topOffset,
			left: 12,
			width: 334,
			height: 48,
			background: colors.blue_dark_container,
			borderRadius: 8
		}}>
			{/* Три внутренних прямоугольника */}
			{/* Левый прямоугольник - Attack */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				width: 85,
				height: 44,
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
					height: 20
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
			
			{/* Средний прямоугольник - Defence */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 86,
				width: 84,
				height: 44,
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
					height: 20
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
			
			{/* Третий прямоугольник - Tasks */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 171,
				width: 81,
				height: 44,
				background: colors.blue_grad_medium,
				borderRadius: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'flex-start',
				gap: 8,
				paddingLeft: 6
			}}>
				<img src={tasksIcon} alt="tasks" style={{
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
						24
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						24
					</div>
				</div>
			</div>
			
			{/* Правый прямоугольник - People */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 253,
				width: 81,
				height: 44,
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
				<img src={peopleIcon} alt="people" style={{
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
						+42
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						+42
					</div>
				</div>
			</div>
		</div>
		</MemberCardContainer>
	);
}

export default function FactionList({}: FactionListProps): ReactElement {
	
	// Состояние для переключения между FACTIONS и PLAYERS
	const [activeTab, setActiveTab] = useState<'factions' | 'players'>('factions');
	
	// Состояние для отображения модалки Join Faction
	const [showJoinFaction, setShowJoinFaction] = useState(false);
	const [selectedFactionName, setSelectedFactionName] = useState('');
	
	// Состояние для отображения модалки Leave Faction
	const [showLeaveFaction, setShowLeaveFaction] = useState(false);
	
	// Состояние для отслеживания вступивших фракций
	const [joinedFactions, setJoinedFactions] = useState<Set<string>>(new Set());
	
	// Состояния фракций: notinfraction, infraction, timeout
	type FactionState = 'notinfraction' | 'infraction' | 'timeout';
	const [factionState, setFactionState] = useState<FactionState>('notinfraction');
	
	// Состояние для отображения уведомления
	const [showNotification, setShowNotification] = useState(false);
	const [notificationPhase, setNotificationPhase] = useState<'hidden' | 'drop' | 'normal'>('hidden');
	
	// Ref для таймера cooldown
	const cooldownTimerRef = useRef<number | null>(null);
	
	// Ref для контейнера выпадающих окон
	const dropdownContainerRef = useRef<HTMLDivElement>(null);
	
	// Очистка таймера при размонтировании
	useEffect(() => {
		return () => {
			if (cooldownTimerRef.current) {
				clearTimeout(cooldownTimerRef.current);
			}
		};
	}, []);
	
	// Управление фазами анимации уведомления
	useEffect(() => {
		if (showNotification) {
			setNotificationPhase('drop');
			setTimeout(() => setNotificationPhase('normal'), 500);
		} else {
			setNotificationPhase('hidden');
		}
	}, [showNotification]);

	// Обработчик клика на кнопку Join
	const handleJoinClick = (factionName: string) => {
		setSelectedFactionName(factionName);
		setShowJoinFaction(true);
	};
	
	// Обработчик клика на кнопку Leave
	const handleLeaveClick = (factionName: string) => {
		setSelectedFactionName(factionName);
		setShowLeaveFaction(true);
	};
	
	// Обработчик подтверждения вступления
	const handleConfirmJoin = () => {
		setJoinedFactions(prev => new Set(prev).add(selectedFactionName));
		setShowJoinFaction(false);
		setFactionState('infraction');
	};
	
	// Обработчик подтверждения выхода
	const handleConfirmLeave = () => {
		setJoinedFactions(prev => {
			const newSet = new Set(prev);
			newSet.delete(selectedFactionName);
			return newSet;
		});
		setShowLeaveFaction(false);
		setFactionState('timeout');
		
		// Очищаем предыдущий таймер, если он есть
		if (cooldownTimerRef.current) {
			clearTimeout(cooldownTimerRef.current);
		}
		
		// Запускаем cooldown на 5 секунд
		cooldownTimerRef.current = setTimeout(() => {
			setFactionState('notinfraction');
			setShowNotification(false);
			cooldownTimerRef.current = null;
		}, 5000);
	};
	
	// Обработчик клика на заблокированную кнопку
	const handleBlockedClick = () => {
		// Показываем уведомление только в состоянии timeout
		if (factionState === 'timeout') {
			setShowNotification(true);
		}
	};

	// Обработчик горизонтального скролла колесиком мыши
	const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
		const container = e.currentTarget;
		// Предотвращаем вертикальный скролл
		e.preventDefault();
		// Скроллим горизонтально
		container.scrollLeft += e.deltaY;
	};
	
	// Инициализируем шрифты
	addFontStyles();
	
	return (
	<>
	<div style={{
		position: 'fixed',
		bottom: 0,
		left: '50%',
		transform: 'translateX(-50%)',
		width: 390,
		height: 644,
		background: colors.blue_dark_container,
		display: 'flex',
		flexDirection: 'column',
		zIndex: 60,
		overflow: 'hidden',
		borderRadius: '10px 10px 0 0',
	}}>
		<SubmenuHeader title="RANKING" />

		{/* Переключатель FACTIONS/PLAYERS */}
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
				leftLabel="FACTIONS"
				rightLabel="PLAYERS"
				leftWidth={175}
				rightWidth={175}
				activeTab={activeTab === 'factions' ? 'left' : 'right'}
				onTabChange={(tab) => setActiveTab(tab === 'left' ? 'factions' : 'players')}
			/>
		</div>

			{/* Горизонтальная скроллпанель с селекторами - только для players */}
			{activeTab === 'players' && (
				<ScrollPanel
					top={152}
					left={16}
					width={358}
					height={74}
					direction="horizontal"
					noBorder={true}
					onWheel={handleWheel}
				>
					<div style={{ 
						position: 'relative',
						minWidth: 548, // 382 (left последнего селектора) + 150 (width селектора) + 16 (отступ справа) = 548
						width: 'max-content',
						height: '100%'
					}}>
						{/* Красная кнопка в синей конфигурации с треугольником */}
						<div style={{ position: 'absolute', top: 20, left: 0, zIndex: 10 }}>
							<Button
								width={44}
								height={44}
								palette="blue"
								onClick={() => {}}
							/>
							{/* Треугольник вниз - черный контур */}
							<svg
								width="18"
								height="11"
								viewBox="0 0 18 11"
								style={{
									position: 'absolute',
									top: '50%',
									left: '50%',
									transform: 'translate(-50%, -50%)',
									zIndex: 11,
								}}
							>
								<polygon
									points="2,2 16,2 9,9.5"
									fill={colors.black}
									stroke={colors.black}
									strokeWidth="3"
									strokeLinejoin="round"
									strokeLinecap="round"
								/>
							</svg>
							
							{/* Треугольник вниз - белая заливка */}
							<svg
								width="14"
								height="7.5"
								viewBox="0 0 14 7.5"
								style={{
									position: 'absolute',
									top: '50%',
									left: '50%',
									transform: 'translate(-50%, -50%)',
									zIndex: 12,
								}}
							>
								<polygon
									points="1,1 13,1 7,6.5"
									fill="#ffffff"
									stroke="#ffffff"
									strokeWidth="1"
									strokeLinejoin="round"
									strokeLinecap="round"
								/>
							</svg>
						</div>
						
						<div style={{ position: 'absolute', top: 20, left: 56, zIndex: 10 }}>
							<Selector 
								text="all levels"
								label="attack"
								top={0}
								left={0}
								width={150}
								height={44}
								dropdownContainer={dropdownContainerRef.current}
							/>
						</div>
						
						<div style={{ position: 'absolute', top: 20, left: 219, zIndex: 10 }}>
							<Selector 
								text="all levels"
								label="defence"
								top={0}
								left={0}
								width={150}
								height={44}
								dropdownContainer={dropdownContainerRef.current}
							/>
						</div>
						
						<div style={{ position: 'absolute', top: 20, left: 382, zIndex: 10 }}>
							<Selector 
								text="all levels"
								label="role"
								top={0}
								left={0}
								width={150}
								height={44}
								dropdownContainer={dropdownContainerRef.current}
							/>
						</div>
					</div>
				</ScrollPanel>
			)}

		{/* Вертикальная скроллпанель для factions */}
		{activeTab === 'factions' && (
			<ScrollPanel 
				top={156} 
				left={16} 
				width={358}
				height={488}
				direction="vertical"
				noBorder={true}
				noBorderRadius={true}
			>
				{/* Невидимый элемент для определения высоты скроллируемого контента */}
				<div style={{ 
					position: 'relative',
					width: '100%', 
					height: 826, // 576 (top последней карточки) + 182 (высота карточки) + 10 (отступ снизу) + 58 (дополнительная прокрутка)
					pointerEvents: 'none',
				}} />
				
				{/* Карточки фракций */}
				<FactionCard
					top={0}
					name="Faction One"
					role="south faction"
					attack={1000}
					defence={800}
					topOffset={0}
					onJoinClick={handleJoinClick}
					onLeaveClick={handleLeaveClick}
					isJoined={joinedFactions.has("Faction One")}
					factionState={factionState}
					onBlockedClick={handleBlockedClick}
				/>
				
				<FactionCard
					top={192}
					name="Faction Two"
					role="east faction"
					attack={850}
					defence={700}
					onJoinClick={handleJoinClick}
					onLeaveClick={handleLeaveClick}
					isJoined={joinedFactions.has("Faction Two")}
					factionState={factionState}
					onBlockedClick={handleBlockedClick}
				/>
				
				<FactionCard
					top={384}
					name="Faction Three"
					role="west faction"
					attack={600}
					defence={550}
					onJoinClick={handleJoinClick}
					onLeaveClick={handleLeaveClick}
					isJoined={joinedFactions.has("Faction Three")}
					factionState={factionState}
					onBlockedClick={handleBlockedClick}
				/>
				
				<FactionCard
					top={576}
					name="Faction Four"
					role="north faction"
					attack={500}
					defence={450}
					onJoinClick={handleJoinClick}
					onLeaveClick={handleLeaveClick}
					isJoined={joinedFactions.has("Faction Four")}
					factionState={factionState}
					onBlockedClick={handleBlockedClick}
				/>
			</ScrollPanel>
			)}

		{/* Вертикальная скроллпанель - только для players */}
		{activeTab === 'players' && (
			<ScrollPanel 
				top={236} 
				left={16} 
				width={358}
				height={396}
				direction="vertical"
				noBorder={true}
				noBorderRadius={true}
			>
				{/* Невидимый элемент для определения высоты скроллируемого контента */}
				<div style={{ 
					position: 'relative',
					width: '100%', 
					height: 490, // 288 (top последней карточки) + 134 (высота карточки) + 10 (отступ снизу) + 58 (дополнительная прокрутка)
					pointerEvents: 'none',
				}} />
				
				{/* Карточки членов фракции */}
				<FactionListMemberCard
					top={0}
					badgeType="gold"
					avatar={top1Photo}
					name="Player One"
					role="Leader"
					level={99}
					status="Online"
					attack={1000}
					defence={800}
					contribution={5000}
					rank={1}
					onNavigate={() => {}}
					topOffset={0}
				/>
				
				<FactionListMemberCard
					top={144}
					badgeType="silver"
					avatar={top2Photo}
					name="Player Two"
					role="Officer"
					level={75}
					status="Offline"
					attack={850}
					defence={700}
					contribution={4200}
					rank={2}
					onNavigate={() => {}}
				/>
				
				<FactionListMemberCard
					top={288}
					badgeType="bronze"
					avatar={top3Photo}
					name="Player Three"
					role="Member"
					level={42}
					status="Offline"
					attack={600}
					defence={550}
					contribution={3100}
					rank={3}
					onNavigate={() => {}}
				/>
			</ScrollPanel>
			)}

	</div>
		
		{/* Контейнер для выпадающих окон - вынесен наружу основного контейнера */}
		<div 
			ref={dropdownContainerRef}
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '100%',
				pointerEvents: 'none', // Не блокируем клики на фон
				zIndex: 1100, // Выше всего контента экрана списка
			}}
		>
			{/* Выпадающие окна будут рендериться сюда через Portal */}
			<div style={{ position: 'relative', width: '100%', height: '100%' }} />
		</div>
		
		{/* Модалка Join Faction */}
		{showJoinFaction && (
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				zIndex: 1000,
			}}>
				<JoinFaction
					tile={{} as ApiTile}
					onClose={() => setShowJoinFaction(false)}
					role="viewer"
					navigate={() => {}}
					factionName={selectedFactionName}
					onConfirm={handleConfirmJoin}
				/>
			</div>
		)}
		
		{/* Модалка Leave Faction */}
		{showLeaveFaction && (
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				zIndex: 1000,
			}}>
				<LeaveFaction
					tile={{} as ApiTile}
					onClose={() => setShowLeaveFaction(false)}
					role="viewer"
					navigate={() => {}}
					factionName={selectedFactionName}
					onLeave={handleConfirmLeave}
				/>
			</div>
		)}
		
		{/* Уведомление о cooldown */}
		{showNotification && (() => {
			const styleByPhase = () => {
				const offsetPx = 35;
				
				switch (notificationPhase) {
					case 'hidden':
						return { top: '-150px', transition: 'top 200ms ease-in, opacity 200ms ease-in', opacity: 0 };
					case 'drop':
						return { top: `${offsetPx}px`, transition: 'top 500ms ease-in', opacity: 1 };
					case 'normal':
					default:
						return { top: '0px', transition: 'top 300ms ease-out', opacity: 1 };
				}
			};
			
			return (
				<div style={{
					position: 'absolute',
					left: '50%',
					transform: 'translateX(-195px)',
					zIndex: 2000,
					...styleByPhase(),
				}}>
					<Notification
						text="You will only be able to change your faction after 24 hours."
						palette="red"
						width={358}
						height={84}
					/>
				</div>
			);
		})()}
		</>
	);
}
