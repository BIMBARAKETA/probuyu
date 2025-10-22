import type { ReactElement } from 'react';
import { useState, useRef } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import type { NavItemKey } from './widgets/MainMenuFooter';
import { addFontStyles } from '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { BoldTitle, DonationThinText, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { ScrollPanel, Selector, Button, MemberCardContainer } from '../../../shared/widgets';
import MainMenuFooter from './widgets/MainMenuFooter';
import sectionBg from '../../../assets/main_menu/sectionbg.svg';
import top1Photo from '../../../assets/profile_photos/top1don.jpg';
import top2Photo from '../../../assets/profile_photos/top2don.jpg';
import top3Photo from '../../../assets/profile_photos/top3don.jpg';
import attackIcon from '../../../assets/tile-info/attack.svg';
import defenceIcon from '../../../assets/tile-info/defend.svg';
import tasksIcon from '../../../assets/main_menu/tasks.svg';
import factionIcon from '../../../assets/main_menu/faction_icon.svg';

interface FactionListProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction') => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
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
}

function FactionListMemberCard({
	top,
	badgeType,
	avatar,
	name,
	role,
	attack,
	defence,
	rank,
	topOffset = 0
}: FactionListMemberCardProps): ReactElement {
	// Определяем цвета бейджа в зависимости от badgeType (как в DonorCard)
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
		<MemberCardContainer top={top} width={358} height={134}>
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
		}} />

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
			
			{/* Четвертый прямоугольник - Tasks */}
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
					width: 26,
					height: 26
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
			
			{/* Правый прямоугольник - Faction */}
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
				<img src={factionIcon} alt="faction" style={{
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
						+36
					</div>
					{/* Заливка текста */}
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
		</MemberCardContainer>
	);
}

export default function FactionList({ 
	activeMenuItem, 
	onNavigate 
}: FactionListProps): ReactElement {
	
	// Состояние для переключения между FACTIONS и PLAYERS
	const [activeTab, setActiveTab] = useState<'factions' | 'players'>('factions');
	
	// Ref для контейнера выпадающих окон
	const dropdownContainerRef = useRef<HTMLDivElement>(null);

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
		}}>
			{/* Прямоугольник с градиентом */}
			<div style={{
				width: 390,
				height: 64,
				background: `linear-gradient(180deg, ${colors.blue_grad_bright} 0%, ${colors.blue_grad_dark} 100%)`,
				position: 'relative',
				overflow: 'hidden',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}>
				{/* Картинка sectionbg по центру */}
				<img 
					src={sectionBg} 
					alt="Section Background" 
					style={{
						width: '299px',
						height: '48px',
						zIndex: 1,
					}} 
				/>
				
				{/* Надпись RANKING по центру прямоугольника */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					zIndex: 5,
					width: '100%',
					height: '100%',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}>
					{/* Контур (stroke) */}
					<h3 style={{
						...BoldTitle({ position: undefined }),
						margin: 0,
						position: 'absolute',
						top: '50%',
						left: '50%',
						transform: 'translate(-50%, -50%)',
						color: 'transparent',
						WebkitTextStroke: `2.5px ${colors.black}`,
						textStroke: `2.5px ${colors.black}`,
						zIndex: 1
					} as React.CSSProperties}>RANKING</h3>
					{/* Заливка (fill) */}
					<h3 style={{
						...BoldTitle({ position: undefined }),
						margin: 0,
						position: 'absolute',
						top: '50%',
						left: '50%',
						transform: 'translate(-50%, -50%)',
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						color: colors.white,
						zIndex: 2
					} as React.CSSProperties}>RANKING</h3>
				</div>
				
				{/* Эллипс на верхней грани */}
				<div style={{
					position: 'absolute',
					top: '-11px', // -21 + 10 = -11
					left: '50%',
					transform: 'translateX(-50%)',
					width: '446px',
					height: '42px',
					background: 'rgba(255, 255, 255, 0.3)',
					borderRadius: '50%',
					pointerEvents: 'none',
					zIndex: 0,
				}} />
				
				{/* Белая тень сверху (толстая) */}
				<div style={{
					position: 'absolute',
					top: 0,
					left: 0,
					right: 0,
					height: '16px',
					background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, transparent 100%)',
					pointerEvents: 'none',
					zIndex: 1,
				}} />
				
				{/* Белая тень сверху (тонкая) */}
				<div style={{
					position: 'absolute',
					top: 0,
					left: 0,
					right: 0,
					height: '3px',
					background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0%, transparent 100%)',
					pointerEvents: 'none',
					zIndex: 2,
				}} />
				
				{/* Белая тень снизу (тонкая) */}
				<div style={{
					position: 'absolute',
					bottom: 0,
					left: 0,
					right: 0,
					height: '3px',
					background: 'linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.5) 100%)',
					pointerEvents: 'none',
					zIndex: 4,
				}} />
				
				{/* Белая тень снизу (толстая) */}
				<div style={{
					position: 'absolute',
					bottom: 0,
					left: 0,
					right: 0,
					height: '16px',
					background: 'linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.2) 100%)',
					pointerEvents: 'none',
					zIndex: 3,
				}} />
			</div>

			{/* Переключатель FACTIONS/PLAYERS */}
			<div style={{
				position: 'absolute',
				top: '88px',
				left: '50%',
				transform: 'translateX(-50%)',
				width: '358px',
				height: '44px',
				background: colors.grayblue,
				border: `1px solid ${colors.black}`,
				borderRadius: '12px',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				zIndex: 10,
			}}>
				{/* Прозрачный контейнер слева */}
				<div style={{
					position: 'absolute',
					top: '4px',
					left: '4px',
					width: '175px',
					height: '36px',
					background: 'transparent',
					borderRadius: '12px',
					zIndex: 0,
				}} />
				
				{/* Прозрачный контейнер справа */}
				<div style={{
					position: 'absolute',
					top: '4px',
					right: '4px',
					width: '175px',
					height: '36px',
					background: 'transparent',
					borderRadius: '12px',
					zIndex: 0,
				}} />
				{/* Активная кнопка */}
				<div style={{
					position: 'absolute',
					top: '4px',
					left: activeTab === 'factions' ? '4px' : '180px',
					width: '174px',
					height: '36px',
					background: `linear-gradient(180deg, ${colors.blue_grad_bright} 25%, ${colors.blue_grad_dark} 100%)`,
					borderRadius: '12px',
					boxShadow: `inset 0 -4px 0 rgba(3,58,152,1), inset 0 -5px 0 ${colors.blue_elem_shadow_bright}`,
					border: `1px solid ${colors.black}`,
					zIndex: 1,
					transition: 'left 0.3s ease-in-out',
				}} />
				
				{/* Кнопка FACTIONS */}
				<button 
					onClick={() => setActiveTab('factions')}
					style={{
						position: 'absolute',
						top: '4px',
						left: '4px',
						width: '175px',
						height: '36px',
						border: 'none',
						background: 'transparent',
						outline: 'none',
						cursor: 'pointer',
						zIndex: 2,
					}}>
				</button>
				
				{/* Текст FACTIONS по центру левого зеленого фона */}
				<div style={{
					position: 'absolute',
					top: '4px',
					left: '4px',
					width: '175px',
					height: '36px',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					zIndex: 3,
					pointerEvents: 'none',
				}}>
					{/* Контур (stroke) */}
					<span style={{
						position: 'absolute',
						color: 'transparent',
						WebkitTextStroke: `1.5px ${colors.black}`,
						zIndex: 1,
						fontFamily: 'Bowlby One SC',
						fontSize: '14px',
						fontWeight: 400,
						lineHeight: '16px',
						letterSpacing: '-0.1px',
					}}>FACTIONS</span>
					{/* Заливка (fill) */}
					<span style={{
						position: 'absolute',
						WebkitTextStroke: '0 transparent',
						textShadow: 'none',
						color: colors.white,
						zIndex: 2,
						fontFamily: 'Bowlby One SC',
						fontSize: '14px',
						fontWeight: 400,
						lineHeight: '16px',
						letterSpacing: '-0.1px',
					}}>FACTIONS</span>
				</div>
				
				{/* Кнопка PLAYERS */}
				<button 
					onClick={() => setActiveTab('players')}
					style={{
						position: 'absolute',
						top: '4px',
						right: '4px',
						width: '175px',
						height: '36px',
						border: 'none',
						background: 'transparent',
						outline: 'none',
						cursor: 'pointer',
						zIndex: 2,
					}}>
				</button>
				
				{/* Текст PLAYERS по центру правого зеленого фона */}
				<div style={{
					position: 'absolute',
					top: '4px',
					right: '4px',
					width: '175px',
					height: '36px',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					zIndex: 3,
					pointerEvents: 'none',
				}}>
					{/* Контур (stroke) */}
					<span style={{
						position: 'absolute',
						color: 'transparent',
						WebkitTextStroke: `1.5px ${colors.black}`,
						zIndex: 1,
						fontFamily: 'Bowlby One SC',
						fontSize: '14px',
						fontWeight: 400,
						lineHeight: '16px',
						letterSpacing: '-0.1px',
					}}>PLAYERS</span>
					{/* Заливка (fill) */}
					<span style={{
						position: 'absolute',
						WebkitTextStroke: '0 transparent',
						textShadow: 'none',
						color: colors.white,
						zIndex: 2,
						fontFamily: 'Bowlby One SC',
						fontSize: '14px',
						fontWeight: 400,
						lineHeight: '16px',
						letterSpacing: '-0.1px',
					}}>PLAYERS</span>
				</div>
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
					level={150}
					status="Attacked enemy – 5 min ago"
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
					level={120}
					status="Attacked enemy – 5 min ago"
					attack={850}
					defence={700}
					contribution={3500}
					rank={2}
					onNavigate={() => {}}
				/>
				
				<FactionListMemberCard
					top={288}
					badgeType="bronze"
					avatar={top3Photo}
					name="Player Three"
					role="Member"
					level={90}
					status="Attacked enemy – 5 min ago"
					attack={600}
					defence={550}
					contribution={2000}
					rank={3}
					onNavigate={() => {}}
				/>
			</ScrollPanel>
			)}

			{/* MainMenuFooter внизу */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				right: 0,
				zIndex: 1000,
			}}>
				<MainMenuFooter 
					activeItem={activeMenuItem} 
					onNavigate={onNavigate}
					disableFixedPosition={true}
				/>
			</div>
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
		</>
	);
}
