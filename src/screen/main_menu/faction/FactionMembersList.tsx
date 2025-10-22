import type { ReactElement } from 'react';
import { useRef, useEffect, useState } from 'react';
import { fetchMyFactionMembers, type FactionMember } from '../../../api/fractions';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { BoldTitle, DonationThinText, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import { Selector, ScrollPanel, Button, MemberCardContainer } from '../../../shared/widgets';
import top1Photo from '../../../assets/profile_photos/top1don.jpg';
import top2Photo from '../../../assets/profile_photos/top2don.jpg';
import top3Photo from '../../../assets/profile_photos/top3don.jpg';
import attackIcon from '../../../assets/tile-info/attack.svg';
import defenceIcon from '../../../assets/tile-info/defend.svg';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';

interface FactionMembersListProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player') => void;
}

// Компонент карточки члена фракции
interface MemberCardProps {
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
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player') => void;
}

function MemberCard({
	top,
	badgeType,
	avatar,
	name,
	role,
	status,
	attack,
	defence,
	contribution,
	rank,
	navigate
}: MemberCardProps): ReactElement {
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
		<MemberCardContainer top={top} width={326} height={194}>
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

		{/* Квадрат с фото */}
		<div style={{
			position: 'absolute',
			top: 8,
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
			{/* Прямоугольник на рамке */}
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
					1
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
					1
				</div>
			</div>
		</div>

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

		{/* Текст статуса - контур */}
		<div style={{
			...MediumValueTextStroke(),
			position: 'absolute',
			top: 58,
			left: 12,
			fontSize: 16
		} as React.CSSProperties}>
			{status}
		</div>
		{/* Текст статуса - заливка */}
		<div style={{
			...MediumValueTextFill(),
			position: 'absolute',
			top: 58,
			left: 12,
			fontSize: 16
		} as React.CSSProperties}>
			{status}
		</div>

		{/* Прямоугольник для дополнительной информации */}
		<div style={{
			position: 'absolute',
			top: 90,
			left: 12,
			width: 302,
			height: 38,
			background: colors.blue_dark_container,
			borderRadius: 8
		}}>
			{/* Три внутренних прямоугольника */}
			{/* Левый прямоугольник - Attack */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				width: 100,
				height: 34,
				background: colors.blue_grad_medium,
				borderTopLeftRadius: 8,
				borderBottomLeftRadius: 8,
				borderTopRightRadius: 0,
				borderBottomRightRadius: 0
			}}>
				<img src={attackIcon} alt="attack" style={{
					position: 'absolute',
					left: 6,
					bottom: 8,
					width: 20,
					height: 20
				}} />
				{/* Контур текста */}
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					left: 32,
					bottom: 4,
					fontSize: 16
				} as React.CSSProperties}>
					{attack}
				</div>
				{/* Заливка текста */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					left: 32,
					bottom: 4,
					fontSize: 16
				} as React.CSSProperties}>
					{attack}
				</div>
			</div>
			
			{/* Средний прямоугольник - Defence */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 101,
				width: 100,
				height: 34,
				background: colors.blue_grad_medium,
				borderRadius: 0
			}}>
				<img src={defenceIcon} alt="defence" style={{
					position: 'absolute',
					left: 6,
					bottom: 8,
					width: 20,
					height: 20
				}} />
				{/* Контур текста */}
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					left: 32,
					bottom: 4,
					fontSize: 16
				} as React.CSSProperties}>
					{defence}
				</div>
				{/* Заливка текста */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					left: 32,
					bottom: 4,
					fontSize: 16
				} as React.CSSProperties}>
					{defence}
				</div>
			</div>
			
			{/* Правый прямоугольник - Contribution */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 202,
				width: 100,
				height: 34,
				background: colors.blue_grad_medium,
				borderTopLeftRadius: 0,
				borderBottomLeftRadius: 0,
				borderTopRightRadius: 8,
				borderBottomRightRadius: 8
			}}>
				<img src={coinIcon} alt="contribution" style={{
					position: 'absolute',
					left: 6,
					bottom: 8,
					width: 20,
					height: 20
				}} />
				{/* Контур текста */}
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					left: 32,
					bottom: 4,
					fontSize: 16
				} as React.CSSProperties}>
					{contribution}
				</div>
				{/* Заливка текста */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					left: 32,
					bottom: 4,
					fontSize: 16
				} as React.CSSProperties}>
					{contribution}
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
				text="exclude"
				width={147}
				height={36}
				palette="red"
				onClick={() => navigate('remove_player')}
			/>
		</div>
		
		{/* Кнопка "increase" */}
		<div style={{
			position: 'absolute',
			bottom: 16,
			right: 12
		}}>
			<Button
				text="increase"
				width={147}
				height={36}
				palette="blue"
				onClick={() => navigate('promote_player')}
			/>
		</div>
		</MemberCardContainer>
	);
}

export default function FactionMembersList({ navigate }: FactionMembersListProps): ReactElement {
	const handleClose = () => {
		navigate('faction');
	};

	// Ref для контейнера выпадающих окон
	const dropdownContainerRef = useRef<HTMLDivElement>(null);
	const [members, setMembers] = useState<FactionMember[]>([]);
	const [, setTotal] = useState<number>(0);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let abort = false;
		const load = async () => {
			try {
				setIsLoading(true);
				setError(null);
				const resp = await fetchMyFactionMembers(100, 0);
				if (abort) return;
				setMembers(resp.members);
				setTotal(resp.total);
			} catch (e) {
				if (abort) return;
				setError(e instanceof Error ? e.message : 'Failed to load members');
			} finally {
				if (!abort) setIsLoading(false);
			}
		};
		load();
		return () => { abort = true; };
	}, []);

	// Обработчик горизонтального скролла колесиком мыши
	const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
		const container = e.currentTarget;
		// Предотвращаем вертикальный скролл
		e.preventDefault();
		// Скроллим горизонтально
		container.scrollLeft += e.deltaY;
	};

	return (
		<>
		<ModalContainer onClose={handleClose} width={358} height={600} animateAppear appearDurationMs={400}>
			{/* Кастомный заголовок в две строки */}
			<>
				{/* Контур (stroke) - первая строка */}
				<h3 style={{
					...BoldTitle(),
					margin: 0,
					position: 'absolute',
					top: 14,
					left: 16,
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					zIndex: 1
				} as React.CSSProperties}>faction</h3>
				{/* Заливка (fill) - первая строка */}
				<h3 style={{
					...BoldTitle(),
					margin: 0,
					position: 'absolute',
					top: 14,
					left: 16,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					zIndex: 2
				} as React.CSSProperties}>faction</h3>
				
			{/* Контур (stroke) - вторая строка */}
			<h3 style={{
				...BoldTitle(),
				margin: 0,
				position: 'absolute',
				top: 44,
				left: 16,
				color: 'transparent',
				WebkitTextStroke: `2.5px ${colors.black}`,
				textStroke: `2.5px ${colors.black}`,
				zIndex: 1
			} as React.CSSProperties}>member list</h3>
			{/* Заливка (fill) - вторая строка */}
			<h3 style={{
				...BoldTitle(),
				margin: 0,
				position: 'absolute',
				top: 44,
				left: 16,
				WebkitTextStroke: '0 transparent',
				textStroke: '0 transparent',
				textShadow: 'none',
				color: colors.white,
				zIndex: 2
			} as React.CSSProperties}>member list</h3>
		</>
		
	<ScrollPanel 
		top={100} 
		left={0} 
		width={354} 
		height={74}
		direction="horizontal"
		noBorder={true}
		onWheel={handleWheel}
	>
		<div style={{ 
			position: 'relative',
			minWidth: 506, // 340 (left последнего селектора) + 150 (width селектора) + 16 (отступ справа) = 506
			width: 'max-content',
			height: '100%'
		}}>
			<div style={{ position: 'absolute', top: 20, left: 14, zIndex: 10 }}>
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
			
			<div style={{ position: 'absolute', top: 20, left: 177, zIndex: 10 }}>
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
			
			<div style={{ position: 'absolute', top: 20, left: 340, zIndex: 10 }}>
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
	
	<ScrollPanel 
		top={184} 
		left={-1} 
		width={356} 
		height={413}
		direction="vertical"
		noBorder={true}
	>
		{/* Loading / Error */}
		{isLoading && (
			<div style={{ padding: 16, color: colors.white, fontFamily: 'Bowlby One SC' }}>Loading...</div>
		)}
		{error && !isLoading && (
			<div style={{ padding: 16, color: colors.red, fontFamily: 'Bowlby One SC' }}>{error}</div>
		)}

		{/* Members list */}
		<div style={{ position: 'relative', width: '100%', minHeight: 10 }}>
			{members.map((m, idx) => (
				<MemberCard
					key={m.user_id}
					top={idx * 204}
					badgeType={idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : 'common'}
					avatar={idx === 0 ? top1Photo : idx === 1 ? top2Photo : idx === 2 ? top3Photo : top3Photo}
					name={m.user_id.slice(0, 8)}
					role={(m.role || 'MEMBER').toLowerCase()}
					level={1}
					status={`Joined ${new Date(m.joined_at as any).toLocaleString()}`}
					attack={1000 - idx * 50}
					defence={800 - idx * 40}
					contribution={5000 - idx * 100}
					rank={idx + 1}
					navigate={navigate}
				/>
			))}
			{/* Spacer for scroll end */}
			<div style={{ height: 10 + members.length * 4 }} />
		</div>
	</ScrollPanel>
	
		</ModalContainer>
		
		{/* Контейнер для выпадающих окон - вынесен наружу модального контейнера */}
		<div 
			ref={dropdownContainerRef}
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '100%',
				pointerEvents: 'none', // Не блокируем клики на фон
				zIndex: 1100, // Выше модального окна и контента
			}}
		>
			{/* Выпадающие окна будут рендериться сюда через Portal */}
			<div style={{ position: 'relative', width: '100%', height: '100%' }} />
		</div>
		</>
	);
}

