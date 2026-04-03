import type { ReactElement } from 'react';
import { useRef, useEffect, useState, useLayoutEffect } from 'react';
import { fetchMyFactionMembers, type FactionMember } from '../../../api/fractions';
import RankBadge, { getRankBadgeExtraWidth } from '../../../shared/widgets/RankBadge';
import type { RankBadgeType } from '../../../shared/widgets/RankBadge';
import { tokenManager } from '../../../mock/tokens';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { BoldTitle, DonationThinText, DonationThinTextFill, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import { Selector, ScrollPanel, Button, MemberCardContainer } from '../../../shared/widgets';
import ButtonMaskOverlay from '../../../shared/widgets/ButtonMaskOverlay';
import defaultAvatar from '../../../assets/profile_photos/top1don.jpg'; // Используется как fallback
import attackIcon from '../../../assets/common/attack.png';
import defenceIcon from '../../../assets/common/defend.png';
import coinIcon from '../../../assets/common/coin.png';
import triangleIcon from '../../../assets/main_menu/triangle.png';
import { useTranslation } from '../../../localization';

// Helper функция для получения URL фото участника
const getMemberPhotoUrl = (photoUrl: string | null | undefined, fallback: string): string => {
	// console.log(`🖼️ [getMemberPhotoUrl] Input: "${photoUrl}", Fallback: "${fallback}"`);
	// Если есть реальный URL от API - используем его
	if (photoUrl && photoUrl.trim() !== '') {
		// console.log(`  ✅ Using API photo_url: "${photoUrl}"`);
		return photoUrl;
	}
	// Иначе используем fallback
	// console.log(`  ⚠️ Using fallback: "${fallback}"`);
	return fallback;
};

interface FactionMembersListProps {
    tile?: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player') => void;
	onSelectMember: (userId: string) => void;
}

// Компонент карточки члена фракции
interface MemberCardProps {
	top: number;
	badgeType: RankBadgeType;
	avatar: string;
	name: string;
	role: string;
	rawRole?: string; // Оригинальная роль: 'OWNER' | 'OFFICER' | 'MEMBER'
	level: number;
	status: string;
	attack: number;
	defence: number;
	contribution: number;
	rank: number;
	userId: string;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player') => void;
	onSelectMember: (userId: string) => void;
	showActions?: boolean;
	containerHeight?: number;
}

function MemberCard({
	top,
	badgeType,
	avatar,
	name,
	role,
	rawRole,
	status,
	attack,
	defence,
	contribution,
	rank,
	userId,
	navigate,
	onSelectMember,
	showActions,
	containerHeight
}: MemberCardProps): ReactElement {
	const { t } = useTranslation();
	const badgeExtraWidth = getRankBadgeExtraWidth(rank);
	const avatarLeft = 56 + badgeExtraWidth;
	const textLeft = 104 + badgeExtraWidth;

	return (
		<MemberCardContainer top={top} width={326} height={containerHeight ?? 194}>
		{/* Бейдж с рангом */}
		<RankBadge rank={rank} badgeType={badgeType} top={8} left={12} size={32} />

		{/* Квадрат с фото */}
		<div style={{
			position: 'absolute',
			top: 8,
			left: avatarLeft,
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
			left: textLeft,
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
		...DonationThinTextFill(),
		position: 'absolute',
		top: 10,
		left: textLeft,
		textTransform: 'none',
		fontSize: 16,
		letterSpacing: '1px'
	} as React.CSSProperties}>
		{name}
	</div>

		{/* Текст role - контур */}
		<div style={{
			...SmallCursiveSubTitle({}),
			position: 'absolute',
			top: 24,
			left: textLeft,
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
			left: textLeft,
			fontSize: 14,
			letterSpacing: '1px',
			WebkitTextStroke: '0 transparent',
			textShadow: 'none'
		} as React.CSSProperties}>
			{role}
		</div>

	{/* Прямоугольник для дополнительной информации */}
	<div style={{
		position: 'absolute',
		top: 58,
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
					height: 20,
					transform: 'scaleX(-1)',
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
					height: 20,
					objectFit: 'contain',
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
				height: 20,
				transform: 'scaleX(-1)'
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
		{showActions && (
		<div style={{
			position: 'absolute',
			bottom: 16,
			left: 12
		}}>
			<Button
				text={t('map/faction/members_list/button_exclude')}
				width={147}
				height={36}
				palette="red"
				onClick={() => { onSelectMember(userId); navigate('remove_player'); }}
			/>
		</div>
		)}
		
		{/* Кнопка "increase" */}
		{showActions && (
		<div style={{
			position: 'absolute',
			bottom: 16,
			right: 12,
			overflow: 'hidden',
			borderRadius: 10
		}}>
			<Button
				text={t('map/faction/members_list/button_increase')}
				width={147}
				height={36}
				palette="blue"
				onClick={() => { onSelectMember(userId); navigate('promote_player'); }}
			/>
			{/* ButtonMaskOverlay для блокировки кнопки повышения офицеров */}
			{rawRole === 'OFFICER' && (
				<ButtonMaskOverlay
					top={0}
					left={0}
					width={147}
					height={36}
					isVisible={true}
					zIndex={20}
					opacity={0.5}
				/>
			)}
		</div>
		)}
		</MemberCardContainer>
	);
}

export default function FactionMembersList({ navigate, onSelectMember }: FactionMembersListProps): ReactElement {
	const MEMBERS_BATCH_SIZE = 20;
	const modalHeight = 600;
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	
	const handleClose = () => {
		navigate('faction');
	};

	// Ref для контейнера выпадающих окон
	const modalContentRef = useRef<HTMLDivElement>(null);
	const dropdownContainerRef = useRef<HTMLDivElement>(null);
	const membersPanelHostRef = useRef<HTMLDivElement>(null);
	const membersScrollRef = useRef<HTMLDivElement | null>(null);
	const previousMembersScrollTopRef = useRef(0);
	const [modalRenderedHeight, setModalRenderedHeight] = useState<number>(modalHeight);
	const [visibleMembersCount, setVisibleMembersCount] = useState<number>(MEMBERS_BATCH_SIZE);
	const [membersScrollTop, setMembersScrollTop] = useState<number>(0);
	const [isScrollTopButtonMounted, setIsScrollTopButtonMounted] = useState(false);
	const [isScrollTopButtonVisible, setIsScrollTopButtonVisible] = useState(false);
	const [isScrollTopButtonSuppressed, setIsScrollTopButtonSuppressed] = useState(false);
	const [isScrollTopIconSpinning, setIsScrollTopIconSpinning] = useState(false);

	const [members, setMembers] = useState<FactionMember[]>([]);
	const [roleFilter, setRoleFilter] = useState<'ALL' | 'OWNER' | 'OFFICER' | 'MEMBER'>('ALL');
	const [attackFilter, setAttackFilter] = useState<'ALL' | 'LOW' | 'MID' | 'HIGH'>('ALL');
	const [defenceFilter, setDefenceFilter] = useState<'ALL' | 'LOW' | 'MID' | 'HIGH'>('ALL');
	const [, setTotal] = useState<number>(0);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [currentUserId, setCurrentUserId] = useState<string | null>(null);

	useEffect(() => {
		let abort = false;
		const load = async () => {
			try {
				setIsLoading(true);
				setError(null);
				const pageSize = 100;
				let offset = 0;
				let total = 0;
				const allMembers: FactionMember[] = [];
				do {
					const resp = await fetchMyFactionMembers(pageSize, offset);
					if (abort) return;
					total = resp.total;
					allMembers.push(...resp.members);
					offset += resp.members.length;
					if (resp.members.length === 0) break;
				} while (offset < total);
				if (abort) return;
				
			// DEBUG: Логируем данные участников для проверки photo_url
			// console.log('🔍 [FactionMembersList] Members data:', resp.members);
			// resp.members.forEach((m, idx) => {
			// 	console.log(`  Member ${idx}: ${m.first_name}, photo_url: "${m.photo_url}"`);
			// });
				
				setMembers(allMembers);
				setTotal(total);

				// resolve current user id from jwt or mock token
				let myId: string | null = null;
				try {
					const jwt = localStorage.getItem('jwt');
					if (jwt && jwt.split('.').length === 3) {
						const payload = JSON.parse(atob(jwt.split('.')[1]));
						if (payload?.id && typeof payload.id === 'string') myId = payload.id;
					}
				} catch {}
				if (!myId) {
					try {
						const tk = tokenManager.getCurrentToken();
						const parts = tk.token.split('.');
						if (parts.length === 3) {
							const payload = JSON.parse(atob(parts[1]));
							if (payload?.id && typeof payload.id === 'string') myId = payload.id;
						}
					} catch {}
				}
				setCurrentUserId(myId);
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

	// API действия выполняются в модалках; тут только навигация/выбор участника

	// Обработчик горизонтального скролла колесиком мыши
	const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
		const container = e.currentTarget;
		// Предотвращаем вертикальный скролл
		e.preventDefault();
		// Скроллим горизонтально
		container.scrollLeft += e.deltaY;
	};

	const myId = currentUserId;
	const myRole = (myId ? (members.find(x => x.user_id === myId)?.role || 'MEMBER') : 'MEMBER');
	const canManage = myRole === 'OWNER' || myRole === 'OFFICER';

	const filtered = members
		.filter(m => roleFilter === 'ALL' ? true : (m.role || 'MEMBER') === roleFilter)
		.filter(m => {
			const seed = Array.from(m.user_id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
			const mockAttack = 50 + (seed % 160);
			const mockDefence = 50 + ((seed >> 2) % 160);
			const attackVal = (typeof m.attack === 'number' && !isNaN(m.attack)) ? m.attack : mockAttack;
			const defenceVal = (typeof m.defense === 'number' && !isNaN(m.defense)) ? m.defense : mockDefence;
			const inAttack = attackFilter === 'ALL' || (attackFilter === 'LOW' && attackVal <= 50) || (attackFilter === 'MID' && attackVal > 50 && attackVal <= 150) || (attackFilter === 'HIGH' && attackVal > 150);
			const inDef = defenceFilter === 'ALL' || (defenceFilter === 'LOW' && defenceVal <= 50) || (defenceFilter === 'MID' && defenceVal > 50 && defenceVal <= 150) || (defenceFilter === 'HIGH' && defenceVal > 150);
			return inAttack && inDef;
		});

	const cardGap = 10;
	let contentTotalHeight = 0;
	const computedItems = filtered.map((m, index) => {
		const isSelf = myId ? (m.user_id === myId) : false;
		const showActions = canManage && !isSelf;
		const h = showActions ? 162 : 118;
		const item = { m, top: contentTotalHeight, height: h, showActions, index };
		contentTotalHeight += h + cardGap;
		return item;
	});
	if (filtered.length > 0) contentTotalHeight -= cardGap;

	const scrollPanelTop = 164;
	const maxScrollPanelHeight = 433;
	const bottomPadding = 16;
	const scrollPanelBottomMargin = 3;
	const scrollPanelHeight = Math.min(
		maxScrollPanelHeight,
		Math.max(100, modalRenderedHeight - scrollPanelTop - scrollPanelBottomMargin),
	);
	const visibleItems = computedItems.slice(0, visibleMembersCount);
	const visibleContentTotalHeight = visibleItems.length > 0
		? visibleItems[visibleItems.length - 1].top + visibleItems[visibleItems.length - 1].height
		: 0;
	const tenthCard = computedItems.length > 10 ? computedItems[9] : null;
	const scrollTopButtonThreshold = tenthCard ? (tenthCard.top + tenthCard.height) : Number.MAX_SAFE_INTEGER;
	const shouldShowScrollTopButton = !isScrollTopButtonSuppressed && membersScrollTop > scrollTopButtonThreshold;

	useEffect(() => {
		setVisibleMembersCount(Math.min(MEMBERS_BATCH_SIZE, filtered.length));
		setMembersScrollTop(0);
		setIsScrollTopButtonSuppressed(false);
		setIsScrollTopButtonVisible(false);
		setIsScrollTopButtonMounted(false);
		previousMembersScrollTopRef.current = 0;
		const scrollEl = membersScrollRef.current;
		if (scrollEl) scrollEl.scrollTop = 0;
	}, [members, roleFilter, attackFilter, defenceFilter, filtered.length]);

	useEffect(() => {
		if (shouldShowScrollTopButton) {
			setIsScrollTopButtonMounted(true);
			setIsScrollTopButtonVisible(true);
			return;
		}
		if (isScrollTopButtonMounted) {
			setIsScrollTopButtonVisible(false);
		}
	}, [shouldShowScrollTopButton, isScrollTopButtonMounted]);

	useEffect(() => {
		const host = membersPanelHostRef.current;
		if (!host) return;
		const scrollEl = host.querySelector<HTMLDivElement>('.scroll-panel');
		if (!scrollEl) return;
		membersScrollRef.current = scrollEl;

		const handleScroll = () => {
			const currentTop = scrollEl.scrollTop;
			if (isScrollTopButtonSuppressed && currentTop > previousMembersScrollTopRef.current) {
				setIsScrollTopButtonSuppressed(false);
			}
			previousMembersScrollTopRef.current = currentTop;
			setMembersScrollTop(currentTop);

			const nearBottom = currentTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 160;
			if (!nearBottom) return;

			setVisibleMembersCount((prev) => {
				if (prev >= filtered.length) return prev;
				return Math.min(filtered.length, prev + MEMBERS_BATCH_SIZE);
			});
		};

		scrollEl.addEventListener('scroll', handleScroll, { passive: true });
		handleScroll();

		return () => {
			scrollEl.removeEventListener('scroll', handleScroll);
		};
	}, [filtered.length, isScrollTopButtonSuppressed]);

	useLayoutEffect(() => {
		const el = modalContentRef.current;
		if (!el) return;
		const sync = () => {
			const h = el.offsetHeight;
			if (h > 0) setModalRenderedHeight(h);
		};
		sync();
		const ro = new ResizeObserver(sync);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	return (
		<>
	<ModalContainer 
		onClose={handleClose} 
		width={358} 
		height={modalHeight} 
			animateAppear 
			appearDurationMs={400} 
		closeButtonLeft={16}
		closeButtonPalette="blue"
		closeButtonChildrenPressDirection="left"
		closeButtonIconComponent={
			<div style={{
				transform: 'translate(0px, -7px) rotate(90deg)',
				pointerEvents: 'none',
				position: 'relative',
				width: 18,
				height: 13,
				flexShrink: 0,
			}}>
				<svg
					width="18"
					height="13"
					viewBox="0 0 18 13"
					style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
				>
					<polygon
						points="2,2 16,2 9,11.5"
						fill="#000000"
						stroke="#000000"
						strokeWidth="3"
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
				</svg>
				<svg
					width="14"
					height="9.5"
					viewBox="0 0 14 9.5"
					style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
				>
					<polygon
						points="1,1 13,1 7,8.5"
						fill="#ffffff"
						stroke="#ffffff"
						strokeWidth="1"
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
				</svg>
			</div>
		}
	>
		<div ref={modalContentRef} style={{ position: 'absolute', inset: 0 }}>
		<style>{`
			.members-scroll-top-button--enter {
				animation: playersScrollTopButtonEnter 260ms ease-out forwards;
			}
			.members-scroll-top-button--exit {
				animation: playersScrollTopButtonExit 240ms ease-in forwards;
			}
			.members-scroll-top-icon--spin {
				animation: playersScrollTopIconSpin 420ms ease-in-out;
			}
			.members-scroll-top-icon--appear-spin {
				animation: playersScrollTopIconAppearSpin 420ms ease-in-out;
			}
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
		`}</style>
		{/* Кастомный заголовок в две строки */}
			<div style={{ position: 'absolute', top: 0, left: 0, right: 0, overflow: 'visible', pointerEvents: 'none' }}>
			{/* Контур (stroke) - первая строка */}
			<h3 style={{
				...BoldTitle(),
				margin: 0,
				position: 'absolute',
				top: 12,
				left: isRussian ? 68 : '50%',
				transform: isRussian ? 'none' : 'translateX(-50%)',
				color: 'transparent',
				WebkitTextStroke: `2.5px ${colors.black}`,
				textStroke: `2.5px ${colors.black}`,
				zIndex: 1
			} as React.CSSProperties}>{t('map/faction/members_list/title_line1')}</h3>
			{/* Заливка (fill) - первая строка */}
			<h3 style={{
				...BoldTitle(),
				margin: 0,
				position: 'absolute',
				top: 12,
				left: isRussian ? 68 : '50%',
				transform: isRussian ? 'none' : 'translateX(-50%)',
				WebkitTextStroke: '0 transparent',
				textStroke: '0 transparent',
				textShadow: 'none',
				color: colors.white,
				zIndex: 2
			} as React.CSSProperties}>{t('map/faction/members_list/title_line1')}</h3>
			
		{/* Контур (stroke) - вторая строка */}
		<h3 style={{
			...BoldTitle(),
			margin: 0,
			position: 'absolute',
			top: 42,
			left: isRussian ? 68 : '50%',
			transform: isRussian ? 'none' : 'translateX(-50%)',
			color: 'transparent',
			WebkitTextStroke: `2.5px ${colors.black}`,
			textStroke: `2.5px ${colors.black}`,
			zIndex: 1
		} as React.CSSProperties}>{t('map/faction/members_list/title_line2')}</h3>
		{/* Заливка (fill) - вторая строка */}
		<h3 style={{
			...BoldTitle(),
			margin: 0,
			position: 'absolute',
			top: 42,
			left: isRussian ? 68 : '50%',
			transform: isRussian ? 'none' : 'translateX(-50%)',
			WebkitTextStroke: '0 transparent',
			textStroke: '0 transparent',
			textShadow: 'none',
			color: colors.white,
			zIndex: 2
		} as React.CSSProperties}>{t('map/faction/members_list/title_line2')}</h3>
		</div>
		
	<ScrollPanel 
		top={80} 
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
					text={attackFilter === 'ALL' ? t('map/faction/members_list/filter_all_levels') : attackFilter === 'LOW' ? t('map/faction/members_list/filter_low') : attackFilter === 'MID' ? t('map/faction/members_list/filter_mid') : t('map/faction/members_list/filter_high')}
					label={t('map/common/attack')}
					top={0}
					left={0}
					width={150}
					height={44}
					dropdownContainer={dropdownContainerRef.current}
					options={[ t('map/faction/members_list/filter_all_levels'), t('map/faction/members_list/filter_low'), t('map/faction/members_list/filter_mid'), t('map/faction/members_list/filter_high') ]}
					onChange={(val) => {
						if (val.includes('1-50')) setAttackFilter('LOW');
						else if (val.includes('51-150')) setAttackFilter('MID');
						else if (val.includes('151+')) setAttackFilter('HIGH');
						else setAttackFilter('ALL');
					}}
				/>
			</div>
			
			<div style={{ position: 'absolute', top: 20, left: 177, zIndex: 10 }}>
				<Selector 
					text={defenceFilter === 'ALL' ? t('map/faction/members_list/filter_all_levels') : defenceFilter === 'LOW' ? t('map/faction/members_list/filter_low') : defenceFilter === 'MID' ? t('map/faction/members_list/filter_mid') : t('map/faction/members_list/filter_high')}
					label={t('map/common/defence')}
					top={0}
					left={0}
					width={150}
					height={44}
					dropdownContainer={dropdownContainerRef.current}
					options={[ t('map/faction/members_list/filter_all_levels'), t('map/faction/members_list/filter_low'), t('map/faction/members_list/filter_mid'), t('map/faction/members_list/filter_high') ]}
					onChange={(val) => {
						if (val.includes('1-50')) setDefenceFilter('LOW');
						else if (val.includes('51-150')) setDefenceFilter('MID');
						else if (val.includes('151+')) setDefenceFilter('HIGH');
						else setDefenceFilter('ALL');
					}}
				/>
			</div>
			
			<div style={{ position: 'absolute', top: 20, left: 340, zIndex: 10 }}>
				<Selector 
					text={roleFilter === 'ALL' ? t('map/faction/members_list/filter_all') : roleFilter === 'OWNER' ? t('map/faction/members_list/role_owner') : roleFilter === 'OFFICER' ? t('map/faction/members_list/role_officer') : t('map/faction/members_list/role_member')}
					label={t('map/faction/members_list/label_role')}
					top={0}
					left={0}
					width={150}
					height={44}
					dropdownContainer={dropdownContainerRef.current}
					options={[ t('map/faction/members_list/filter_all'), t('map/faction/members_list/role_owner'), t('map/faction/members_list/role_officer'), t('map/faction/members_list/role_member') ]}
					onChange={(val) => {
						const allText = t('map/faction/members_list/filter_all');
						const ownerText = t('map/faction/members_list/role_owner');
						const officerText = t('map/faction/members_list/role_officer');
						if (val === allText) setRoleFilter('ALL');
						else if (val === ownerText) setRoleFilter('OWNER');
						else if (val === officerText) setRoleFilter('OFFICER');
						else setRoleFilter('MEMBER');
					}}
				/>
			</div>
		</div>
	</ScrollPanel>
	
	{/* Верхняя внутренняя тень */}
	<div style={{
		position: 'absolute',
		top: 164,
		left: -1,
		width: 356,
		height: 10,
		background: `linear-gradient(to bottom, ${colors.blue_dark_container}, transparent)`,
		pointerEvents: 'none',
		zIndex: 200,
	}} />
	
	{/* Нижняя внутренняя тень */}
	<div style={{
		position: 'absolute',
		top: scrollPanelTop + scrollPanelHeight - 10,
		left: -1,
		width: 356,
		height: 10,
		background: `linear-gradient(to top, ${colors.blue_dark_container}, transparent)`,
		pointerEvents: 'none',
		zIndex: 200,
	}} />
	
	<div
		ref={membersPanelHostRef}
		style={{
			position: 'absolute',
			top: scrollPanelTop,
			left: -1,
			width: 356,
			height: scrollPanelHeight,
		}}
	>
		<ScrollPanel 
			top={0} 
			left={0} 
			width={356} 
			height={scrollPanelHeight}
			direction="vertical"
			noBorder={true}
		>
			<div style={{ width: '100%', height: 10, flexShrink: 0 }} />
			{/* Loading / Error */}
			{isLoading && (
				<div style={{ padding: 16, color: colors.white, fontFamily: 'Bowlby One SC' }}>{t('map/faction/members_list/loading')}</div>
			)}
			{error && !isLoading && (
				<div style={{ padding: 16, color: colors.red, fontFamily: 'Bowlby One SC' }}>{error}</div>
			)}

			{/* Members list */}
			<div style={{ position: 'relative', width: '100%', height: Math.max(10, visibleContentTotalHeight + bottomPadding) }}>
				{visibleItems.map((it) => {
					const rawRole = (it.m.role || 'MEMBER');
					const roleKey = rawRole === 'OWNER' ? 'map/faction/members_list/role_owner' : rawRole === 'OFFICER' ? 'map/faction/members_list/role_officer' : 'map/faction/members_list/role_member';
					const localizedRole = t(roleKey);
					const joinedDate = new Date(it.m.joined_at as any).toLocaleString();
					const joinedStatus = t('map/faction/members_list/joined', { date: joinedDate });
					return (
						<MemberCard
							key={it.m.user_id}
							top={it.top}
							badgeType={it.index === 0 ? 'gold' : it.index === 1 ? 'silver' : it.index === 2 ? 'bronze' : 'common'}
							avatar={getMemberPhotoUrl(it.m.photo_url, defaultAvatar)}
							name={it.m.first_name || it.m.user_id.slice(0, 8)}
							role={localizedRole}
							rawRole={rawRole}
							level={1}
							status={joinedStatus}
							attack={it.m.attack ?? (() => { const s = Array.from(it.m.user_id).reduce((a,c)=>a+c.charCodeAt(0),0); return 50 + (s % 160); })()}
							defence={it.m.defense ?? (() => { const s = Array.from(it.m.user_id).reduce((a,c)=>a+c.charCodeAt(0),0); return 50 + ((s >> 2) % 160); })()}
							contribution={it.m.gold_balance ?? 0}
							rank={it.index + 1}
							userId={it.m.user_id}
							navigate={navigate}
							onSelectMember={onSelectMember}
							showActions={it.showActions}
							containerHeight={it.height}
						/>
					);
				})}
			</div>
		</ScrollPanel>

		{isScrollTopButtonMounted && (
			<div
				className={isScrollTopButtonVisible ? 'members-scroll-top-button--enter' : 'members-scroll-top-button--exit'}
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
					zIndex: 260,
				}}
			>
				<div style={{ position: 'relative', width: '100%', height: '100%' }}>
					<Button
						palette="blue"
						width={44}
						height={44}
						onClick={() => {
							setIsScrollTopIconSpinning(true);
							setIsScrollTopButtonSuppressed(true);
							const scrollEl = membersScrollRef.current;
							if (!scrollEl) return;
							scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
						}}
					/>
					<div
						className={isScrollTopIconSpinning
							? 'members-scroll-top-icon--spin'
							: (isScrollTopButtonVisible ? 'members-scroll-top-icon--appear-spin' : '')}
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
	
		</div>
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

