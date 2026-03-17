import type { ReactElement } from 'react';
import { useState, useRef, useEffect } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { fetchFactionsList } from '../../../api/map';
import {
	joinFaction,
	leaveFaction,
	getMyFaction,
	fetchFactionById,
	fetchFactionMembersById,
	type MyFactionResponse,
	type FactionResponse,
	type FactionMember,
} from '../../../api/fractions';
import { fetchAllUsers, type AdminUser } from '../../../api/game';
import { getWebSocket } from '../../../api/websocket';
import background from '../../../assets/main_menu/menu_background.png';
import type { Role } from '../../map/MapScreen';
import type { NavItemKey } from './widgets/MainMenuFooter';
import { addFontStyles } from '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { DonationThinText, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';
import { ScrollPanel, Selector, Button, MemberCardContainer, ButtonMaskOverlay, TabSwitcher, NotifyBanner } from '../../../shared/widgets';
import DonorCard from '../../../shared/widgets/DonorCard';
import SubmenuHeader from '../widgets/SubmenuHeader';
import type { UserProfile } from '../../../api/game';
import { useTranslation } from '../../../localization';
import top1Photo from '../../../assets/profile_photos/top1don.jpg';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import tilesIcon from '../../../assets/map/illustrations_webp/default_tiles/east_1.webp';
import coinIcon from '../../../assets/common/coin.png';
import defaultMineIcon from '../../../assets/map/illustrations_webp/mine_tiles/east/default_mine.webp';
import attackIcon from '../../../assets/common/attack.png';
import defenceIcon from '../../../assets/common/defend.png';
import JoinFaction from './submodals/JoinFaction';
import LeaveFaction from './submodals/LeaveFaction';
import PlayerModal from './submodals/PlayerModal';
import { useNavigation } from '../../../contexts/NavigationContext';
import { useUserProfile } from '../../../contexts/UserProfileContext';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

// Единая анимация гербов на карточках рейтинга:
// 0.6s пульс (1 -> 1.3 -> 1) + 2s пауза = 2.6s цикл.
const factionCrestPulseCss = `
@keyframes factionCrestPulse {
	0% { transform: scale(1); }
	11.54% { transform: scale(1.3); }  /* ~0.3s от 2.6s */
	23.08% { transform: scale(1); }    /* ~0.6s от 2.6s */
	100% { transform: scale(1); }      /* оставшееся время — пауза */
}
`;

if (typeof document !== 'undefined' && !document.getElementById('faction-crest-pulse-style')) {
	const style = document.createElement('style');
	style.id = 'faction-crest-pulse-style';
	style.textContent = factionCrestPulseCss;
	document.head.appendChild(style);
}

interface FactionListProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list') => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
	userProfile?: UserProfile | null;
}

// Компонент карточки фракции для вкладки FACTIONS
interface FactionCardProps {
	top: number;
	animationDelaySec?: number;
	name: string;
	avatarUrl?: string | null;
	role: string;
	attack: number;
	defence: number;
	gold_balance: number;
	topOffset?: number;
	onJoinClick: (factionName: string) => void;
	onLeaveClick: (factionName: string) => void;
	onInfoClick: () => void;
	isJoined: boolean;
	factionState: 'notinfraction' | 'infraction' | 'timeout';
	onBlockedClick: () => void;
}

const getMemberPhotoUrl = (photoUrl: string | null | undefined, fallback: string): string => {
	if (photoUrl && photoUrl.trim() !== '') {
		return photoUrl;
	}
	return fallback;
};

function FactionCard({
	top,
	animationDelaySec = 0,
	name,
	avatarUrl = null,
	role,
	attack,
	defence,
	gold_balance,
	topOffset = 0,
	onJoinClick,
	onLeaveClick,
	onInfoClick,
	isJoined,
	factionState,
	onBlockedClick
}: FactionCardProps): ReactElement {
	const { t } = useTranslation();
	
	return (
		<MemberCardContainer top={top} width={358} height={182}>
		{/* Верхний контейнер с гербом и данными фракции */}
		<div style={{
			position: 'absolute',
			top: 8 + topOffset,
			left: 12,
			width: 334,
			height: 56,
			background: 'transparent',
			border: 'none',
			borderRadius: 10,
			boxSizing: 'border-box',
			cursor: 'pointer',
		}}>
			{/* Изображение gerb */}
			<div
				style={{
					position: 'absolute',
					top: 2,
					left: 6,
					width: 39,
					height: 48,
					zIndex: 12,
					transform: 'scale(1.2)',
					transformOrigin: 'top left',
				}}
			>
				<div
					style={{
						position: 'absolute',
						inset: 0,
					transformOrigin: 'center',
					animation: 'factionCrestPulse 2.6s ease-in-out infinite',
					animationDelay: `${animationDelaySec}s`,
				}}
			>
				{avatarUrl && (
					<>
						<img
							src={avatarUrl}
							alt="Faction avatar"
							style={{
								position: 'absolute',
								top: 4,
								left: 2,
								width: 36,
								height: 36,
								objectFit: 'cover',
								zIndex: 3,
								pointerEvents: 'none',
								// Match the same mask idea as capital modal, but scaled for small crest.
								clipPath: 'polygon(0px 4px, 36px 4px, 36px 22px, 31px 22px, 31px 36px, 5px 36px, 5px 22px, 0px 22px)',
								WebkitClipPath: 'polygon(0px 4px, 36px 4px, 36px 22px, 31px 22px, 31px 36px, 5px 36px, 5px 22px, 0px 22px)',
							}}
						/>
					</>
				)}
				<img
					src={gerbIcon}
					alt="gerb"
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						zIndex: 5,
						pointerEvents: 'none',
					}}
				/>
				</div>
			</div>

			{/* Текст name - контур */}
			<div style={{
				...DonationThinText(),
				position: 'absolute',
				top: 6,
				left: 61,
				textTransform: 'none',
				fontSize: 16,
				letterSpacing: '1px',
				color: 'transparent',
				WebkitTextStroke: `1px ${colors.black}`,
			} as React.CSSProperties}>
				{name}
			</div>
			{/* Текст name - заливка */}
			<div style={{
				...DonationThinText(),
				position: 'absolute',
				top: 6,
				left: 61,
				textTransform: 'none',
				fontSize: 16,
				letterSpacing: '1px',
				color: colors.white,
				WebkitTextStroke: '0 transparent',
				textShadow: 'none',
			} as React.CSSProperties}>
				{name}
			</div>

			{/* Текст role - контур */}
			<div style={{
				...SmallCursiveSubTitle({}),
				position: 'absolute',
				top: 22,
				left: 61,
				fontSize: 14,
				letterSpacing: '1px',
				color: 'transparent',
				WebkitTextStroke: `1px ${colors.black}`,
			} as React.CSSProperties}>
				{role}
			</div>
			{/* Текст role - заливка */}
			<div style={{
				...SmallCursiveSubTitle({}),
				position: 'absolute',
				top: 22,
				left: 61,
				fontSize: 14,
				letterSpacing: '1px',
				WebkitTextStroke: '0 transparent',
				textShadow: 'none',
			} as React.CSSProperties}>
				{role}
			</div>
			<button
				type="button"
				onClick={onInfoClick}
				style={{
					position: 'absolute',
					inset: 0,
					background: 'transparent',
					border: 'none',
					padding: 0,
					margin: 0,
					cursor: 'pointer',
				}}
				aria-label={`Open faction modal for ${name}`}
			/>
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
			width: 110,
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
					{Math.floor(attack)}
				</div>
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 0,
					left: 0,
					fontSize: 16
				} as React.CSSProperties}>
					{Math.floor(attack)}
				</div>
			</div>
		</div>
		
		{/* Средний прямоугольник - Mine */}
		<div style={{
			position: 'absolute',
			bottom: 0,
			left: 111,
			width: 112,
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
					{Math.floor(defence)}
				</div>
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 0,
					left: 0,
					fontSize: 16
				} as React.CSSProperties}>
					{Math.floor(defence)}
				</div>
			</div>
		</div>
		
		{/* Правый прямоугольник - Coin */}
		<div style={{
			position: 'absolute',
			bottom: 0,
			left: 224,
			width: 110,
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
		<img src={coinIcon} alt="coin" style={{
			width: 20,
			height: 20,
			transform: 'scaleX(-1)'
		}} />
		<div style={{ position: 'relative' }}>
			<div style={{
				...MediumValueTextStroke(),
				fontSize: 16
			} as React.CSSProperties}>
				{Math.floor(gold_balance)}
			</div>
			<div style={{
				...MediumValueTextFill(),
				position: 'absolute',
				top: 0,
				left: 0,
				fontSize: 16
			} as React.CSSProperties}>
				{Math.floor(gold_balance)}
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
				text={isJoined ? t('footer_menu/faction/factions/leave') : t('footer_menu/faction/factions/join')}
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
	gold: number;
	contribution: number;
	rank: number;
	onNavigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction') => void;
	onClick?: () => void;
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
	gold,
	rank,
	onClick,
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
					gradient: colors.blue_grad_medium, // Синий вместо зеленого
					solid: colors.blue_grad_medium
				};
		}
	};

	const badgeColors = getBadgeColors();
	const effectiveTop = onClick ? 0 : top;

	const cardContent = (
		<MemberCardContainer top={effectiveTop} width={358} height={height}>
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
					color: colors.white,
					WebkitTextStroke: `1px ${colors.black}`, // Черная обводка 1px
					textStroke: `1px ${colors.black}`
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
		color: colors.white,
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
			{/* Левый прямоугольник - Attack */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				width: 110,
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
						{Math.floor(attack)}
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						{Math.floor(attack)}
					</div>
				</div>
			</div>
			
			{/* Средний прямоугольник - Defence */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 111,
				width: 112,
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
						{Math.floor(defence)}
					</div>
					{/* Заливка текста */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
						fontSize: 16
					} as React.CSSProperties}>
						{Math.floor(defence)}
					</div>
				</div>
			</div>
			
		{/* Правый прямоугольник - Gold */}
		<div style={{
			position: 'absolute',
			bottom: 0,
			left: 224,
			width: 110,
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
			<img src={coinIcon} alt="gold" style={{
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
					{Math.floor(gold)}
				</div>
				{/* Заливка текста */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 0,
					left: 0,
					fontSize: 16
				} as React.CSSProperties}>
					{Math.floor(gold)}
				</div>
			</div>
		</div>
		</div>
		</MemberCardContainer>
	);

	return onClick ? (
		<div
			onClick={onClick}
			style={{ position: 'absolute', top, left: 0, width: 358, height, cursor: 'pointer' }}
		>
			{cardContent}
		</div>
	) : (
		cardContent
	);
}

export default function FactionList({ userProfile, navigate }: FactionListProps): ReactElement {
	const PLAYERS_BATCH_SIZE = 20;
	const PLAYERS_SEARCH_HEIGHT = 44;
	const PLAYERS_SEARCH_GAP = 8;
	const PLAYERS_LIST_TOP_OFFSET = PLAYERS_SEARCH_HEIGHT + PLAYERS_SEARCH_GAP;
	
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const { flashNotification, setFlashNotification } = useNavigation();
	const { refetchFactionStatus } = useUserProfile();

	// Flash-уведомление должно быть одноразовым:
	// - авто-скрытие через небольшой таймаут
	// - очистка при уходе с экрана фракций, чтобы оно не всплывало снова при возврате
	useEffect(() => {
		if (!flashNotification) return;
		const id = window.setTimeout(() => setFlashNotification(null), 2500);
		return () => window.clearTimeout(id);
	}, [flashNotification, setFlashNotification]);

	useEffect(() => {
		return () => {
			setFlashNotification(null);
		};
	}, [setFlashNotification]);
	
	// Состояние для переключения между FACTIONS и PLAYERS
	const [activeTab, setActiveTab] = useState<'factions' | 'players'>('factions');
	
	// Состояние для поиска фракций
	const [factionSearchQuery, setFactionSearchQuery] = useState('');
	const [playersSearchQuery, setPlayersSearchQuery] = useState('');
	

	// Центрирование панелей на широком экране
	const PANEL_WIDTH = 358;
	const [panelLeft, setPanelLeft] = useState<number>(16);
	useEffect(() => {
		const updateLeft = () => {
			const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
			const centeredLeft = Math.max(16, Math.floor((vw - PANEL_WIDTH) / 2));
			setPanelLeft(centeredLeft);
		};
		updateLeft();
		window.addEventListener('resize', updateLeft);
		return () => window.removeEventListener('resize', updateLeft);
	}, []);
	
	// Состояние для реальных данных фракций
	const [factions, setFactions] = useState<FactionListItem[]>([]);
	const [factionAvatarsById, setFactionAvatarsById] = useState<Record<string, string | null>>({});
	const [isLoadingFactions, setIsLoadingFactions] = useState(true);
	const [factionsError, setFactionsError] = useState<string | null>(null);
	
	// Состояние для фракции пользователя
	const [myFaction, setMyFaction] = useState<MyFactionResponse | null>(null);
	const [_isLoadingMyFaction, setIsLoadingMyFaction] = useState(true);
	
	// Состояние для реальных данных пользователей
	const [users, setUsers] = useState<AdminUser[]>([]);
	const [isLoadingUsers, setIsLoadingUsers] = useState(false);
	const [usersError, setUsersError] = useState<string | null>(null);
	const [visiblePlayersCount, setVisiblePlayersCount] = useState(PLAYERS_BATCH_SIZE);
	const [playersScrollTop, setPlayersScrollTop] = useState(0);
	const [isScrollTopButtonMounted, setIsScrollTopButtonMounted] = useState(false);
	const [isScrollTopButtonVisible, setIsScrollTopButtonVisible] = useState(false);
	const [isScrollTopButtonSuppressed, setIsScrollTopButtonSuppressed] = useState(false);
	const [isScrollTopIconSpinning, setIsScrollTopIconSpinning] = useState(false);
	const previousPlayersScrollTopRef = useRef(0);
	
	// Состояния для фильтров пользователей
	const [attackFilter, setAttackFilter] = useState<string>(t('footer_menu/faction/players/filters/attack/all_levels'));
	const [defenseFilter, setDefenseFilter] = useState<string>(t('footer_menu/faction/players/filters/defence/all_levels'));
	const [roleFilter, setRoleFilter] = useState<string>(t('footer_menu/faction/players/filters/role/all'));

	// Сбрасываем фильтры при смене языка, чтобы значения соответствовали текущим переводам
	useEffect(() => {
		setAttackFilter(t('footer_menu/faction/players/filters/attack/all_levels'));
		setDefenseFilter(t('footer_menu/faction/players/filters/defence/all_levels'));
		setRoleFilter(t('footer_menu/faction/players/filters/role/all'));
	}, [language, t]);
	
	// Очищаем поисковый запрос при переключении вкладок
	useEffect(() => {
		setFactionSearchQuery('');
		setPlayersSearchQuery('');
	}, [activeTab]);
	
	// Состояние для отображения модалки Join Faction
	const [showJoinFaction, setShowJoinFaction] = useState(false);
	const [selectedFactionName, setSelectedFactionName] = useState('');
	
	// Состояние для отображения модалки Leave Faction
	const [showLeaveFaction, setShowLeaveFaction] = useState(false);
	const [showFactionInfoModal, setShowFactionInfoModal] = useState(false);
	const [selectedFactionInfo, setSelectedFactionInfo] = useState<FactionListItem | null>(null);
	const [selectedFactionDetails, setSelectedFactionDetails] = useState<FactionResponse | null>(null);
	const [selectedFactionMembers, setSelectedFactionMembers] = useState<FactionMember[]>([]);
	const [selectedFactionMembersTotal, setSelectedFactionMembersTotal] = useState(0);
	const [isFactionInfoMembersExpanded, setIsFactionInfoMembersExpanded] = useState(false);
	const [isFactionInfoLoading, setIsFactionInfoLoading] = useState(false);
	
	// Состояние для отслеживания вступивших фракций
	const [joinedFactions, setJoinedFactions] = useState<Set<string>>(new Set());
	
	// Состояние для уведомления о результате Join
	const [joinNotification, setJoinNotification] = useState<{ text: string; palette: 'green' | 'red' } | null>(null);
	
	// Состояния фракций: notinfraction, infraction, timeout
	type FactionState = 'notinfraction' | 'infraction' | 'timeout';
	const [factionState, setFactionState] = useState<FactionState>('notinfraction');
	
	// Состояние для отображения уведомления
	const [showNotification, setShowNotification] = useState(false);

	// Состояние для модалки статистики игрока
	const [selectedPlayer, setSelectedPlayer] = useState<AdminUser | null>(null);
	
	// Ref для таймера cooldown
	const cooldownTimerRef = useRef<number | null>(null);
	
	// Ref для контейнера выпадающих окон
	const dropdownContainerRef = useRef<HTMLDivElement>(null);
	const playersScrollPanelRef = useRef<HTMLDivElement>(null);
	
	// Загрузка фракции пользователя при монтировании
	useEffect(() => {
		const loadMyFaction = async () => {
			try {
				// console.log('🔍 Loading user faction...');
				const myFactionData = await getMyFaction();
				
				if (myFactionData) {
					// console.log('✅ User faction loaded:', myFactionData);
					setMyFaction(myFactionData);
					setFactionState('infraction'); // Пользователь в фракции
					
					// Добавляем фракцию пользователя в joinedFactions
					setJoinedFactions(new Set([myFactionData.name]));
				} else {
					// console.log('ℹ️ User is not in any faction');
					setMyFaction(null);
					setFactionState('notinfraction');
				}
			} catch (error) {
				console.error('❌ Failed to load user faction:', error);
				setMyFaction(null);
				setFactionState('notinfraction');
			} finally {
				setIsLoadingMyFaction(false);
			}
		};
		
		loadMyFaction();
	}, []);
	
	// Логируем текущую фракцию пользователя для отладки
	useEffect(() => {
		if (myFaction) {
			// console.log(`👤 User is in faction: ${myFaction.name} (${myFaction.id})`);
		}
	}, [myFaction]);
	
	// Загрузка фракций при монтировании компонента
	useEffect(() => {
		const loadFactions = async () => {
			try {
				setIsLoadingFactions(true);
				setFactionsError(null);
				// console.log('📊 Loading factions list...');
				
				const factionsData = await fetchFactionsList();
				// console.log('✅ Factions loaded:', factionsData);
				
				// Сортируем фракции по количеству тайлов (от большего к меньшему)
				const sortedFactions = [...factionsData.factions].sort((a, b) => {
					const aTiles = a.tiles?.length || 0;
					const bTiles = b.tiles?.length || 0;
					return bTiles - aTiles;
				});
				
			setFactions(sortedFactions);
		} catch (error) {
			console.error('❌ Failed to load factions:', error);
			setFactionsError(t('footer_menu/faction/factions/failed_load'));
		} finally {
				setIsLoadingFactions(false);
			}
		};
		
		loadFactions();
	}, []);

	// В list/detailed может отсутствовать avatar_url.
	// Подгружаем недостающие аватары тем же источником, что и модалка фракции.
	useEffect(() => {
		if (factions.length === 0) return;

		const missingAvatarFactionIds = factions
			.filter((faction) => !faction.avatar_url && !(faction.id in factionAvatarsById))
			.map((faction) => faction.id);

		if (missingAvatarFactionIds.length === 0) return;

		let cancelled = false;

		const loadMissingAvatars = async () => {
			const settled = await Promise.allSettled(
				missingAvatarFactionIds.map(async (factionId) => {
					const details = await fetchFactionById(factionId);
					return { factionId, avatarUrl: details.avatar_url ?? null };
				})
			);

			if (cancelled) return;

			setFactionAvatarsById((prev) => {
				const next = { ...prev };
				for (const item of settled) {
					if (item.status === 'fulfilled') {
						next[item.value.factionId] = item.value.avatarUrl;
					}
				}
				return next;
			});
		};

		loadMissingAvatars().catch((error) => {
			console.error('❌ Failed to load fallback faction avatars:', error);
		});

		return () => {
			cancelled = true;
		};
	}, [factions, factionAvatarsById]);
	
	// Загрузка пользователей при переключении на вкладку PLAYERS
	useEffect(() => {
		if (activeTab === 'players' && users.length === 0) {
			const loadUsers = async () => {
				try {
					setIsLoadingUsers(true);
					setUsersError(null);
					// console.log('👥 Loading users list...');
					
					const usersData = await fetchAllUsers();
					// console.log('✅ Users loaded:', usersData);
					
					// Сортируем пользователей по атаке (от большего к меньшему)
					const sortedUsers = [...usersData.users].sort((a, b) => b.attack - a.attack);
					
					setUsers(sortedUsers);
			} catch (error) {
				console.error('❌ Failed to load users:', error);
				setUsersError(t('footer_menu/faction/players/failed_load'));
			} finally {
					setIsLoadingUsers(false);
				}
			};
			
			loadUsers();
		}
	}, [activeTab, users.length]);
	
	// Варианты для фильтров
	const attackOptions = [
		t('footer_menu/faction/players/filters/attack/all_levels'),
		t('footer_menu/faction/players/filters/attack/low'),
		t('footer_menu/faction/players/filters/attack/medium'),
		t('footer_menu/faction/players/filters/attack/high'),
		t('footer_menu/faction/players/filters/attack/ultra')
	];
	const defenseOptions = [
		t('footer_menu/faction/players/filters/defence/all_levels'),
		t('footer_menu/faction/players/filters/defence/low'),
		t('footer_menu/faction/players/filters/defence/medium'),
		t('footer_menu/faction/players/filters/defence/high'),
		t('footer_menu/faction/players/filters/defence/ultra')
	];
	const roleOptions = [
		t('footer_menu/faction/players/filters/role/all'),
		t('footer_menu/faction/players/filters/role/rookie'),
		t('footer_menu/faction/players/filters/role/veteran'),
		t('footer_menu/faction/players/filters/role/elite'),
		t('footer_menu/faction/players/filters/role/master'),
		t('footer_menu/faction/players/filters/role/legend'),
		t('footer_menu/faction/players/filters/role/streamer')
	];
	
	// Функция фильтрации пользователей
	const getFilteredUsers = (): AdminUser[] => {
		let filtered = [...users];
		
		// Фильтр по атаке
		if (attackFilter !== t('footer_menu/faction/players/filters/attack/all_levels')) {
			filtered = filtered.filter(user => {
				const attack = user.attack;
				switch (attackFilter) {
					case t('footer_menu/faction/players/filters/attack/low'):
						return attack >= 1 && attack <= 50;
					case t('footer_menu/faction/players/filters/attack/medium'):
						return attack >= 51 && attack <= 500;
					case t('footer_menu/faction/players/filters/attack/high'):
						return attack >= 501 && attack <= 1000;
					case t('footer_menu/faction/players/filters/attack/ultra'):
						return attack >= 1001;
					default:
						return true;
				}
			});
		}
		
		// Фильтр по защите
		if (defenseFilter !== t('footer_menu/faction/players/filters/defence/all_levels')) {
			filtered = filtered.filter(user => {
				const defense = user.defense;
				switch (defenseFilter) {
					case t('footer_menu/faction/players/filters/defence/low'):
						return defense >= 1 && defense <= 50;
					case t('footer_menu/faction/players/filters/defence/medium'):
						return defense >= 51 && defense <= 500;
					case t('footer_menu/faction/players/filters/defence/high'):
						return defense >= 501 && defense <= 1000;
					case t('footer_menu/faction/players/filters/defence/ultra'):
						return defense >= 1001;
					default:
						return true;
				}
			});
		}
		
		// Фильтр по роли
		if (roleFilter !== t('footer_menu/faction/players/filters/role/all')) {
			filtered = filtered.filter(user => {
				if (roleFilter === t('footer_menu/faction/players/filters/role/streamer')) {
					return user.is_streamer === true;
				} else {
					// Стримеры не должны попадать в другие ранги
					// Получаем английское значение роли для сравнения
					const roleMap: { [key: string]: string } = {
						[t('footer_menu/faction/players/filters/role/rookie')]: 'ROOKIE',
						[t('footer_menu/faction/players/filters/role/veteran')]: 'VETERAN',
						[t('footer_menu/faction/players/filters/role/elite')]: 'ELITE',
						[t('footer_menu/faction/players/filters/role/master')]: 'MASTER',
						[t('footer_menu/faction/players/filters/role/legend')]: 'LEGEND'
					};
					return !user.is_streamer && user.rank === roleMap[roleFilter];
				}
			});
		}

		// Поиск по игрокам (применяется ко всему списку до пагинации)
		if (playersSearchQuery.trim()) {
			const query = playersSearchQuery.toLowerCase().trim();
			filtered = filtered.filter(user =>
				(user.first_name || '').toLowerCase().includes(query)
			);
		}
		
		return filtered;
	};
	
	// Получаем отфильтрованных пользователей
	const filteredUsers = getFilteredUsers();
	const visibleUsers = filteredUsers.slice(0, visiblePlayersCount);
	const hasMorePlayersToRender = visibleUsers.length < filteredUsers.length;
	const shouldShowScrollTopButton = !isScrollTopButtonSuppressed && playersScrollTop > PLAYERS_LIST_TOP_OFFSET + 10 * 144;

	useEffect(() => {
		if (activeTab !== 'players') {
			setIsScrollTopButtonVisible(false);
			setIsScrollTopButtonMounted(false);
			return;
		}
		if (shouldShowScrollTopButton) {
			setIsScrollTopButtonMounted(true);
			setIsScrollTopButtonVisible(true);
			return;
		}
		if (isScrollTopButtonMounted) {
			setIsScrollTopButtonVisible(false);
		}
	}, [activeTab, shouldShowScrollTopButton, isScrollTopButtonMounted]);

	useEffect(() => {
		setVisiblePlayersCount(PLAYERS_BATCH_SIZE);
		setPlayersScrollTop(0);
		setIsScrollTopButtonSuppressed(false);
		previousPlayersScrollTopRef.current = 0;
	}, [activeTab, attackFilter, defenseFilter, roleFilter, playersSearchQuery]);
	
	// Функция фильтрации фракций по поисковому запросу
	const getFilteredFactions = (): FactionListItem[] => {
		if (!factionSearchQuery.trim()) {
			return factions; // Если запрос пустой, возвращаем все фракции
		}
		
		const query = factionSearchQuery.toLowerCase().trim();
		return factions.filter(faction => 
			faction.name.toLowerCase().includes(query) ||
			faction.owner_name.toLowerCase().includes(query)
		);
	};
	
	// Получаем отфильтрованные фракции
	const filteredFactions = getFilteredFactions();
	const selectedFactionDisplayName = selectedFactionDetails?.name || selectedFactionInfo?.name || '';
	const selectedFactionOwnerName = selectedFactionDetails?.owner_name || selectedFactionInfo?.owner_name || 'Unknown';
	const selectedFactionCellsCount = selectedFactionDetails?.total_tiles ?? selectedFactionInfo?.tiles?.length ?? 0;
	const selectedFactionMinesCount = selectedFactionInfo?.mines?.length ?? 0;
	const selectedFactionAttackValue = selectedFactionDetails?.attack ?? selectedFactionCellsCount;
	const selectedFactionDefenceValue = selectedFactionDetails?.defense ?? selectedFactionMinesCount;
	const selectedFactionParticipantsText = `${selectedFactionMembersTotal || 0}/100`;
	const currentFactionId = (() => {
		try {
			return localStorage.getItem('fraction_id');
		} catch {
			return null;
		}
	})();
	const isSelectedMyFaction = Boolean(selectedFactionInfo?.id && currentFactionId && selectedFactionInfo.id === currentFactionId);
	const selectedFactionCapitalZone = (
		(selectedFactionInfo as any)?.capital?.zone ??
		(selectedFactionInfo as any)?.capital_zone ??
		(selectedFactionInfo as any)?.zone ??
		(selectedFactionInfo as any)?.tiles?.find?.((tile: any) => tile?.id === (selectedFactionInfo as any)?.capital?.id)?.zone ??
		(selectedFactionDetails as any)?.tiles?.find?.((tile: any) => tile?.id === selectedFactionDetails?.capital_tile_id)?.zone
	) as 'NORTH' | 'EAST' | 'SOUTH' | 'WEST' | undefined;
	const selectedFactionTerritoryValue = selectedFactionCapitalZone
		? getLocalizedZone(selectedFactionCapitalZone, t)
		: (selectedFactionInfo?.capital ? `${selectedFactionInfo.capital.x}:${selectedFactionInfo.capital.y}` : '-');
	const selectedFactionLevelValue = '1';
	const selectedFactionTreasuryText = t('map/faction/treasury', { amount: selectedFactionDetails?.gold_balance ?? selectedFactionInfo?.gold_balance ?? 0 });
	const selectedFactionAvatarUrl = selectedFactionDetails?.avatar_url ?? selectedFactionInfo?.avatar_url ?? null;

	useEffect(() => {
		if (!showFactionInfoModal || !selectedFactionInfo?.id) return;

		const abort = new AbortController();
		setIsFactionInfoLoading(true);

		Promise.all([
			fetchFactionById(selectedFactionInfo.id, abort.signal),
			fetchFactionMembersById(selectedFactionInfo.id, 10, 0, abort.signal),
		])
			.then(([details, membersResponse]) => {
				setSelectedFactionDetails(details);
				setSelectedFactionMembers(membersResponse.members || []);
				setSelectedFactionMembersTotal(membersResponse.total || 0);
			})
			.catch((error) => {
				console.error('❌ Failed to load faction info modal data:', error);
				setSelectedFactionDetails(null);
				setSelectedFactionMembers([]);
				setSelectedFactionMembersTotal(0);
			})
			.finally(() => {
				setIsFactionInfoLoading(false);
			});

		return () => abort.abort();
	}, [showFactionInfoModal, selectedFactionInfo?.id]);
	
	// Очистка таймера при размонтировании
	useEffect(() => {
		return () => {
			if (cooldownTimerRef.current) {
				clearTimeout(cooldownTimerRef.current);
			}
		};
	}, []);
	
	

	// Обработчик клика на кнопку Join
	const handleJoinClick = async (factionName: string, factionId: string) => {
		try {
			// console.log(`🤝 Attempting to join faction: ${factionName} (${factionId})`);
			
			// Отправляем запрос к API
			const response = await joinFaction(factionId);
			
			// console.log('📊 Join response:', response);
			
		if (response.success) {
			// Успешное вступление - перезагружаем фракцию пользователя
			const myFactionData = await getMyFaction();
			setMyFaction(myFactionData);
			
			// Обновляем fraction_id в localStorage
			if (myFactionData) {
				localStorage.setItem('fraction_id', myFactionData.id);
				// console.log(`✅ Updated fraction_id in localStorage: ${myFactionData.id}`);
			}
			
			setJoinedFactions(new Set([factionName]));
			setFactionState('infraction');
			
		// Переподключаем WebSocket для получения событий новой фракции
		// console.log('🔌 Reconnecting WebSocket after joining faction...');
		const ws = getWebSocket();
		ws.reconnect();
		
		// Обновляем статус фракции в глобальном контексте
		refetchFactionStatus();
		
		// console.log('🎉 Setting joinNotification (success):', response.message);
		setJoinNotification({
			text: response.message || t('footer_menu/faction/notifications/join_success'),
			palette: 'green'
		});
		} else {
			// Ошибка вступления
			// console.log('❌ Setting joinNotification (error):', response.message);
			setJoinNotification({
				text: response.message || t('footer_menu/faction/notifications/join_failed'),
				palette: 'red'
			});
		}
	} catch (error: any) {
		console.error('❌ Error joining faction:', error);
		// console.log('❌ Setting joinNotification (exception):', error?.message);
		setJoinNotification({
			text: error?.message || t('footer_menu/faction/notifications/join_failed'),
			palette: 'red'
		});
	}
	};
	
	// Обработчик клика на кнопку Leave
	const handleLeaveClick = (factionName: string) => {
		setSelectedFactionName(factionName);
		setShowLeaveFaction(true);
	};
	
	// Обработчик подтверждения вступления (старый, для модалки)
	const handleConfirmJoin = () => {
		setJoinedFactions(prev => new Set(prev).add(selectedFactionName));
		setShowJoinFaction(false);
		setFactionState('infraction');
	};
	
	// Обработчик подтверждения выхода
	const handleConfirmLeave = async () => {
		try {
			// console.log('👋 Attempting to leave faction...');
			
			// Отправляем запрос к API
			const response = await leaveFaction();
			
			// console.log('📊 Leave response:', response);
			
		if (response.success) {
			// Успешный выход из фракции
			setMyFaction(null);
			setJoinedFactions(new Set());
			setShowLeaveFaction(false);
			setFactionState('notinfraction'); // Разрешаем нажатие кнопок join
			
			// Очищаем fraction_id из localStorage
			localStorage.removeItem('fraction_id');
			// console.log('🗑️ Removed fraction_id from localStorage');
			
		// Переподключаем WebSocket после выхода из фракции
		// console.log('🔌 Reconnecting WebSocket after leaving faction...');
		const ws = getWebSocket();
		ws.reconnect();
		
		// Обновляем статус фракции в глобальном контексте
		refetchFactionStatus();
		
		// Показываем зеленое уведомление
		// console.log('🎉 Setting joinNotification (leave success):', response.message);
		setJoinNotification({
			text: response.message || t('footer_menu/faction/notifications/leave_success'),
			palette: 'green'
		});
			} else {
				// Ошибка при выходе
				setShowLeaveFaction(false);
				// console.log('❌ Setting joinNotification (leave error):', response.message);
			setJoinNotification({
				text: response.message || t('footer_menu/faction/notifications/leave_failed'),
				palette: 'red'
			});
		}
	} catch (error: any) {
		console.error('❌ Error leaving faction:', error);
		setShowLeaveFaction(false);
		// console.log('❌ Setting joinNotification (leave exception):', error?.message);
		setJoinNotification({
			text: error?.message || t('footer_menu/faction/notifications/leave_failed'),
			palette: 'red'
		});
	}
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

	<div style={{
		position: 'fixed',
		top: 'calc(122px + var(--safe-area-top))',
		left: 0,
		right: 0,
		bottom: 94, // место под нижний футер (60px) + фоновый блок (34px)
		width: '100vw',
		background: colors.blue_dark_container,
		display: 'flex',
		flexDirection: 'column',
		zIndex: 60,
		overflow: 'hidden',
		borderRadius: '10px 10px 0 0',
	}}>
				<SubmenuHeader title={t('footer_menu/faction/title')} />

		{/* Панель ввода для фильтров фракций */}
		{activeTab === 'factions' && (
			<div style={{
				position: 'absolute',
				top: 140,
				left: panelLeft,
				width: 356,
				height: 44,
				background: 'linear-gradient(180deg, rgba(4, 54, 144, 1) 0%, rgba(5, 61, 164, 1) 100%)',
				border: `1px solid ${colors.black}`,
				borderRadius: 12,
				boxShadow: 'inset 0px 3px 0px 0px rgba(0, 0, 0, 0.25)',
				display: 'flex',
				alignItems: 'center',
				padding: '0 12px',
				zIndex: 5,
			}}>
				<input
					type="text"
					placeholder={t('footer_menu/faction/factions/search_placeholder')}
					className="faction-search-input"
					value={factionSearchQuery}
					onChange={(e) => setFactionSearchQuery(e.target.value)}
					style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '14px',
						lineHeight: '20px',
						color: colors.white,
						textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
						backgroundColor: 'transparent',
						border: 'none',
						outline: 'none',
						width: '100%',
					}}
				/>
			</div>
		)}

		{/* Переключатель FACTIONS/PLAYERS */}
		<div style={{
			position: 'absolute',
			top: 88,
			left: panelLeft,
			zIndex: 10,
		}}>
					<TabSwitcher
				width={358}
				height={44}
				leftLabel={t('footer_menu/faction/tabs/factions')}
				rightLabel={t('footer_menu/faction/tabs/players')}
				leftWidth={175}
				rightWidth={205}
				activeTab={activeTab === 'factions' ? 'left' : 'right'}
				onTabChange={(tab) => setActiveTab(tab === 'left' ? 'factions' : 'players')}
			/>
		</div>

			{/* Горизонтальная скроллпанель с селекторами - только для players */}
			{activeTab === 'players' && (
			<ScrollPanel
				top={140}
				left={panelLeft}
				width={PANEL_WIDTH}
					height={74}
					direction="horizontal"
					noBorder={true}
					noTopBorderRadius={true}
					onWheel={handleWheel}
				>
					<div style={{ 
						position: 'relative',
						minWidth: 548, // 382 (left последнего селектора) + 150 (width селектора) + 16 (отступ справа) = 548
						width: 'max-content',
						height: '100%'
					}}>
						<Selector 
							text={attackFilter}
							label="ATTACK"
							top={16}
							left={0}
							width={163}
							height={44}
							options={attackOptions}
							onChange={(value: string) => {
								// console.log('🎯 Attack filter changed:', value);
								setAttackFilter(value);
							}}
							dropdownContainer={dropdownContainerRef.current}
						/>
						
						<Selector 
							text={defenseFilter}
							label="DEFENCE"
							top={16}
							left={177}
							width={163}
							height={44}
							options={defenseOptions}
							onChange={(value: string) => {
								// console.log('🛡️ Defense filter changed:', value);
								setDefenseFilter(value);
							}}
							dropdownContainer={dropdownContainerRef.current}
						/>
						
						<Selector 
							text={roleFilter}
							label="ROLE"
							top={16}
							left={354}
							width={163}
							height={44}
							options={roleOptions}
							onChange={(value: string) => {
								// console.log('👤 Role filter changed:', value);
								setRoleFilter(value);
							}}
							dropdownContainer={dropdownContainerRef.current}
						/>
					</div>
				</ScrollPanel>
			)}


		{/* Вертикальная скроллпанель для factions */}
		<style>{`
			.factions-scroll-panel::-webkit-scrollbar { display: none; }
			.scroll-panel::-webkit-scrollbar { display: none; }
			@keyframes playersScrollTopButtonEnter {
				0% { transform: scale(0); }
				70% { transform: scale(1.3); }
				100% { transform: scale(1); }
			}
			@keyframes playersScrollTopButtonExit {
				0% { transform: scale(1); }
				40% { transform: scale(1.3); }
				100% { transform: scale(0); }
			}
			@keyframes playersScrollTopIconSpin {
				0% { transform: translate(-50%, -50%) rotate(180deg); }
				100% { transform: translate(-50%, -50%) rotate(540deg); }
			}
			@keyframes playersScrollTopIconAppearSpin {
				0% { transform: translate(-50%, -50%) rotate(180deg); }
				100% { transform: translate(-50%, -50%) rotate(-180deg); }
			}
			.players-scroll-top-button--enter {
				animation: playersScrollTopButtonEnter 260ms ease-out forwards;
			}
			.players-scroll-top-button--exit {
				animation: playersScrollTopButtonExit 240ms ease-in forwards;
			}
			.players-scroll-top-icon--spin {
				animation: playersScrollTopIconSpin 420ms ease-in-out;
			}
			.players-scroll-top-icon--appear-spin {
				animation: playersScrollTopIconAppearSpin 420ms ease-in-out;
			}
			.faction-search-input::placeholder {
				color: rgba(255, 255, 255, 0.45);
				opacity: 1;
			}
			.faction-search-input::-webkit-input-placeholder {
				color: rgba(255, 255, 255, 0.45);
				opacity: 1;
			}
			.faction-search-input::-moz-placeholder {
				color: rgba(255, 255, 255, 0.45);
				opacity: 1;
			}
			.faction-search-input:-ms-input-placeholder {
				color: rgba(255, 255, 255, 0.45);
				opacity: 1;
			}
		`}</style>
	{activeTab === 'factions' && (
		<div
			className="factions-scroll-panel"
			style={{
				position: 'absolute',
				top: 192,
				left: panelLeft,
				width: PANEL_WIDTH,
				bottom: myFaction ? 0 : 80, // если в фракции - до низа, если нет - над кнопкой создания
				overflowY: 'auto',
				overflowX: 'hidden',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none',
				zIndex: 10,
			} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
			>
				{isLoadingFactions ? (
					// Индикатор загрузки
					<div style={{
						position: 'absolute',
						top: 200,
						left: '50%',
						transform: 'translateX(-50%)',
						color: colors.white,
						fontSize: 16,
						fontFamily: 'Bowlby One SC',
					}}>
						{t('footer_menu/faction/factions/loading')}
					</div>
				) : factionsError ? (
					// Сообщение об ошибке
					<div style={{
						position: 'absolute',
						top: 200,
						left: '50%',
						transform: 'translateX(-50%)',
						color: colors.red,
						fontSize: 16,
						fontFamily: 'Bowlby One SC',
						textAlign: 'center',
						padding: '0 20px',
					}}>
						{factionsError}
					</div>
				) : filteredFactions.length === 0 ? (
					// Сообщение, если поиск не дал результатов
					<div style={{
						position: 'absolute',
						top: 200,
						left: '50%',
						transform: 'translateX(-50%)',
						color: colors.white,
						fontSize: 16,
						fontFamily: 'Bowlby One SC',
						textAlign: 'center',
						padding: '0 20px',
					}}>
			{t('footer_menu/faction/factions/no_factions_found')}
				</div>
			) : (
				<div style={{ position: 'relative', width: '100%', height: filteredFactions.length * 192 + 12 }}>
					{/* Карточки фракций из API (отфильтрованные) */}
					{filteredFactions.map((faction, index) => (
						<FactionCard
						key={faction.id}
						top={index * 192}
						animationDelaySec={(index % 10) * 0.2}
						name={faction.name}
						avatarUrl={faction.avatar_url ?? factionAvatarsById[faction.id] ?? null}
						role={`${t('footer_menu/faction/factions/leader')} ${faction.owner_name}`}
						attack={faction.tiles?.length || 0}
						defence={faction.mines?.length || 0}
						gold_balance={faction.gold_balance || 0}
						topOffset={0}
						onJoinClick={(name) => handleJoinClick(name, faction.id)}
						onLeaveClick={handleLeaveClick}
						onInfoClick={() => {
							setSelectedFactionInfo(faction);
							setSelectedFactionDetails(null);
							setSelectedFactionMembers([]);
							setSelectedFactionMembersTotal(0);
							setIsFactionInfoMembersExpanded(false);
							setShowFactionInfoModal(true);
						}}
						isJoined={joinedFactions.has(faction.name)}
						factionState={factionState}
						onBlockedClick={handleBlockedClick}
						/>
					))}
				</div>
			)}
			</div>
			)}

	{/* Вертикальная скроллпанель - только для players */}
	{activeTab === 'players' && (
		<div
			style={{
				position: 'absolute',
				top: 216,
				left: panelLeft,
				right: panelLeft,
				bottom: 0,
			}}
		>
		<div 
			className="scroll-panel"
			ref={playersScrollPanelRef}
			onScroll={(e) => {
				const target = e.currentTarget;
				const currentScrollTop = target.scrollTop;
				// После клика по кнопке держим её скрытой, пока пользователь снова не начнёт
				// прокручивать список вниз вручную.
				if (isScrollTopButtonSuppressed && currentScrollTop > previousPlayersScrollTopRef.current) {
					setIsScrollTopButtonSuppressed(false);
				}
				previousPlayersScrollTopRef.current = currentScrollTop;

				if (activeTab !== 'players' || !hasMorePlayersToRender) {
					setPlayersScrollTop(currentScrollTop);
					return;
				}
				setPlayersScrollTop(currentScrollTop);
				const remaining = target.scrollHeight - currentScrollTop - target.clientHeight;
				if (remaining <= 160) {
					setVisiblePlayersCount((prev) => Math.min(prev + PLAYERS_BATCH_SIZE, filteredUsers.length));
				}
			}}
			style={{
				position: 'absolute',
				inset: 0,
				overflowY: 'auto',
				overflowX: 'hidden',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
			} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
			>
				<div style={{ position: 'relative', width: '100%', minHeight: '100%' }}>
				{isLoadingUsers ? (
					// Индикатор загрузки
					<div style={{
						position: 'absolute',
						top: 200,
						left: '50%',
						transform: 'translateX(-50%)',
						color: colors.white,
						fontSize: 16,
						fontFamily: 'Bowlby One SC',
					}}>
						{t('footer_menu/faction/players/loading')}
					</div>
				) : usersError ? (
					// Сообщение об ошибке
					<div style={{
						position: 'absolute',
						top: 200,
						left: '50%',
						transform: 'translateX(-50%)',
						color: colors.red,
						fontSize: 16,
						fontFamily: 'Bowlby One SC',
						textAlign: 'center',
						padding: '0 20px',
					}}>
						{usersError}
					</div>
				) : (
					<>
						<div
							style={{
								position: 'absolute',
								top: 0,
								left: '50%',
								transform: 'translateX(-50%)',
								width: 356,
								height: PLAYERS_SEARCH_HEIGHT,
								background: 'linear-gradient(180deg, rgba(4, 54, 144, 1) 0%, rgba(5, 61, 164, 1) 100%)',
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								boxShadow: 'inset 0px 3px 0px 0px rgba(0, 0, 0, 0.25)',
								display: 'flex',
								alignItems: 'center',
								padding: '0 12px',
							}}
						>
							<input
								type="text"
								placeholder={t('footer_menu/faction/players/search_placeholder')}
								className="faction-search-input"
								value={playersSearchQuery}
								onChange={(e) => setPlayersSearchQuery(e.target.value)}
								style={{
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									fontSize: '14px',
									lineHeight: '20px',
									color: colors.white,
									textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
									backgroundColor: 'transparent',
									border: 'none',
									outline: 'none',
									width: '100%',
								}}
							/>
						</div>
						{/* Проверяем, есть ли отфильтрованные пользователи */}
						{filteredUsers.length === 0 ? (
							<div style={{
								position: 'absolute',
								top: 200,
								left: '50%',
								transform: 'translateX(-50%)',
								color: colors.white,
								fontSize: 16,
								fontFamily: 'Bowlby One SC',
								textAlign: 'center',
								padding: '0 20px',
							}}>
								{t('footer_menu/faction/players/no_players')}
							</div>
					) : (
					<div style={{ position: 'relative', width: '100%', height: PLAYERS_LIST_TOP_OFFSET + visibleUsers.length * 144 }}>
					{/* Карточки пользователей из API */}
					{visibleUsers.map((user, index) => {
						const absoluteRank = index + 1;
						// Определяем тип бейджа на основе ранга
						const getBadgeType = (rank: number): 'gold' | 'silver' | 'bronze' | 'common' => {
							if (rank === 1) return 'gold';
							if (rank === 2) return 'silver';
							if (rank === 3) return 'bronze';
							return 'common'; // Для 4+ будет синий (common)
						};
						
						// Определяем роль для отображения
						const displayRole = user.is_streamer ? t('footer_menu/faction/players/filters/role/streamer') : user.rank;
						
					return (
						<FactionListMemberCard
							key={user.user_id}
							top={PLAYERS_LIST_TOP_OFFSET + index * 144}
							badgeType={getBadgeType(absoluteRank)}
							avatar={user.photo_url || top1Photo}
							name={user.first_name || 'Unknown'}
							role={displayRole}
							level={user.level}
							status={t('footer_menu/faction/players/online')}
							attack={user.attack}
							defence={user.defense}
							gold={user.gold_balance}
							contribution={user.faction_points}
							rank={absoluteRank}
							onNavigate={() => {}}
							onClick={() => setSelectedPlayer(user)}
							topOffset={0}
						/>
					);
					})}
					</div>
				)}
					</>
				)}
				</div>
			</div>
			{isScrollTopButtonMounted && (
				<div
					className={isScrollTopButtonVisible ? 'players-scroll-top-button--enter' : 'players-scroll-top-button--exit'}
					onAnimationEnd={() => {
						if (!isScrollTopButtonVisible) {
							setIsScrollTopButtonMounted(false);
						}
					}}
					style={{
						position: 'absolute',
						top: 8,
						right: 8,
						width: 44,
						height: 44,
						zIndex: 40,
					}}
				>
					<div style={{ position: 'relative', width: '100%', height: '100%' }}>
						<Button
							text=""
							width={44}
							height={44}
							palette="blue"
							onClick={() => {
								setIsScrollTopIconSpinning(true);
								setIsScrollTopButtonSuppressed(true);
								playersScrollPanelRef.current?.scrollTo({
									top: 0,
									behavior: 'smooth',
								});
							}}
						/>
						<div
							className={isScrollTopIconSpinning
								? 'players-scroll-top-icon--spin'
								: (isScrollTopButtonVisible ? 'players-scroll-top-icon--appear-spin' : '')}
							onAnimationEnd={() => setIsScrollTopIconSpinning(false)}
							style={{
								position: 'absolute',
								top: '50%',
								left: '50%',
								transform: 'translate(-50%, -50%) rotate(180deg)',
								pointerEvents: 'none',
								zIndex: 20,
								width: 18,
								height: 11,
							}}
						>
							<svg
								width="18"
								height="11"
								viewBox="0 0 18 11"
								style={{
									position: 'absolute',
									top: 0,
									left: 0,
									zIndex: 1,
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
							<svg
								width="14"
								height="7.5"
								viewBox="0 0 14 7.5"
								style={{
									position: 'absolute',
									top: 2,
									left: 2,
									zIndex: 2,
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
					</div>
				</div>
			)}
			</div>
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

		{/* Модалка статистики игрока */}
		{selectedPlayer && (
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
				<PlayerModal
					playerName={selectedPlayer.first_name || 'Unknown'}
					userId={selectedPlayer.user_id}
					avatarUrl={selectedPlayer.photo_url || top1Photo}
					level={selectedPlayer.level}
					experience={selectedPlayer.experience}
					attack={selectedPlayer.attack}
					defense={selectedPlayer.defense}
					stars={selectedPlayer.stars ?? 0}
					goldBalance={selectedPlayer.gold_balance}
					factionId={selectedPlayer.faction_id}
					factionRole={selectedPlayer.role}
					onClose={() => setSelectedPlayer(null)}
				/>
			</div>
		)}

		{/* Модалка информации о фракции по клику на верхний контейнер карточки */}
		{showFactionInfoModal && selectedFactionInfo && (
			<ModalContainer
				onClose={() => setShowFactionInfoModal(false)}
				width={358}
				height={618}
				maxHeight={618}
				adaptiveHeight={true}
				topOffset={62}
				bottomOffset={88}
				animateAppear
				appearDurationMs={300}
				title={selectedFactionDisplayName}
			>
				<div
					style={{
						position: 'absolute',
						top: 62,
						left: '50%',
						bottom: 0,
						transform: 'translateX(-50%)',
						width: 358,
						overflowY: 'auto',
						overflowX: 'hidden',
						scrollbarWidth: 'none',
						msOverflowStyle: 'none',
					} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
				>
					<style>{`
						div::-webkit-scrollbar {
							display: none;
						}
					`}</style>
					<div
						style={{
							position: 'relative',
							width: '100%',
							height: 614, // content bottom (602) + 12px spacer
						}}
					>
					<TeamInfo
						teamName={selectedFactionDisplayName}
						ownerName={selectedFactionOwnerName}
						gerbImageUrl={selectedFactionAvatarUrl}
						top={0}
						width={326}
						height={290}
					>
						<InfoBlock
							top={94}
							left={-1}
							width={162.5}
							height={58}
							leftLabel={t('map/tile_info/territory')}
							leftValue={selectedFactionTerritoryValue}
							rightLabel={t('map/tile_info/level')}
							rightValue={selectedFactionLevelValue}
							borderRadius={0}
						/>
						<div
							style={{
								position: 'absolute',
								bottom: 0,
								left: '50%',
								transform: 'translateX(-50%)',
								width: 326,
								height: 143,
								background: colors.blue_container,
								boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
								borderRadius: '0 0 12px 12px',
								zIndex: 46,
							}}
						>
							<div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 1, height: 7, background: colors.blue_outline }} />
							<div style={{ position: 'absolute', top: 7, left: 0, width: '100%', height: 1, background: colors.blue_outline }} />
							<div
								style={{
									position: 'absolute',
									top: 12,
									left: '50%',
									transform: 'translateX(-50%)',
									width: 302,
									height: 108,
									background: colors.blue_dark_container,
									boxShadow: 'inset 0 4px 0 rgba(0, 0, 0, 0.25)',
									borderRadius: 12,
								}}
							>
								<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: 12, left: 12, fontSize: 14 } as React.CSSProperties}>
									{t('map/faction/number_of_cells', { count: selectedFactionCellsCount })}
								</div>
								<div style={{ ...MediumValueTextFill(), position: 'absolute', top: 12, left: 12, fontSize: 14 } as React.CSSProperties}>
									{t('map/faction/number_of_cells', { count: selectedFactionCellsCount })}
								</div>
								<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: 42, left: 12, fontSize: 14 } as React.CSSProperties}>
									{t('map/faction/number_of_mines', { count: selectedFactionMinesCount })}
								</div>
								<div style={{ ...MediumValueTextFill(), position: 'absolute', top: 42, left: 12, fontSize: 14 } as React.CSSProperties}>
									{t('map/faction/number_of_mines', { count: selectedFactionMinesCount })}
								</div>
								<div style={{ position: 'absolute', top: 72, left: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
									<div style={{ position: 'relative' }}>
										<div style={{ ...MediumValueTextStroke(), fontSize: 14 } as React.CSSProperties}>{selectedFactionTreasuryText}</div>
										<div style={{ ...MediumValueTextFill(), fontSize: 14, position: 'absolute', top: 0, left: 0 } as React.CSSProperties}>{selectedFactionTreasuryText}</div>
									</div>
									<img src={coinIcon} alt="coin" style={{ width: 20, height: 20, transform: 'scaleX(-1)' }} />
								</div>
							</div>
						</div>
					</TeamInfo>

					<div
						style={{
							position: 'absolute',
							top: 306,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 326,
							height: 58,
							border: `1px solid ${colors.black}`,
							borderRadius: 12,
							overflow: 'hidden',
						}}
					>
						<InfoBlock
							top={0}
							left={-1}
							width={162.5}
							height={58}
							leftLabel={t('map/common/attack')}
							leftValue={String(selectedFactionAttackValue)}
							rightLabel={t('map/common/defence')}
							rightValue={String(selectedFactionDefenceValue)}
						/>
					</div>

					<div style={{ position: 'absolute', top: 430, left: 16, width: 326, height: 10, background: `linear-gradient(to bottom, ${colors.blue_dark_container}, transparent)`, pointerEvents: 'none', zIndex: 200 }} />
					<div style={{ position: 'absolute', top: 592, left: 16, width: 326, height: 10, background: `linear-gradient(to top, ${colors.blue_dark_container}, transparent)`, pointerEvents: 'none', zIndex: 200 }} />

					<ScrollPanel
						top={370}
						left={16}
						width={326}
						height={172}
						headerHeight={60}
						headerContent={
							<>
								<div style={{ ...SmallTextStroke(), position: 'absolute', top: 2, left: 16, fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined } as React.CSSProperties}>
									{t('map/faction/participants')}
								</div>
								<div style={{ ...SmallTextFill(), position: 'absolute', top: 2, left: 16, fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined } as React.CSSProperties}>
									{t('map/faction/participants')}
								</div>
								<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: 24, left: 16 } as React.CSSProperties}>
									{selectedFactionParticipantsText}
								</div>
								<div style={{ ...MediumValueTextFill(), position: 'absolute', top: 24, left: 16 } as React.CSSProperties}>
									{selectedFactionParticipantsText}
								</div>
							</>
						}
					>
						<div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
							{isFactionInfoLoading ? (
								<div style={{ ...MediumValueTextFill(), fontSize: 14, padding: 8 } as React.CSSProperties}>
									{t('footer_menu/faction/factions/loading')}
								</div>
							) : selectedFactionMembers.length > 0 ? (
								(isFactionInfoMembersExpanded ? selectedFactionMembers : selectedFactionMembers.slice(0, 3)).map((member, idx) => {
									const role = (member.role || 'MEMBER').toLowerCase();
									const roleText = role === 'owner'
										? t('map/faction/role_owner')
										: t('map/faction/role_member');
									return (
										<DonorCard
											key={member.user_id}
											rank={idx + 1}
											name={member.first_name || member.user_id.slice(0, 8)}
											owner={roleText}
											amount={member.gold_balance ?? 0}
											photo={getMemberPhotoUrl(member.photo_url, top1Photo)}
											badgeType={idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze'}
										/>
									);
								})
							) : (
								<div style={{ ...MediumValueTextFill(), fontSize: 14, padding: 8 } as React.CSSProperties}>
									{t('map/faction/no_members_yet')}
								</div>
							)}
						</div>
					</ScrollPanel>
					<Button
						palette="blue"
						top={384}
						right={32}
						width={113}
						height={36}
						zIndex={260}
						fontSize={isRussian ? 13 : 15}
						onClick={() => {
							setShowFactionInfoModal(false);
							setSelectedFactionInfo(null);
							setSelectedFactionDetails(null);
							setSelectedFactionMembers([]);
							setSelectedFactionMembersTotal(0);
							setIsFactionInfoMembersExpanded(false);
							navigate('faction_members_list');
						}}
					>
						{t('map/faction/button_view_list')}
					</Button>
					</div>
				</div>
			</ModalContainer>
		)}
		
		{/* Уведомления внутри FactionList */}
		{showNotification && (
			<div style={{
				position: 'fixed',
				top: 110,
				left: 0,
				right: 0,
				zIndex: 100,
				pointerEvents: 'none',
			}}>
				<div style={{ position: 'relative', height: 200, pointerEvents: 'auto' }}>
					<NotifyBanner
						text="You will only be able to change your faction after 24 hours."
						palette="red"
						isVisible={true}
						onClose={() => setShowNotification(false)}
					/>
				</div>
			</div>
		)}
		
		{joinNotification && (() => {
			// console.log('🔔 Rendering joinNotification:', joinNotification);
			return (
				<div style={{
					position: 'fixed',
					top: 110,
					left: 0,
					right: 0,
					zIndex: 101,
					pointerEvents: 'none',
				}}>
					<div style={{ position: 'relative', height: 200, pointerEvents: 'auto' }}>
						<NotifyBanner
							text={joinNotification.text}
							palette={joinNotification.palette}
							isVisible={true}
							onClose={() => {
								// console.log('🔕 Closing joinNotification');
								setJoinNotification(null);
							}}
						/>
					</div>
				</div>
			);
		})()}

		{/* Flash-уведомление из навигации (например, "сначала вступите во фракцию") */}
		{flashNotification && (
			<div style={{
				position: 'fixed',
				top: 110,
				left: 0,
				right: 0,
				zIndex: 102,
				pointerEvents: 'none',
			}}>
				<div style={{ position: 'relative', height: 200, pointerEvents: 'auto' }}>
					<NotifyBanner
						text={flashNotification.text}
						palette={flashNotification.palette}
						isVisible={true}
						onClose={() => setFlashNotification(null)}
					/>
				</div>
			</div>
		)}
		</>
	);
}
