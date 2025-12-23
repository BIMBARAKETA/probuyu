import type { ReactElement, ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { TabSwitcher, MemberCardContainer } from '../../../shared/widgets';
import background from '../../../assets/main_menu/menu_background.png';
import type { UserProfile } from '../../../api/game';
import { useTranslation } from '../../../localization';
import { 
	fetchCoalitionsStatsCurrent, 
	createCoalition, 
	joinCoalition, 
	leaveCoalition, 
	deleteCoalition,
	excludeFactionFromCoalition,
	type CoalitionListItemResponse
} from '../../../api/coalitions';
import { useUserRole } from '../../../utils/userRole';
// import { fetchAllUsers, type AdminUser } from '../../../api/game';
import { BoldTitle, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, DonationThinText } from '../../../core/text_styles';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';
import gerbSimpleIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import Button from '../../../shared/widgets/active_elements/Button';
import CreateCoalitionModal from './CreateCoalitionModal';
import ExcludeFactionModal from './ExcludeFactionModal';
import ViewCoalitionModal from './ViewCoalitionModal';
import ConfirmCoalitionActionModal from './ConfirmCoalitionActionModal';
import DiplomacyInfoWar from './DiplomacyInfoWar';
import DiplomacyInfoPact from './DiplomacyInfoPact';
import DiplomacyInfoTruce from './DiplomacyInfoTruce';
import pactIcon from '../../../assets/main_menu/pact.png';
import whiteflagIcon from '../../../assets/main_menu/whiteflag.png';
import attackIcon from '../../../assets/common/attack.png';
import defenceIcon from '../../../assets/common/defend.png';
import coinIcon from '../../../assets/common/coin.png';
import mineIcon from '../../../assets/map/illustrations_webp/mine_tiles/east/default_mine.webp';
import cloudIcon from '../../../assets/top-bottom-bar-icons/cloud.svg';
import factionIcon from '../../../assets/main_menu/faction_icon.png';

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
	showExcludeButton?: boolean;
	factionId?: string;
	onExclude?: (factionId: string, factionName: string) => void;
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
	containerHeight,
	showExcludeButton,
	factionId,
	onExclude
}: MemberCardProps): ReactElement {
	const { t } = useTranslation();
	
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
				gradient: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
				solid: colors.blue_container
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
		src={gerbSimpleIcon}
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
		
		{/* Кнопка "exclude" - только для владельца коалиции */}
	{showExcludeButton && (
		<div style={{
			position: 'absolute',
			bottom: 16,
			left: 12
		}}>
			<Button
				text={t('coalitions_list/exclude')}
				width={318}
				height={36}
				palette="red"
				onClick={() => {
					if (onExclude && factionId) {
						onExclude(factionId, name);
					}
				}}
			/>
		</div>
	)}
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
				top: 5,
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
	// Фиксированные размеры шрифта
	const nameFontSize = 22;
	const ownerFontSize = 16;
	const gap = 6;
	
	// Используем CSS для автоматического определения высоты
	// Позиция владельца будет зависеть от реальной высоты названия
	// Используем flex-контейнер для автоматического позиционирования
	
	return (
		<div style={{
			position: 'absolute',
			top: 54,
			left: 112,
			width: 213,
			background: 'transparent',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'flex-start',
			gap: gap,
			transform: 'translateY(-50%)',
			zIndex: 4
		}}>
			{/* Название коалиции - двухслойное */}
			<div style={{ position: 'relative', width: '100%' }}>
				<div style={{
					...BoldTitle(),
					fontSize: nameFontSize,
					marginBottom: 0,
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${nameFontSize}px`,
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{name}
				</div>
				<div style={{
					...BoldTitle(),
					fontSize: nameFontSize,
					marginBottom: 0,
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${nameFontSize}px`,
					WebkitTextStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{name}
				</div>
			</div>
			
			{/* Имя владельца - двухслойное */}
			<div style={{ position: 'relative', width: '100%' }}>
				<div style={{
					...SmallCursiveSubTitle(),
					fontSize: ownerFontSize,
					WebkitTextStroke: `2.5px ${colors.blue_font}`,
					transform: 'translateY(-2px)',
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${ownerFontSize}px`,
					color: 'transparent',
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{ownerName}
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					fontSize: ownerFontSize,
					WebkitTextStroke: '0 transparent',
					textShadow: 'none',
					transform: 'translateY(-2px)',
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${ownerFontSize}px`,
					color: colors.white,
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{ownerName}
				</div>
			</div>
		</div>
	);
}

// Блок информации (уровень/ранг)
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
	
	// Получаем реальную роль пользователя из хука (теперь возвращает также faction и coalition)
	const { role: realUserRole, faction: userFaction, coalition: userCoalition, loading: roleLoading, error: roleError, refetch: refetchRole } = useUserRole();
	void userFaction; // Пока не используется, но может понадобиться в будущем
	
	// Состояние для переключения между COALITIONS и MY_COALITION
	const [activeTab, setActiveTab] = useState<'coalitions' | 'my_coalition'>('my_coalition');
	
	// Состояние для реальных данных коалиций
	const [coalitions, setCoalitions] = useState<CoalitionListItemResponse[]>([]);
	const [isLoadingCoalitions, setIsLoadingCoalitions] = useState(true);
	const [coalitionsError, setCoalitionsError] = useState<string | null>(null);
	
	// Используем коалицию из useUserRole вместо отдельного состояния
	// const [myCoalition, setMyCoalition] = useState<MyCoalitionResponse | null>(null);
	// const [isLoadingMyCoalition, setIsLoadingMyCoalition] = useState(true);
	// const [myCoalitionError, setMyCoalitionError] = useState<string | null>(null);
	const myCoalition = userCoalition;
	const isLoadingMyCoalition = roleLoading;
	const myCoalitionError = roleError ? 'Failed to load my coalition' : null;
	
	// Состояние для реальных данных пользователей (пока не используется)
	// const [users, setUsers] = useState<AdminUser[]>([]);
	// const [isLoadingUsers, setIsLoadingUsers] = useState(false);
	// const [usersError, setUsersError] = useState<string | null>(null);
	
	// Временные значения таймеров (в секундах) - позже будут приходить с бэка
	const [timeRemaining1] = useState(3600); // 1 час для примера
	const [timeRemaining2] = useState(7200); // 2 часа для примера
	const [timeRemaining3] = useState(1800); // 30 минут для примера
	
	// Состояние для модалки создания коалиции
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	
	// Состояние для модалки исключения фракции
	const [excludeFactionModal, setExcludeFactionModal] = useState<{ isOpen: boolean; factionId: string; factionName: string }>({
		isOpen: false,
		factionId: '',
		factionName: ''
	});
	
	// Состояние для модалки просмотра коалиции
	const [viewCoalitionModal, setViewCoalitionModal] = useState<{ isOpen: boolean; coalition: CoalitionListItemResponse | null }>({
		isOpen: false,
		coalition: null
	});
	
	// Состояния для модалок дипломатии
	const [diplomacyWarModal, setDiplomacyWarModal] = useState(false);
	const [diplomacyPactModal, setDiplomacyPactModal] = useState(false);
	const [diplomacyTruceModal, setDiplomacyTruceModal] = useState(false);
	
	// Состояние для модалки подтверждения действий с коалицией
	const [confirmActionModal, setConfirmActionModal] = useState<'leave' | 'delete' | null>(null);
	
	// Функция для обновления всех данных после действий
	const refreshAllData = async () => {
		console.log('[CoalitionsList] Refreshing all data...');
		try {
			// Обновляем роль пользователя (теперь это также обновит faction и coalition)
			await refetchRole();
			
			// Обновляем список всех коалиций
			const coalitionsStats = await fetchCoalitionsStatsCurrent(100, 0);
			const mapped: CoalitionListItemResponse[] = coalitionsStats.coalitions_stats.map((c) => ({
				id: c.id,
				owner_faction_id: '',
				owner_name: c.owner_name,
				name: c.name,
				created_at: '',
				members_count: c.players,
			}));
			setCoalitions(mapped);
			
			console.log('[CoalitionsList] All data refreshed successfully');
		} catch (error) {
			console.error('[CoalitionsList] Failed to refresh data:', error);
		}
	};
	
	// Обработчик создания коалиции
	const handleCreateCoalition = async (name: string) => {
		try {
			console.log('[CoalitionsList] Creating coalition with name:', name);
			
			// Вызываем API для создания коалиции
			const newCoalition = await createCoalition(name);
			console.log('[CoalitionsList] Coalition created successfully:', newCoalition);
			
			setIsCreateModalOpen(false);
			
			// Обновляем все данные после создания
			await refreshAllData();
		} catch (error) {
			console.error('[CoalitionsList] Failed to create coalition:', error);
			// TODO: Показать уведомление об ошибке пользователю
			alert(error instanceof Error ? error.message : 'Failed to create coalition');
		}
	};
	
	// Обработчик исключения фракции
	const handleExcludeFaction = async () => {
		try {
			console.log('[CoalitionsList] Excluding faction:', excludeFactionModal.factionId);
			
			// Вызываем API для исключения фракции из коалиции
			await excludeFactionFromCoalition(excludeFactionModal.factionId);
			console.log('[CoalitionsList] Faction excluded successfully');
			
			// Закрываем модалку
			setExcludeFactionModal({ isOpen: false, factionId: '', factionName: '' });
			
			// Обновляем все данные после исключения
			await refreshAllData();
		} catch (error) {
			console.error('[CoalitionsList] Failed to exclude faction:', error);
			alert(error instanceof Error ? error.message : 'Failed to exclude faction');
		}
	};
	
	// Загрузка своей коалиции теперь происходит через useUserRole(), поэтому отдельный useEffect не нужен
	// useEffect(() => {
	// 	const loadMyCoalition = async () => {
	// 		try {
	// 			setIsLoadingMyCoalition(true);
	// 			setMyCoalitionError(null);
	// 			console.log('📊 Loading my coalition...');
	// 			
	// 			const myCoalitionData = await fetchMyCoalition();
	// 			console.log('✅ My coalition loaded:', myCoalitionData);
	// 			
	// 			setMyCoalition(myCoalitionData);
	// 		} catch (error) {
	// 			console.error('❌ Failed to load my coalition:', error);
	// 			setMyCoalitionError('Failed to load my coalition');
	// 		} finally {
	// 			setIsLoadingMyCoalition(false);
	// 		}
	// 	};
	// 	
	// 	loadMyCoalition();
	// }, []);
	
	// Загрузка коалиций при монтировании компонента
	useEffect(() => {
		const loadCoalitions = async () => {
			try {
				setIsLoadingCoalitions(true);
				setCoalitionsError(null);
				console.log('📊 Loading coalitions list...');
				
				const coalitionsStats = await fetchCoalitionsStatsCurrent(100, 0);
				console.log('✅ Coalitions stats loaded:', coalitionsStats);

				// Map season stats -> UI list model.
				// We don't have members_count (factions) in this endpoint, only players count.
				const mapped: CoalitionListItemResponse[] = coalitionsStats.coalitions_stats.map((c) => ({
					id: c.id,
					owner_faction_id: '',
					owner_name: c.owner_name,
					name: c.name,
					created_at: '',
					members_count: c.players,
				}));

				// Keep backend ordering (rank ASC); UI renders rank by index.
				setCoalitions(mapped);
			} catch (error) {
				console.error('❌ Failed to load coalitions:', error);
				const message =
					error instanceof Error
						? error.message
						: typeof error === 'string'
							? error
							: 'Failed to load coalitions';
				setCoalitionsError(message);
			} finally {
				setIsLoadingCoalitions(false);
			}
		};
		
		loadCoalitions();
	}, []);
	
	// Загрузка пользователей при переключении на вкладку MY COALITION (пока не используется)
	/* useEffect(() => {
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
	}, [activeTab, users.length, t]); */
	
	// Показываем loader пока определяется роль пользователя
	if (roleLoading) {
		return (
			<>
			{/* Синий фон */}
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
			
			{/* Loader */}
			<div style={{
				position: 'fixed',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				zIndex: 62,
				textAlign: 'center'
			}}>
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontSize: 20,
					color: colors.white,
					textShadow: `0px 2px 0px ${colors.black}`,
					WebkitTextStroke: `1px ${colors.black}`
				}}>
					{t('coalitions_list/loading')}
				</div>
			</div>
			</>
		);
	}
	
	// Логируем ошибку определения роли, но продолжаем работу
	if (roleError) {
		console.error('[CoalitionsList] Role determination error:', roleError);
	}
	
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
			isUserInFaction={!!localStorage.getItem('fraction_id')}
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

			{/* Контейнер для владельца без коалиции */}
			{activeTab === 'my_coalition' && realUserRole === 'owner_no_coalition' && (
				<div style={{
					position: 'absolute',
					top: 152,
					left: 0,
					right: 0,
					bottom: 0,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					pointerEvents: 'auto'
				} as React.CSSProperties}>
					<div style={{
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 0
					}}>
						{/* Заголовок */}
						<div style={{
							position: 'relative',
							marginBottom: 8
						}}>
							{/* Черный контур */}
							<div style={{
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontSize: 24,
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							zIndex: 20,
							whiteSpace: 'nowrap'
						}}>
							{t('coalitions_list/create_coalition_title')}
						</div>
						{/* Белая заливка */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 24,
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textShadow: 'none',
								zIndex: 21,
								whiteSpace: 'nowrap'
							}}>
								{t('coalitions_list/create_coalition_title')}
							</div>
						</div>
						
						{/* Описание */}
						<div style={{
							position: 'relative',
							marginBottom: 4
						}}>
							{/* Черный контур */}
							<div style={{
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontSize: 14,
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							zIndex: 20,
							textAlign: 'center',
							maxWidth: 340
						}}>
							{t('coalitions_list/create_coalition_desc')}
						</div>
						{/* Белая заливка */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 14,
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textShadow: 'none',
								zIndex: 21,
								textAlign: 'center',
								maxWidth: 340
							}}>
								{t('coalitions_list/create_coalition_desc')}
							</div>
						</div>
						
					<Button
						text={t('coalitions_list/create_coalition')}
						width={187}
						height={44}
						palette="green"
						onClick={() => setIsCreateModalOpen(true)}
						fontSize={14}
					/>
					</div>
				</div>
			)}
			
			{/* Контейнер для мимокрокодила */}
			{activeTab === 'my_coalition' && realUserRole === 'mimocrocodile' && (
				<div style={{
					position: 'absolute',
					top: 152,
					left: 0,
					right: 0,
					bottom: 0,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					pointerEvents: 'auto'
				} as React.CSSProperties}>
					<div style={{
						position: 'relative'
					}}>
						{/* Черный контур */}
						<div style={{
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 24,
						color: 'transparent',
						WebkitTextStroke: `2px ${colors.black}`,
						zIndex: 20,
						whiteSpace: 'nowrap'
					}}>
						{t('coalitions_list/not_in_coalition')}
					</div>
					{/* Белая заливка */}
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontSize: 24,
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textShadow: 'none',
							zIndex: 21,
							whiteSpace: 'nowrap'
						}}>
							{t('coalitions_list/not_in_coalition')}
						</div>
					</div>
				</div>
			)}
			
			{/* Список коалиций или игроков (скроллпанель) */}
			{activeTab === 'my_coalition' && realUserRole !== 'owner_no_coalition' && realUserRole !== 'mimocrocodile' && (
				<div style={{
					position: 'absolute',
					top: 152,
					left: 0,
					right: 0,
					bottom: 0,
					overflowY: 'auto',
					padding: '0 0 16px',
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
					<>
					{isLoadingMyCoalition && (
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
				{!isLoadingMyCoalition && myCoalitionError && (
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
							{myCoalitionError}
						</div>
				)}
				{!isLoadingMyCoalition && !myCoalitionError && myCoalition && (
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
									name={myCoalition.name} 
									ownerName={myCoalition.owner_name} 
								/>
								<CoalitionInfoBlock
									leftLabel={t('map/tile_info/level')}
									leftValue="1"
									rightLabel={t('coalitions_list/rank')}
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
									bottom: 11,
									left: 12,
									width: 334,
									height: 112,
									background: colors.blue_dark_container,
									borderRadius: 8,
									boxShadow: 'inset 0px 3px 0px rgba(0, 0, 0, 0.2)',
									padding: '0 12px',
									display: 'flex',
									flexDirection: 'column',
									justifyContent: 'space-evenly',
									overflowY: 'auto',
									scrollbarWidth: 'none',
									zIndex: 2
								}}>
									{/* Текст 1: Number of cells */}
									<div style={{ position: 'relative', flexShrink: 0 }}>
										<div style={{
										fontSize: 18,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										position: 'absolute',
										top: 0,
										left: 0,
										zIndex: 1
									}}>
										{t('coalitions_list/stats/cells')}: 30
									</div>
									<div style={{
										fontSize: 18,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textShadow: 'none',
											position: 'absolute',
											top: 0,
											left: 0,
											zIndex: 2
										}}>
											{t('coalitions_list/stats/cells')}: 30
										</div>
										<div style={{ fontSize: 18, opacity: 0 }}>{t('coalitions_list/stats/cells')}: 30</div>
									</div>
									
									{/* Текст 2: Number of mines */}
									<div style={{ position: 'relative', flexShrink: 0 }}>
										<div style={{
										fontSize: 18,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										position: 'absolute',
										top: 0,
										left: 0,
										zIndex: 1
									}}>
										{t('coalitions_list/stats/mines')}: 1/3
									</div>
									<div style={{
										fontSize: 18,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textShadow: 'none',
											position: 'absolute',
											top: 0,
											left: 0,
											zIndex: 2
										}}>
											{t('coalitions_list/stats/mines')}: 1/3
										</div>
										<div style={{ fontSize: 18, opacity: 0 }}>{t('coalitions_list/stats/mines')}: 1/3</div>
									</div>
									
									{/* Текст 3: Gold */}
									<div style={{ position: 'relative', flexShrink: 0 }}>
										<div style={{
										fontSize: 18,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										position: 'absolute',
										top: 0,
										left: 0,
										zIndex: 1
									}}>
										{t('coalitions_list/stats/gold')}: 400
									</div>
									<div style={{
										fontSize: 18,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textShadow: 'none',
											position: 'absolute',
											top: 0,
											left: 0,
											zIndex: 2
										}}>
											{t('coalitions_list/stats/gold')}: 400
										</div>
										<div style={{ fontSize: 18, opacity: 0 }}>{t('coalitions_list/stats/gold')}: 400</div>
									</div>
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
								fontSize: 16,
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
						<div style={{ pointerEvents: realUserRole !== 'owner_with_coalition' ? 'none' : 'auto' }}>
							<Button
								width={342}
								height={84}
								palette="darkblue"
								onClick={() => setDiplomacyWarModal(true)}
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
						</div>
						<div style={{ pointerEvents: realUserRole !== 'owner_with_coalition' ? 'none' : 'auto' }}>
							<Button
								width={342}
								height={84}
								palette="darkblue"
								onClick={() => setDiplomacyPactModal(true)}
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
						</div>
						<div style={{ pointerEvents: realUserRole !== 'owner_with_coalition' ? 'none' : 'auto' }}>
							<Button
								width={342}
								height={84}
								palette="darkblue"
								onClick={() => setDiplomacyTruceModal(true)}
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
						</div>
						
				{/* Третий контейнер */}
				<div style={{
					position: 'relative',
					width: 358,
					height: (() => {
						if (!myCoalition || myCoalition.factions.length === 0) return 380;
						const cardsCount = myCoalition.factions.length;
						const showExclude = realUserRole === 'owner_with_coalition';
						const topPanel = 62; // высота верхней панели
						
						// Два размера: для 1 карточки и для 2+ карточек
						if (cardsCount === 1) {
							const cardHeight = showExclude ? 168 : 112;
							const padding = 16 + 24; // paddingTop + paddingBottom
							return topPanel + cardHeight + padding; // 62 + 208 = 270 (owner) или 62 + 152 = 214 (member)
						} else {
							// Для 2+ карточек всегда максимальный размер
							return 380;
						}
					})(),
					marginBottom: 8
				}}>
					<div style={{
						position: 'absolute',
						top: 0,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 358,
						height: (() => {
							if (!myCoalition || myCoalition.factions.length === 0) return 380;
							const cardsCount = myCoalition.factions.length;
							const showExclude = realUserRole === 'owner_with_coalition';
							const topPanel = 62;
							
							// Два размера: для 1 карточки и для 2+ карточек
							if (cardsCount === 1) {
								const cardHeight = showExclude ? 168 : 112;
								const padding = 16 + 24;
								return topPanel + cardHeight + padding;
							} else {
								return 380;
							}
						})(),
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
							fontSize: 14,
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
					zIndex: 20
				}}>
					{myCoalition ? myCoalition.factions.length : 0}/10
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
				textShadow: 'none',
					zIndex: 21
				}}>
					{myCoalition ? myCoalition.factions.length : 0}/10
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
				height: (() => {
					if (!myCoalition || myCoalition.factions.length === 0) return 318;
					const cardsCount = myCoalition.factions.length;
					const showExclude = realUserRole === 'owner_with_coalition';
					const cardHeight = showExclude ? 168 : 112;
					const padding = 16 + 24; // paddingTop + paddingBottom
					
					// Два размера: для 1 карточки и для 2+ карточек
					if (cardsCount === 1) {
						return cardHeight + padding; // 208 (owner) или 152 (member)
					} else {
						// Для 2+ карточек всегда максимальный размер
						return 318;
					}
				})(),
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
				<div style={{ position: 'relative', width: '100%', height: myCoalition && myCoalition.factions.length > 0 ? myCoalition.factions.length * (realUserRole === 'owner_with_coalition' ? 176 : 120) : 344 }}>
				{isLoadingMyCoalition && <div style={{ color: colors.white }}>Loading...</div>}
				{myCoalitionError && <div style={{ color: colors.white }}>Error: {myCoalitionError}</div>}
				{myCoalition && myCoalition.factions.map((faction, index) => {
					const badgeTypes: Array<'gold' | 'silver' | 'bronze' | 'common'> = ['gold', 'silver', 'bronze'];
					const badgeType = badgeTypes[Math.min(index, 2)] || 'common';
					const showExclude = realUserRole === 'owner_with_coalition';
					const cardHeight = showExclude ? 168 : 112;
					const cardSpacing = showExclude ? 176 : 120;
					
					return (
						<div key={faction.id} style={{ position: 'absolute', top: index * cardSpacing, left: -9, width: 342, height: cardHeight }}>
							<MemberCard
								top={0}
								badgeType={badgeType}
								name={faction.name}
								role={faction.owner_name}
								status={String(faction.members_count)}
								attack={0}
								defence={0}
								mine={0}
								rank={index + 1}
								containerHeight={cardHeight}
								showExcludeButton={showExclude}
								factionId={faction.id}
								onExclude={(factionId, factionName) => {
									setExcludeFactionModal({ isOpen: true, factionId, factionName });
								}}
							/>
						</div>
					);
				})}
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
									fontSize: 16,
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
								<img src={defenceIcon} alt="defence" style={{ position: 'absolute', top: 8, left: 12, width: 28, height: 28, zIndex: 10 }} />
								{/* Контур текста */}
								<div style={{
									position: 'absolute',
									top: 10,
									left: 48,
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontSize: 15,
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
									fontSize: 15,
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
								{/* Оверлей */}
								<div style={{
									position: 'absolute',
									top: 0,
									left: 0,
									width: '100%',
									height: '100%',
									background: colors.blue_shadow,
									opacity: 1,
									borderRadius: 8,
									zIndex: 20,
									pointerEvents: 'none'
								}} />
							{/* Текст на оверлее - черный контур */}
						<div style={{
							position: 'absolute',
							top: '50%',
							left: '50%',
							transform: 'translate(-50%, -50%)',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 10,
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							zIndex: 21,
							textAlign: 'center',
							whiteSpace: 'normal',
							width: 330,
							lineHeight: '14px',
							pointerEvents: 'none'
						} as React.CSSProperties}>
							{t('coalitions_list/unlock_bonus')}
						</div>
						{/* Текст на оверлее - белая заливка */}
						<div style={{
							position: 'absolute',
							top: '50%',
							left: '50%',
							transform: 'translate(-50%, -50%)',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 10,
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textShadow: 'none',
							zIndex: 22,
							textAlign: 'center',
							whiteSpace: 'normal',
							width: 330,
							lineHeight: '14px',
							pointerEvents: 'none'
						} as React.CSSProperties}>
							{t('coalitions_list/unlock_bonus')}
						</div>
							<img src={coinIcon} alt="gold" style={{ position: 'absolute', top: 8, left: 12, width: 28, height: 28, zIndex: 10 }} />
								{/* Контур текста */}
								<div style={{
									position: 'absolute',
									top: 10,
									left: 48,
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontSize: 15,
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
									fontSize: 15,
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
								{/* Оверлей */}
								<div style={{
									position: 'absolute',
									top: 0,
									left: 0,
									width: '100%',
									height: '100%',
									background: colors.blue_shadow,
									opacity: 1,
									borderRadius: 8,
									zIndex: 20,
									pointerEvents: 'none'
								}} />
							{/* Текст на оверлее - черный контур */}
						<div style={{
							position: 'absolute',
							top: '50%',
							left: '50%',
							transform: 'translate(-50%, -50%)',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 10,
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							zIndex: 21,
							textAlign: 'center',
							whiteSpace: 'normal',
							width: 330,
							lineHeight: '14px',
							pointerEvents: 'none'
						} as React.CSSProperties}>
							{t('coalitions_list/unlock_bonus')}
						</div>
						{/* Текст на оверлее - белая заливка */}
						<div style={{
							position: 'absolute',
							top: '50%',
							left: '50%',
							transform: 'translate(-50%, -50%)',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: 10,
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textShadow: 'none',
							zIndex: 22,
							textAlign: 'center',
							whiteSpace: 'normal',
							width: 330,
							lineHeight: '14px',
							pointerEvents: 'none'
						} as React.CSSProperties}>
							{t('coalitions_list/unlock_bonus')}
						</div>
							<img src={attackIcon} alt="attack" style={{ position: 'absolute', top: 8, left: 12, width: 28, height: 28, zIndex: 10 }} />
								{/* Контур текста */}
								<div style={{
									position: 'absolute',
									top: 10,
									left: 48,
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontSize: 15,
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
									fontSize: 15,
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
						
						</div>
					)}
					
					{/* Кнопка покинуть/распустить коалицию - внутри скролл-панели */}
					{(realUserRole === 'owner_with_coalition' || realUserRole === 'owner_member') && myCoalition && (
						<div style={{
							width: 358,
							marginTop: -16
						}}>
							<Button
								width={358}
								height={48}
								palette="red"
								text={realUserRole === 'owner_with_coalition' 
									? t('coalitions_list/disband_coalition')
									: t('coalitions_list/leave_coalition')}
								onClick={() => {
									// Открываем модалку подтверждения
									if (realUserRole === 'owner_with_coalition') {
										setConfirmActionModal('delete');
									} else {
										setConfirmActionModal('leave');
									}
								}}
							/>
						</div>
					)}
					</>
				</div>
			)}

		{activeTab === 'coalitions' && (
			<div style={{
				position: 'absolute',
				inset: '152px 0 0',
				overflowY: 'auto',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 8,
				paddingTop: 12
			} as React.CSSProperties}>
				{/* Состояние загрузки */}
				{isLoadingCoalitions && (
					<div style={{ color: colors.white, marginTop: 100, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>
						{t('coalitions_list/loading')}
					</div>
				)}
				
				{/* Ошибка загрузки */}
				{coalitionsError && (
					<div style={{ color: colors.white, marginTop: 100, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>
						{coalitionsError}
					</div>
				)}
				
				{/* Пустой список */}
				{!isLoadingCoalitions && !coalitionsError && coalitions.length === 0 && (
					<div style={{ color: colors.white, marginTop: 100, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>
						{t('coalitions_list/no_coalitions')}
					</div>
				)}
				
				{/* Карточки коалиций */}
				{!isLoadingCoalitions && !coalitionsError && coalitions.map((coalition, index) => {
					const rank = index + 1;
					const getBadgeColors = () => {
						if (rank === 1) {
							return {
								gradient: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
								solid: colors.gold
							};
						} else if (rank === 2) {
							return {
								gradient: `linear-gradient(180deg, ${colors.silver_bright_grad} 0%, ${colors.silver_dark_grad} 100%)`,
								solid: colors.silver
							};
						} else if (rank === 3) {
							return {
								gradient: `linear-gradient(180deg, ${colors.bronze_bright_grad} 0%, ${colors.bronze_dark_grad} 100%)`,
								solid: colors.bronze
							};
						} else {
							return {
								gradient: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
								solid: colors.blue_container
							};
						}
					};
					const badgeColors = getBadgeColors();
					
					// Отладочное логирование
					console.log(`Rendering coalition card: "${coalition.name}", members_count = ${coalition.members_count}`);
					
					return (
						<div
							key={coalition.id}
							onClick={() => setViewCoalitionModal({ isOpen: true, coalition })}
							style={{
								position: 'relative',
								width: 358,
								height: 70,
								flexShrink: 0,
								background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
								borderRadius: 8,
								boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
								border: `1px solid ${colors.black}`,
								overflow: 'hidden',
								cursor: 'pointer'
							}}
						>
							{/* Радиальная тень сверху до 40% высоты */}
							<div style={{
								position: 'absolute',
								top: 0,
								left: 0,
								width: '100%',
								height: '40%',
								background: `radial-gradient(ellipse at center top, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 85%, transparent 86%)`,
								pointerEvents: 'none'
							}} />
							
							{/* Бейдж с рангом */}
							<div style={{
								position: 'absolute',
								top: 12,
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
									width: 36,
									height: 36,
									background: badgeColors.solid,
									borderRadius: 8,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center'
								}}>
									<div style={{
										...BoldTitle(),
										fontSize: 20,
										letterSpacing: '-1px',
										textAlign: 'center'
									} as React.CSSProperties}>
										{rank}
									</div>
								</div>
							</div>

						{/* Герб вместо фото */}
						<img
							src={gerbSimpleIcon}
							alt="Gerb"
							style={{
								position: 'absolute',
								top: 9,
								left: 60,
								width: 39,
								height: 48,
							}}
						/>

					{/* Название коалиции */}
					<div style={{
						...DonationThinText(),
						position: 'absolute',
						top: '50%',
						left: 108,
						transform: 'translateY(-50%)',
						textTransform: 'none',
						fontSize: 16,
						maxWidth: 'calc(100% - 108px - 70px)',
						wordWrap: 'break-word',
						overflowWrap: 'break-word',
						lineHeight: '16px'
					} as React.CSSProperties}>
						{coalition.name}
					</div>

							{/* Внутренний прямоугольник с количеством фракций */}
							<div style={{
								position: 'absolute',
								top: 12,
								right: 12,
								width: 'auto',
								height: 40,
								background: colors.blue_shadow,
								boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
								borderRadius: 8,
								display: 'inline-flex',
								alignItems: 'center',
								justifyContent: 'flex-end',
								paddingRight: 8,
								paddingLeft: 16,
								whiteSpace: 'nowrap'
							}}>
								{/* Иконка фракции */}
								<img src={factionIcon} alt="faction" style={{ position: 'absolute', top: '50%', left: -14, width: 28, height: 28, transform: 'translateY(-50%)' }} />
							{/* Текст количества */}
							<div style={{
								...DonationThinText(),
								fontSize: 15,
								textTransform: 'none'
							} as React.CSSProperties}>
								{coalition.members_count || 0}
							</div>
							</div>
						</div>
					);
				})}
			</div>
		)}
		
		{/* Модалка создания коалиции */}
		{isCreateModalOpen && (
			<CreateCoalitionModal
				onClose={() => setIsCreateModalOpen(false)}
				onCreate={handleCreateCoalition}
			/>
		)}
		
		{/* Модалка исключения фракции */}
		{excludeFactionModal.isOpen && (
			<ExcludeFactionModal
				factionName={excludeFactionModal.factionName}
				onClose={() => setExcludeFactionModal({ isOpen: false, factionId: '', factionName: '' })}
				onConfirm={handleExcludeFaction}
			/>
		)}
		
		{/* Модалка просмотра коалиции */}
		{viewCoalitionModal.isOpen && viewCoalitionModal.coalition && (
			<ViewCoalitionModal
				coalition={viewCoalitionModal.coalition}
				onClose={() => setViewCoalitionModal({ isOpen: false, coalition: null })}
				onJoin={async () => {
					try {
						// Проверяем, не состоит ли фракция уже в коалиции (используем данные из useUserRole)
						if (myCoalition) {
							console.warn('[CoalitionsList] Cannot join: faction is already in a coalition');
							alert('Ваша фракция уже состоит в коалиции. Сначала выйдите из текущей коалиции.');
							return;
						}
						
						if (!viewCoalitionModal.coalition) {
							console.error('[CoalitionsList] No coalition selected');
							return;
						}
						
						console.log('[CoalitionsList] Joining coalition:', viewCoalitionModal.coalition.id);
						
						// Вызываем API для вступления в коалицию
						await joinCoalition(viewCoalitionModal.coalition.id);
						console.log('[CoalitionsList] Successfully joined coalition');
						
						setViewCoalitionModal({ isOpen: false, coalition: null });
						setActiveTab('my_coalition');
						
						// Обновляем все данные после вступления
						await refreshAllData();
					} catch (error) {
						console.error('[CoalitionsList] Failed to join coalition:', error);
						alert(error instanceof Error ? error.message : 'Failed to join coalition');
					}
				}}
				isOwnerWithCoalition={realUserRole === 'owner_with_coalition' || realUserRole === 'owner_member' || realUserRole === 'member_in_coalition'}
			/>
		)}
		
		{/* Модалка подтверждения выхода/удаления коалиции */}
		{confirmActionModal && (
			<ConfirmCoalitionActionModal
				action={confirmActionModal}
				onClose={() => setConfirmActionModal(null)}
				onConfirm={async () => {
					try {
						if (confirmActionModal === 'delete') {
							// Распустить коалицию (только для владельца)
							console.log('[CoalitionsList] Disbanding coalition');
							await deleteCoalition();
							console.log('[CoalitionsList] Coalition disbanded successfully');
						} else {
							// Выйти из коалиции
							console.log('[CoalitionsList] Leaving coalition');
							await leaveCoalition();
							console.log('[CoalitionsList] Left coalition successfully');
						}
						
						// Закрываем модалку
						setConfirmActionModal(null);
						
						// Обновляем все данные после действия
						await refreshAllData();
					} catch (error) {
						console.error('[CoalitionsList] Failed to leave/disband coalition:', error);
						// Ошибка будет показана внутри модалки
						throw error;
					}
				}}
			/>
		)}
		
		{/* Модалка информации о войне */}
		{diplomacyWarModal && (
			<DiplomacyInfoWar
				coalitionName="Coalition X"
				ownerName="Owner X"
				timeLeft={formatTimeRemaining(timeRemaining1)}
				onClose={() => setDiplomacyWarModal(false)}
			/>
		)}
		
		{/* Модалка информации о пакте */}
		{diplomacyPactModal && (
			<DiplomacyInfoPact
				coalitionName="Coalition Z"
				ownerName="Owner Z"
				timeLeft={formatTimeRemaining(timeRemaining2)}
				onClose={() => setDiplomacyPactModal(false)}
			/>
		)}
		
		{/* Модалка информации о перемирии */}
		{diplomacyTruceModal && (
			<DiplomacyInfoTruce
				coalitionName="Coalition Y"
				ownerName="Owner Y"
				timeLeft={formatTimeRemaining(timeRemaining3)}
				onClose={() => setDiplomacyTruceModal(false)}
			/>
		)}
	</div>
	</>
	);
}

