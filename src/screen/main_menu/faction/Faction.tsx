import type { ReactElement } from 'react';
import React from 'react';
import { useEffect, useState } from 'react';
import { fetchMyFaction, fetchFactionById, fetchMyFactionMembers, fetchFactionMembersById, uploadFactionAvatar, type FactionSummary, type FactionMember, type FactionResponse } from '../../../api/fractions';
import { upgradeCapital } from '../../../api/game';
import { fetchUserProfile } from '../../../api/game';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, ButtonText } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ScrollPanel, DonorCard, Button, ButtonMaskOverlay /* MemberCardContainer */ } from '../../../shared/widgets';
// import { ProgressBar } from '../../../shared/widgets/progress';
import coin from '../../../assets/common/coin.png';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import defaultAvatar from '../../../assets/profile_photos/top1don.jpg'; // Используется как fallback
// import penIcon from '../../../assets/tile-info/pen.svg';
// import trashcanIcon from '../../../assets/tile-info/trashcan.svg';
// import top1don from '../../../assets/profile_photos/top1don.jpg';
// import top2don from '../../../assets/profile_photos/top2don.jpg';
// import top3don from '../../../assets/profile_photos/top3don.jpg';
// import penIcon from '../../../assets/tile-info/pen.svg';
// import trashcanIcon from '../../../assets/tile-info/trashcan.svg';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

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

interface FactionProps {
	tile?: ApiTile; // передаем кликнутую клетку столицы (чтобы показать x/y/zone/level без tiles[])
	onClose: () => void;
	role: Role;
    navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' /* | 'create_task' | 'delete_task' | 'update_task' | 'coalitions' */) => void;
	// tasksCount: number;
	onSetNotification?: (notification: { text: string; palette: 'green' | 'red' } | null) => void;
	targetFactionId?: string; // ID фракции для отображения (если не указан - показываем свою фракцию)
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	triggerUpgradeAnimation?: boolean; // Триггер для запуска анимации извне
}

export default function Faction({ tile, onClose, role: currentUserRole, navigate, /* tasksCount, */ onSetNotification, targetFactionId, triggerUpgradeAnimation }: FactionProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	void currentUserRole;
    // const [isCoalitionsButtonPressed, setIsCoalitionsButtonPressed] = React.useState(false);
	const [isUpgradeCapitalButtonPressed, setIsUpgradeCapitalButtonPressed] = React.useState(false);
	const [isCapitalUpgrading, setIsCapitalUpgrading] = React.useState(false);
	const [textAnimationPhase, setTextAnimationPhase] = React.useState(0); // 0 = начальная, 1 = после первого слайда, 2 = телепорт, 3 = второй слайд
	const [disableTransition, setDisableTransition] = React.useState(false);
	const [myData, setMyData] = useState<FactionSummary | null>(null);
	const [foreignFaction, setForeignFaction] = useState<FactionResponse | null>(null);
	const [membersTotal, setMembersTotal] = useState<number>(0);
	const [members, setMembers] = useState<FactionMember[]>([]);
	const [, setLoading] = useState<boolean>(false);
    const [, setError] = useState<string | null>(null);
    const [isOwner, setIsOwner] = useState<boolean>(false);
	const [isCurrentUserStreamer, setIsCurrentUserStreamer] = useState<boolean>(false);
	const [isReplaceAvatarModalOpen, setIsReplaceAvatarModalOpen] = useState<boolean>(false);
	const [isFactionAvatarUploading, setIsFactionAvatarUploading] = useState<boolean>(false);
	const [factionAvatarPreviewUrl, setFactionAvatarPreviewUrl] = useState<string | null>(null);
	const [pendingFactionAvatarFile, setPendingFactionAvatarFile] = useState<File | null>(null);
	const factionAvatarInputRef = React.useRef<HTMLInputElement>(null);

	useEffect(() => {
		let abort = false;
		const load = async () => {
			try {
				setLoading(true);
				setError(null);

				// Чужая фракция: бек возвращает только FactionResponse (без tiles/mines)
				if (targetFactionId) {
					const [faction, membersResp] = await Promise.all([
						fetchFactionById(targetFactionId),
						fetchFactionMembersById(targetFactionId, 10, 0),
					]);
					if (abort) return;
					setForeignFaction(faction);
					setMyData(null);
					setMembersTotal(membersResp.total);
					setMembers(membersResp.members);
					setIsOwner(false);
					setIsCurrentUserStreamer(false);
					setFactionAvatarPreviewUrl(null);
					setPendingFactionAvatarFile(null);
					return;
				}

				// Своя фракция: подробный ответ FactionSummary
				const [factionSummary, membersResp, profile] = await Promise.all([
					fetchMyFaction(),
					fetchMyFactionMembers(10, 0),
					fetchUserProfile(),
				]);
				if (abort) return;

				setMyData(factionSummary);
				setForeignFaction(null);
				setMembersTotal(membersResp.total);
				setMembers(membersResp.members);

				const currentUserId = profile?.id;
				const ownerId = factionSummary?.faction?.owner_id ?? undefined;
				setIsOwner(!!currentUserId && !!ownerId && currentUserId === ownerId);
				setIsCurrentUserStreamer(!!profile?.is_streamer);
				setFactionAvatarPreviewUrl(null);
				setPendingFactionAvatarFile(null);
			} catch (e) {
				if (abort) return;
				setError(e instanceof Error ? e.message : 'Failed to load faction');
			} finally {
				if (!abort) setLoading(false);
			}
		};
		load();
		return () => { abort = true; };
	}, [targetFactionId]);

	const handleFactionAvatarFileSelect = async (file: File): Promise<void> => {
		if (!file.type.startsWith('image/')) {
			return;
		}
		if (factionAvatarPreviewUrl) {
			URL.revokeObjectURL(factionAvatarPreviewUrl);
		}
		const objectUrl = URL.createObjectURL(file);
		setFactionAvatarPreviewUrl(objectUrl);
		setPendingFactionAvatarFile(file);
		// Allow selecting the same file again
		if (factionAvatarInputRef.current) {
			factionAvatarInputRef.current.value = '';
		}
	};

	const handleSaveFactionAvatar = async (): Promise<void> => {
		if (!pendingFactionAvatarFile) {
			return;
		}
		setIsFactionAvatarUploading(true);
		try {
			await uploadFactionAvatar(pendingFactionAvatarFile);
			const refreshed = await fetchMyFaction();
			setMyData(refreshed);
			if (factionAvatarPreviewUrl) {
				URL.revokeObjectURL(factionAvatarPreviewUrl);
			}
			setFactionAvatarPreviewUrl(null);
			setPendingFactionAvatarFile(null);
		} catch (error) {
			console.error('❌ Failed to upload faction avatar:', error);
		} finally {
			setIsFactionAvatarUploading(false);
		}
	};

	const handleCloseReplaceAvatarModal = (): void => {
		if (factionAvatarPreviewUrl) {
			URL.revokeObjectURL(factionAvatarPreviewUrl);
		}
		setFactionAvatarPreviewUrl(null);
		setPendingFactionAvatarFile(null);
		setIsReplaceAvatarModalOpen(false);
	};
	
	const startUpgradeAnimation = React.useCallback(() => {
		setIsCapitalUpgrading(true);
		setTextAnimationPhase(1); // Фаза 1: "Успех!" опускается сверху
		
		setTimeout(() => {
			setTextAnimationPhase(2); // Фаза 2: "До улучшения" опускается сверху
		}, 2000);
	}, []);
	
	// Эффект для запуска анимации извне через prop
	React.useEffect(() => {
		if (triggerUpgradeAnimation && !isCapitalUpgrading) {
			startUpgradeAnimation();
		}
	}, [triggerUpgradeAnimation, isCapitalUpgrading, startUpgradeAnimation]);

	const handleUpgradeCapital = async () => {
		if (isCapitalUpgrading || isCapitalUpgradeActive) return;
		
		try {
			await upgradeCapital();
			onSetNotification?.({ text: t('map/faction/upgrade_success'), palette: 'green' });
			startUpgradeAnimation();
			try {
				const updated = await fetchMyFaction();
				setMyData(updated);
			} catch {
			}
		} catch (error: any) {
			const raw = typeof error?.detail === 'string' ? error.detail.toLowerCase() : '';
			if (raw.includes('already in progress') || raw.includes('в процессе')) {
				setTimeout(() => startUpgradeAnimation(), 100);
			} else if (raw.includes('max level') || raw.includes('максимальн')) {
				onSetNotification?.({ text: t('map/faction/upgrade_error_max_level'), palette: 'red' });
			} else if (raw.includes('not') && raw.includes('owner')) {
				onSetNotification?.({ text: t('map/faction/upgrade_error_not_owner'), palette: 'red' });
			} else {
				onSetNotification?.({ text: t('map/faction/upgrade_failed'), palette: 'red' });
			}
		}
	};
	
	// Определяем, просматриваем ли мы чужую фракцию
	const isForeignFaction = !!targetFactionId;

	const faction = isForeignFaction ? foreignFaction : myData?.faction;
	const tiles = isForeignFaction ? [] : (myData?.tiles ?? []);
	const mines = isForeignFaction ? [] : (myData?.mines ?? []);

	// Backend: /api/factions/my может вернуть capital_upgrade (тайминг и параметры апгрейда столицы)
	const capitalUpgrade = isForeignFaction ? null : (myData?.capital_upgrade ?? null);
	const isCapitalUpgradeActive = !!capitalUpgrade?.is_upgrade;

	// Таймер обратного отсчёта до завершения улучшения столицы
	const [upgradeEndTime, setUpgradeEndTime] = React.useState<number | null>(null);
	const [upgradeTimeLeft, setUpgradeTimeLeft] = React.useState<number>(0);
	const [upgradeCompleting, setUpgradeCompleting] = React.useState(false);
	const [noTransition, setNoTransition] = React.useState(false);
	const timerWasActive = React.useRef(false);

	React.useEffect(() => {
		if (capitalUpgrade?.end_time) {
			setUpgradeEndTime(capitalUpgrade.end_time);
		}
	}, [capitalUpgrade?.end_time]);

	React.useEffect(() => {
		if (!upgradeEndTime) {
			setUpgradeTimeLeft(0);
			return;
		}
		const tick = () => {
			const now = Math.floor(Date.now() / 1000);
			const left = Math.max(0, upgradeEndTime - now);
			setUpgradeTimeLeft(left);
			if (left > 0) timerWasActive.current = true;
			if (left === 0) clearInterval(id);
		};
		tick();
		const id = setInterval(tick, 1000);
		return () => clearInterval(id);
	}, [upgradeEndTime]);

	React.useEffect(() => {
		if (upgradeTimeLeft > 0 || !upgradeEndTime || !timerWasActive.current) return;
		timerWasActive.current = false;
		setTextAnimationPhase(2);
		setUpgradeCompleting(true);

		// Фаза 3: "Успех!" опускается
		const t1 = setTimeout(() => setTextAnimationPhase(3), 800);
		// Фаза 4: "Улучшить столицу" опускается
		const t2 = setTimeout(() => setTextAnimationPhase(4), 2800);
		// Мгновенный сброс на фазу 0 после завершения анимации фазы 4 (1с)
		const t3 = setTimeout(() => {
			setNoTransition(true);
			setTextAnimationPhase(0);
			setIsCapitalUpgrading(false);
			setUpgradeCompleting(false);
			setUpgradeEndTime(null);
			setMyData(prev => prev ? { ...prev, capital_upgrade: null } : prev);
		}, 4000);
		const t4 = setTimeout(() => setNoTransition(false), 4050);

		return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
	}, [upgradeTimeLeft, upgradeEndTime]);

	const formatTimeRemaining = (seconds: number): string => {
		const safe = Math.max(0, Math.floor(seconds));
		const h = Math.floor(safe / 3600);
		const m = Math.floor((safe % 3600) / 60);
		const s = safe % 60;
		return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	};

	const upgradeTimerText = formatTimeRemaining(upgradeTimeLeft);

	// Фазы: -1=пусто(загрузка), 0=Улучшить, 1=Успех!(старт), 2=Таймер, 3=Успех!(завершение), 4=Улучшить(конец)
	const dataLoaded = !!myData;
	const effectiveTextAnimationPhase = !dataLoaded
		? -1
		: upgradeCompleting
			? textAnimationPhase
			: (isCapitalUpgradeActive || isCapitalUpgrading) ? 2 : textAnimationPhase;
	const skipTransition = noTransition || (isCapitalUpgradeActive && !isCapitalUpgrading && !upgradeCompleting);

	// Анимация кнопки: "old" сидит в центре, "new" входит сверху и становится "old"
	const [stablePhase, setStablePhase] = React.useState(-1);
	const [enteringPhase, setEnteringPhase] = React.useState<number | null>(null);
	const [animStep, setAnimStep] = React.useState<'idle' | 'ready' | 'running'>('idle');
	const prevEffPhaseRef = React.useRef(-1);

	React.useEffect(() => {
		const newPhase = effectiveTextAnimationPhase;
		if (newPhase === prevEffPhaseRef.current) return;
		prevEffPhaseRef.current = newPhase;

		if (skipTransition) {
			setStablePhase(newPhase);
			setEnteringPhase(null);
			setAnimStep('idle');
			return;
		}

		setEnteringPhase(newPhase);
		setAnimStep('ready');

		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				setAnimStep('running');
			});
		});

		const timer = setTimeout(() => {
			setStablePhase(newPhase);
			setEnteringPhase(null);
			setAnimStep('idle');
		}, 1000);

		return () => clearTimeout(timer);
	}, [effectiveTextAnimationPhase, skipTransition]);

	const renderButtonContent = (phase: number) => {
		if (phase === -1) return null;
		if (phase === 0 || phase === 4) {
			return (
				<>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
						position: 'absolute',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_capital')}
					</div>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: '#ffffff',
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						position: 'absolute',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_capital')}
					</div>
				</>
			);
		}
		if (phase === 1 || phase === 3) {
			return (
				<>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
						position: 'absolute',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_success')}
					</div>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: '#ffffff',
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						position: 'absolute',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_success')}
					</div>
				</>
			);
		}
		// phase 2: timer
		return (
			<>
				<div style={{ position: 'relative', flexShrink: 0 }}>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_timer_label')}
					</div>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: '#ffffff',
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_timer_label')}
					</div>
				</div>
				<div style={{ position: 'relative', flexShrink: 0, top: isRussian ? -2 : 0 }}>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 6px)' : 'calc(var(--font-size-button) + 4px)',
						color: 'transparent',
					} as React.CSSProperties}>
						{upgradeTimerText}
					</div>
					<div style={{
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 6px)' : 'calc(var(--font-size-button) + 4px)',
						color: '#ffffff',
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{upgradeTimerText}
					</div>
				</div>
			</>
		);
	};
	
	const shortTeamName =
		faction?.name?.length && faction.name.length > 12
			? faction.name.substring(0, 12)
			: faction?.name;

	const teamName = shortTeamName || t('map/faction/default_team_name');
	const ownerName =
		faction?.owner_name ||
		(faction?.owner_id ? faction.owner_id.slice(0, 8) : t('map/faction/default_owner_name'));
	// Для чужой фракции бек не дает tiles[], поэтому берем координаты/зону/уровень из кликнутого тайла столицы.
	const capitalTile =
		(isForeignFaction ? tile : tiles.find((t: ApiTile) => t.id === faction?.capital_tile_id)) || null;
	const territory = getLocalizedZone(capitalTile?.zone || 'SOUTH', t);
	const levelValue = String(capitalTile?.level ?? 1);
	const cellsCountText = t('map/faction/number_of_cells', { count: isForeignFaction ? (faction?.total_tiles ?? 0) : tiles.length });
	const minesCountText = t('map/faction/number_of_mines', { count: mines.length });
	const treasuryText = t('map/faction/treasury', { amount: faction?.gold_balance ?? 0 });
	const participantsText = `${membersTotal || 0}/100`;
	const attackValue = isForeignFaction ? (faction?.attack ?? 0) : (myData?.attack ?? 0);
	const defenseValue = isForeignFaction ? (faction?.defense ?? 0) : (myData?.defense ?? 0);
	const hasUpgradeCapitalButton = !targetFactionId && isCurrentUserStreamer;
	const scrollBottomSpacerTop = targetFactionId ? 602 : (hasUpgradeCapitalButton ? 662 : 610);
	const factionGerbImageUrl = factionAvatarPreviewUrl || faction?.avatar_url || null;
	const factionAvatarImageUrl = factionAvatarPreviewUrl || faction?.avatar_url || null;
	
		return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={618}
			maxHeight={618}
			adaptiveHeight={true}
			topOffset={62}
			bottomOffset={88}
			animateAppear
			appearDurationMs={400}
			title={t('map/faction/title')}
		>
			
		{/* Невидимый контейнер со скроллингом */}
		<div style={{
			position: 'absolute',
			top: 62,
			left: '50%',
			bottom: 0,
			transform: 'translateX(-50%)',
			width: 358,
			overflowY: 'auto',
			overflowX: 'hidden',
			// Прячем scrollbar
			scrollbarWidth: 'none', // Firefox
			msOverflowStyle: 'none', // IE/Edge
		}}>
				{/* Скрыть scrollbar для webkit браузеров */}
				<style>{`
					div::-webkit-scrollbar {
						display: none;
					}
				`}</style>
				
				{/* Контент */}
			<TeamInfo 
				teamName={teamName} 
				ownerName={ownerName}
				top={0}
				width={326}
				height={290}
				gerbImageUrl={factionGerbImageUrl}
				showGerbPenIcon={!targetFactionId && isCurrentUserStreamer}
				onGerbPenClick={() => setIsReplaceAvatarModalOpen(true)}
			>
					{/* InfoBlock на TeamInfo */}
					<InfoBlock
						top={94}
						left={-1}
						width={162.5}
						height={58}
						leftLabel={t('map/tile_info/territory')}
						leftValue={territory}
						rightLabel={t('map/tile_info/level')}
						rightValue={levelValue}
						borderRadius={0}
					/>
					
				{/* Дополнительный прямоугольник */}
				<div style={{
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
				}}>
						{/* Вертикальная линия */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: 7,
							background: colors.blue_outline,
						}} />
						
						{/* Горизонтальная линия */}
						<div style={{
							position: 'absolute',
							top: 7,
							left: 0,
							width: '100%',
							height: 1,
							background: colors.blue_outline,
						}} />
						
				{/* Внутренний прямоугольник */}
				<div style={{
					position: 'absolute',
					top: 12,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 302,
					height: 108,
					background: colors.blue_dark_container,
					boxShadow: 'inset 0 4px 0 rgba(0, 0, 0, 0.25)',
					borderRadius: 12,
				}}>
					{/* Текст number of cells - контур */}
					<div style={{
						position: 'absolute',
						top: 16,
						left: 12,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 16,
							lineHeight: '12px',
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							textStroke: `2px ${colors.black}`,
						} as React.CSSProperties}>
							{cellsCountText}
						</div>
					{/* Текст number of cells - заливка */}
					<div style={{
						position: 'absolute',
						top: 16,
						left: 12,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 16,
							lineHeight: '12px',
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: 'none',
							zIndex: 1,
						} as React.CSSProperties}>
							{cellsCountText}
						</div>

					{/* Текст number of mines - контур */}
					<div style={{
						position: 'absolute',
						top: 46,
						left: 12,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 16,
							lineHeight: '12px',
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							textStroke: `2px ${colors.black}`,
						} as React.CSSProperties}>
							{minesCountText}
						</div>
					{/* Текст number of mines - заливка */}
					<div style={{
						position: 'absolute',
						top: 46,
						left: 12,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 16,
							lineHeight: '12px',
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: 'none',
							zIndex: 1,
						} as React.CSSProperties}>
							{minesCountText}
						</div>

					{/* Контейнер для текста "treasury" и монетки */}
					<div style={{
						position: 'absolute',
						top: 72,
						left: 12,
								display: 'flex',
								alignItems: 'center',
								gap: 4,
							}}>
								{/* Обёртка для текста с двумя слоями */}
								<div style={{
									position: 'relative',
								}}>
									{/* Текст treasury - контур */}
									<div style={{
										position: 'relative',
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontWeight: 400,
										fontSize: 16,
										lineHeight: '12px',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
									} as React.CSSProperties}>
										{treasuryText}
									</div>
									{/* Текст treasury - заливка */}
									<div style={{
										position: 'absolute',
										top: 0,
										left: 0,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontWeight: 400,
										fontSize: 16,
										lineHeight: '12px',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 1,
									} as React.CSSProperties}>
										{treasuryText}
									</div>
								</div>
								{/* Монетка */}
								<img 
									src={coin}
									alt="Coin"
									style={{
										width: 20,
										height: 20,
										transform: 'scaleX(-1)',
									}}
								/>
							</div>
						</div>
					</div>
				</TeamInfo>
				
		{/* Новый контейнер с инфоблоком */}
		<div style={{
			position: 'absolute',
			top: 306,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 326,
					height: 58,
					border: `1px solid ${colors.black}`,
					borderRadius: 12,
					overflow: 'hidden',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}>
					<div style={{
						position: 'relative',
						width: 326,
						height: 58,
					}}>
					<InfoBlock
						top={0}
						left={-1}
						width={162.5}
						height={58}
						leftLabel={t('map/common/attack')}
						leftValue={String(attackValue)}
						rightLabel={t('map/common/defence')}
						rightValue={String(defenseValue)}
						labelFontSize={isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined}
					/>
					</div>
				</div>
				
	{/* Верхняя внутренняя тень скроллпанели */}
	<div style={{
		position: 'absolute',
		top: 430,
			left: 16,
			width: 326,
			height: 10,
			background: `linear-gradient(to bottom, ${colors.blue_dark_container}, transparent)`,
			pointerEvents: 'none',
			zIndex: 200,
		}} />
		
	{/* Нижняя внутренняя тень скроллпанели */}
	<div style={{
		position: 'absolute',
		top: 592,
			left: 16,
			width: 326,
			height: 10,
			background: `linear-gradient(to top, ${colors.blue_dark_container}, transparent)`,
			pointerEvents: 'none',
			zIndex: 200,
		}} />
		
	{/* Скроллируемая панель */}
	<ScrollPanel
		top={370}
			left={16}
			width={326}
			height={172}
			headerHeight={60}
					headerContent={
						<>
									{/* Текст participants - контур */}
							<div style={{
								...SmallTextStroke(),
								fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined,
								position: 'absolute',
								top: 2,
								left: 16,
							} as React.CSSProperties}>
								{t('map/faction/participants')}
							</div>
									{/* Текст participants - заливка */}
							<div style={{
								...SmallTextFill(),
								fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined,
								position: 'absolute',
								top: 2,
								left: 16,
							} as React.CSSProperties}>
								{t('map/faction/participants')}
							</div>
							
									{/* Текст participants count - контур */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 24,
								left: 16,
							} as React.CSSProperties}>
										{participantsText}
							</div>
									{/* Текст participants count - заливка */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 24,
								left: 16,
							} as React.CSSProperties}>
										{participantsText}
							</div>
						</>
					}
				>
				<div style={{ 
					padding: 8,
					display: 'flex',
					flexDirection: 'column',
					gap: 8
				}}>
                    {members.slice(0, 3).map((m, idx) => {
						const role = (m.role || 'MEMBER').toLowerCase();
						const roleText = role === 'owner' 
							? t('map/faction/role_owner') 
							: t('map/faction/role_member');
						return (
							<DonorCard
								key={m.user_id}
								rank={idx + 1}
								name={m.first_name || m.user_id.slice(0, 8)}
								owner={roleText}
								amount={m.gold_balance ?? 0}
								photo={getMemberPhotoUrl(m.photo_url, defaultAvatar)}
								badgeType={idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze'}
							/>
						);
					})}
					{members.length === 0 && (
						<div style={{
							padding: 8,
							color: colors.white,
							fontFamily: 'Bowlby One SC, cursive, sans-serif'
						}}>
							{t('map/faction/no_members_yet')}
						</div>
					)}
				</div>
				</ScrollPanel>
				
		{/* Кнопка View list - скрыта для чужих фракций */}
		{!isForeignFaction && (
		<Button
			palette="blue"
			top={384}
			right={32}
					width={113}
					height={36}
					zIndex={100}
					onClick={() => navigate('faction_members_list')}
					fontSize={isRussian ? 13 : 15}
				>
					{t('map/faction/button_view_list')}
				</Button>
			)}
				
				{/* Контейнер tasks с двумя состояниями - ЗАКОММЕНТИРОВАНО */}
				{/* 
				<div style={{
					position: 'absolute',
					top: 666,
					left: 16,
					width: 326,
					height: tasksCount === 0 ? 156 : 220,
					background: colors.blue_light_bright_container,
				border: `1px solid ${colors.black}`,
				borderRadius: 12,
				overflow: 'hidden',
				transition: 'height 0.3s ease-in-out 0.5s',
			}}>
					{/* Текст "tasks" - контур }
					<div style={{
						...SmallTextStroke(),
						fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined,
						position: 'absolute',
						top: 0,
						left: 16,
					} as React.CSSProperties}>
						{t('map/faction/tasks')}
					</div>
					{/* Текст "tasks" - заливка }
					<div style={{
						...SmallTextFill(),
						fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined,
						position: 'absolute',
						top: 0,
						left: 16,
					} as React.CSSProperties}>
						{t('map/faction/tasks')}
					</div>
					
					{/* Текст с количеством задач - контур }
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 18,
						position: 'absolute',
						top: 22,
						left: 16,
					} as React.CSSProperties}>
						{tasksCount}
					</div>
					{/* Текст с количеством задач - заливка }
					<div style={{
						...MediumValueTextFill(),
						fontSize: 18,
						position: 'absolute',
						top: 22,
						left: 16,
					} as React.CSSProperties}>
						{tasksCount}
					</div>
					
					{/* Кнопка "add task" в состоянии с задачами - на основном контейнере - скрыта для чужих фракций /}
					{tasksCount > 0 && !isForeignFaction && (
						<div style={{
							position: 'absolute',
							top: 9,
							right: 16,
						}}>
							<Button
								palette="blue"
								width={115}
								height={36}
								onClick={() => navigate('create_task')}
								fontSize={isRussian ? 13 : 15}
							>
								{t('map/faction/button_add_task')}
							</Button>
						</div>
					)}
					
					{/* Внутренний прямоугольник - показывается всегда }
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 0,
					width: 326,
					height: tasksCount === 0 ? 102 : 166,
					background: colors.blue_shadow,
					transition: 'height 0.3s ease-in-out 0.5s',
				}}>
						{/* Контент для состояния когда нет задач }
						{tasksCount === 0 && !isForeignFaction && (
							<>
								{/* Текст "no contributions yet" - контур }
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: '50%',
									transform: 'translateX(-50%)',
									whiteSpace: 'nowrap',
								} as React.CSSProperties}>
									{t('map/faction/no_tasks_yet')}
								</div>
								{/* Текст "no contributions yet" - заливка }
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: '50%',
									transform: 'translateX(-50%)',
									whiteSpace: 'nowrap',
								} as React.CSSProperties}>
									{t('map/faction/no_tasks_yet')}
								</div>
								
								{/* Обёртка для кнопки с центрированием }
								<div style={{
									position: 'absolute',
									bottom: 12,
									left: '50%',
									transform: 'translateX(-50%)',
								}}>
									<Button
										palette="blue"
										width={115}
										height={44}
										onClick={() => navigate('create_task')}
										fontSize={isRussian ? 13 : 15}
									>
										{t('map/faction/button_add_task')}
								</Button>
							</div>
							</>
						)}
						
						{/* Сообщение для чужих фракций когда нет задач /}
						{tasksCount === 0 && isForeignFaction && (
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 50,
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}>
								{t('map/faction/no_tasks_yet')}
							</div>
						)}
						
						{/* Контент для состояния когда есть задачи /}
						{tasksCount > 0 && (
							<MemberCardContainer top={12} width={310} height={131}>
								{/* Текст "attack faction" - контур }
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 8,
									left: 12,
									fontSize: 14,
								} as React.CSSProperties}>
									{t('map/faction/task_mock_title')}
								</div>
								{/* Текст "attack faction" - заливка }
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 8,
									left: 12,
									fontSize: 14,
								} as React.CSSProperties}>
									{t('map/faction/task_mock_title')}
								</div>
								
								{/* Текст "capture 3 factions" - контур }
								<div style={{
									...SmallTextStroke(),
									position: 'absolute',
									top: 24,
									left: 12,
									fontSize: 13,
								} as React.CSSProperties}>
									{t('map/faction/task_mock_description')}
								</div>
								{/* Текст "capture 3 factions" - заливка }
								<div style={{
									...SmallTextFill(),
									position: 'absolute',
									top: 24,
									left: 12,
									fontSize: 13,
								} as React.CSSProperties}>
									{t('map/faction/task_mock_description')}
								</div>
								
								{/* Кнопки редактирования и удаления задач - скрыты для чужих фракций }
								{!isForeignFaction && (
									<>
										<div style={{
											position: 'absolute',
											top: 9,
											left: 220
										}}>
											<Button
												palette="blue"
												width={36}
												height={36}
												onClick={() => navigate('update_task')}
												iconSrc={penIcon}
												iconWidth={18}
												iconHeight={18}
												iconOffsetTop={2}
											/>
										</div>
										<div style={{
											position: 'absolute',
											top: 9,
											left: 262
										}}>
											<Button
												palette="red"
												width={36}
												height={36}
												onClick={() => navigate('delete_task')}
												iconSrc={trashcanIcon}
												iconWidth={18}
												iconHeight={18}
												iconOffsetTop={2}
											/>
										</div>
									</>
								)}
								<ProgressBar
									top={58}
									left={12}
									length={286}
									height={16}
									progress={50}
								/>
								
								{/* Горизонтальная линия под прогрессбаром }
								<div style={{
									position: 'absolute',
									top: 86,
									left: 12,
									width: 286,
									height: 1,
									background: colors.blue_light_bright_container
								}} />
								
								{/* Монетка }
								<img
									src={coin}
									alt="coin"
									style={{
										position: 'absolute',
										bottom: 14,
										left: 12,
										width: 18,
										height: 18,
										transform: 'scaleX(-1)',
									}}
								/>
								
								{/* Текст "20" - контур }
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									bottom: 13,
									left: 34,
									fontSize: 14,
									lineHeight: '18px',
								} as React.CSSProperties}>
									20
								</div>
								{/* Текст "20" - заливка }
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									bottom: 13,
									left: 34,
									fontSize: 14,
									lineHeight: '18px',
								} as React.CSSProperties}>
									20
								</div>
								
								{/* Текст "Expires in: 24h" - контур 
								<div style={{
									...SmallTextStroke(),
									fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined,
									position: 'absolute',
									bottom: 14,
									right: 12,
									lineHeight: '18px',
								} as React.CSSProperties}>
									{t('map/faction/expires_in', { time: '24h' })}
								</div>
								{/* Текст "Expires in: 24h" - заливка 
								<div style={{
									...SmallTextFill(),
									fontSize: isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined,
									position: 'absolute',
									bottom: 14,
									right: 12,
									lineHeight: '18px',
								} as React.CSSProperties}>
									{t('map/faction/expires_in', { time: '24h' })}
								</div>
							</MemberCardContainer>
						)}
					</div>
			</div>
			
            {/* Кнопка Coalitions (только для владельца) - ЗАКОММЕНТИРОВАНО */}
            {/* 
            {isOwner && (
                <div 
                    style={{ position: 'absolute', top: 1018, left: 16 }}
                    onMouseDown={() => setIsCoalitionsButtonPressed(true)}
                    onMouseUp={() => setIsCoalitionsButtonPressed(false)}
                    onMouseLeave={() => setIsCoalitionsButtonPressed(false)}
                    onTouchStart={() => setIsCoalitionsButtonPressed(true)}
                    onTouchEnd={() => setIsCoalitionsButtonPressed(false)}
                >
                    <Button
                        palette="darkblue"
                        width={326}
                        height={52}
                        onClick={() => navigate('coalitions')}
                    >
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', paddingLeft: 12, zIndex: 12 }}>
                            {/* Контур текста }
                            <div style={{ 
                                ...ButtonText(),
                                color: 'transparent',
                                position: 'absolute',
                                top: '50%',
                                left: 12,
                                transform: isCoalitionsButtonPressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
                                transition: 'transform 0.35s ease-in-out',
                            } as React.CSSProperties}>
                                COALITIONS
                            </div>
                            {/* Заливка текста }
                            <div style={{ 
                                ...ButtonText(),
                                color: '#ffffff',
                                WebkitTextStroke: '0 transparent',
                                textStroke: '0 transparent',
                                textShadow: 'none',
                                position: 'absolute',
                                top: '50%',
                                left: 12,
                                transform: isCoalitionsButtonPressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
                                transition: 'transform 0.15s ease-in-out',
                            } as React.CSSProperties}>
                                COALITIONS
                            </div>
                        </div>

                        {/* Треугольник - черный контур (больший) }
                        <svg
                            width="15"
                            height="21"
                            viewBox="0 0 15 21"
                            style={{
                                position: 'absolute',
                                top: 'calc(50% - 4px)',
                                right: isCoalitionsButtonPressed ? 9 : 15,
                                transform: 'translateY(-50%)',
                                transition: 'right 0.4s ease-in-out',
                                zIndex: 11,
                            }}
                        >
                            <polygon
                                points="2,2 13,10.5 2,19"
                                fill={colors.black}
                                stroke={colors.black}
                                strokeWidth="3"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                        </svg>

                        {/* Треугольник - белая заливка (меньший) }
                        <svg
                            width="11"
                            height="17"
                            viewBox="0 0 11 17"
                            style={{
                                position: 'absolute',
                                top: 'calc(50% - 4px)',
                                right: isCoalitionsButtonPressed ? 11 : 17,
                                transform: 'translateY(-50%)',
                                transition: 'right 0.3s ease-in-out',
                                zIndex: 12,
                            }}
                        >
                            <polygon
                                points="2,2 10,8.5 2,15"
                                fill="#ffffff"
                                stroke="#ffffff"
                                strokeWidth="2"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                        </svg>
                    </Button>
                </div>
            )}
            */}

	{/* Кнопка Upgrade Capital (зеленая, последняя, только для своей фракции и стримера) */}
	{hasUpgradeCapitalButton && (<>
	<div 
		style={{ position: 'absolute', top: 610, left: 16 }}
				onMouseDown={() => { if (!isCapitalUpgradeActive && !isCapitalUpgrading && textAnimationPhase === 0) setIsUpgradeCapitalButtonPressed(true); }}
				onMouseUp={() => setIsUpgradeCapitalButtonPressed(false)}
				onMouseLeave={() => setIsUpgradeCapitalButtonPressed(false)}
				onTouchStart={() => { if (!isCapitalUpgradeActive && !isCapitalUpgrading && textAnimationPhase === 0) setIsUpgradeCapitalButtonPressed(true); }}
				onTouchEnd={() => setIsUpgradeCapitalButtonPressed(false)}
			>
				<div style={{ 
					position: 'relative',
					pointerEvents: (isCapitalUpgradeActive || isCapitalUpgrading || textAnimationPhase !== 0) ? 'none' : 'auto'
				}}>
				<Button
					palette="green"
					width={326}
					height={52}
					onClick={handleUpgradeCapital}
					disabled={false}
				>
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						display: 'flex',
						alignItems: 'center',
						paddingLeft: 12,
						zIndex: 12,
					}}>
					{/* Контейнер с overflow для обрезки текстов */}
					<div style={{
						position: 'absolute',
						top: isUpgradeCapitalButtonPressed ? 'calc(50% - 2px)' : 'calc(50% - 6px)',
						left: 10,
						right: 58,
						height: 50,
						overflow: 'hidden',
						transform: 'translateY(-50%)',
						transition: 'top 0.7s ease-in-out',
						paddingLeft: 3,
						paddingRight: 2,
					}}>
						{/* OLD — стабильный текст в центре, при смене уезжает вниз */}
						<div style={{
							position: 'absolute',
							inset: 0,
							display: 'flex',
							alignItems: 'center',
							gap: stablePhase === 2 ? 6 : 0,
							transform: animStep === 'running' ? 'translateY(100%)' : 'translateY(0)',
							transition: animStep === 'running' ? 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
						}}>
							{renderButtonContent(stablePhase)}
						</div>
						{/* NEW — создаётся над кнопкой, опускается в центр, становится OLD */}
						{enteringPhase !== null && (
							<div style={{
								position: 'absolute',
								inset: 0,
								display: 'flex',
								alignItems: 'center',
								gap: enteringPhase === 2 ? 6 : 0,
								transform: animStep === 'ready' ? 'translateY(-100%)' : 'translateY(0)',
								transition: animStep === 'running' ? 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
							}}>
								{renderButtonContent(enteringPhase)}
							</div>
						)}
					</div>
					</div>
					
					{/* Треугольник - черный контур (больший) */}
					<svg
						width="15"
						height="21"
						viewBox="0 0 15 21"
						style={{
							position: 'absolute',
							top: 'calc(50% - 4px)',
							right: isUpgradeCapitalButtonPressed ? 9 : 15,
							transform: 'translateY(-50%)',
							transition: 'right 0.8s ease-in-out',
							zIndex: 11,
						}}
					>
						<polygon
							points="2,2 13,10.5 2,19"
							fill={colors.black}
							stroke={colors.black}
							strokeWidth="3"
							strokeLinejoin="round"
							strokeLinecap="round"
						/>
					</svg>
					
					{/* Треугольник - белая заливка (меньший) */}
					<svg
						width="11"
						height="17"
						viewBox="0 0 11 17"
						style={{
							position: 'absolute',
							top: 'calc(50% - 4px)',
							right: isUpgradeCapitalButtonPressed ? 11 : 17,
							transform: 'translateY(-50%)',
							transition: 'right 0.6s ease-in-out',
							zIndex: 12,
						}}
					>
						<polygon
							points="2,2 10,8.5 2,15"
							fill="#ffffff"
							stroke="#ffffff"
							strokeWidth="2"
							strokeLinejoin="round"
							strokeLinecap="round"
						/>
					</svg>
				</Button>
				</div>
			</div>
			<ButtonMaskOverlay
				top={610}
				left={16}
				width={326}
				height={52}
				isVisible={isCapitalUpgradeActive || isCapitalUpgrading || textAnimationPhase !== 0}
				zIndex={10}
			/>
			</>)}

            {/* Пустой блок для возможности прокрутки (16px отступ снизу) */}
            <div style={{ 
				height: 16, 
				position: 'relative', 
				top: scrollBottomSpacerTop
			}} />
			
			</div>

			{isReplaceAvatarModalOpen && (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: colors.blackTransparent,
						zIndex: 600,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
					onClick={handleCloseReplaceAvatarModal}
				>
					<div
						style={{
							position: 'relative',
							width: 326,
							minHeight: 436,
							background: colors.blue_dark_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 12,
							padding: '16px 14px 14px 14px',
							boxSizing: 'border-box',
						}}
						onClick={(e) => e.stopPropagation()}
					>
						<input
							ref={factionAvatarInputRef}
							type="file"
							accept="image/*"
							style={{ display: 'none' }}
							onChange={async (e) => {
								const file = e.target.files?.[0];
								if (!file) return;
								await handleFactionAvatarFileSelect(file);
							}}
						/>
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 14,
							left: 14,
							color: 'transparent',
						} as React.CSSProperties}>
							Заменить аватарку
						</div>
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 14,
							left: 14,
						} as React.CSSProperties}>
							Заменить аватарку
						</div>

						{factionAvatarImageUrl && (
							<div
								style={{
									position: 'absolute',
									top: 200,
									left: '50%',
									transform: 'translate(-50%, -50%)',
									width: 240,
									height: 240,
									zIndex: 1,
									pointerEvents: 'none',
									overflow: 'hidden',
								}}
							>
								<img
									src={factionAvatarImageUrl}
									alt="Faction avatar preview"
									style={{
										width: '100%',
										height: '100%',
										objectFit: 'cover',
									}}
								/>
								{/* Top-center mask */}
								<div
									style={{
										position: 'absolute',
										top: -24,
										left: '50%',
										transform: 'translateX(-50%)',
										width: 250,
										height: 50,
										background: colors.blue_dark_container,
									}}
								/>
								{/* Bottom-left mask */}
								<div
									style={{
										position: 'absolute',
										left: 0,
										bottom: 0,
										width: 30,
										height: 90,
										background: colors.blue_dark_container,
									}}
								/>
								{/* Bottom-right mask */}
								<div
									style={{
										position: 'absolute',
										right: 0,
										bottom: 0,
										width: 30,
										height: 90,
										background: colors.blue_dark_container,
									}}
								/>
							</div>
						)}
						<img
							src={gerbIcon}
							alt="Faction emblem"
							onClick={() => {
								if (isFactionAvatarUploading) return;
								factionAvatarInputRef.current?.click();
							}}
							style={{
								position: 'absolute',
								top: 46,
								left: '50%',
								transform: 'translateX(-50%)',
								width: 260,
								height: 'auto',
								objectFit: 'contain',
								cursor: isFactionAvatarUploading ? 'progress' : 'pointer',
								zIndex: 2,
							}}
						/>
						<div
							style={{
								position: 'absolute',
								top: 200,
								left: '50%',
								transform: 'translate(-50%, -50%)',
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontSize: 63,
								lineHeight: '63px',
								color: colors.white,
								WebkitTextStroke: `2px ${colors.black}`,
								textStroke: `2px ${colors.black}`,
								pointerEvents: 'none',
								zIndex: 3,
							} as React.CSSProperties}
						>
							+
						</div>

						<div style={{ position: 'absolute', left: 14, bottom: 14 }}>
							<Button
								palette="blue"
								width={145}
								height={40}
								onClick={handleCloseReplaceAvatarModal}
							>
								Закрыть
							</Button>
						</div>
						<div style={{ position: 'absolute', right: 14, bottom: 14 }}>
							<Button
								palette="green"
								width={145}
								height={40}
								disabled={!pendingFactionAvatarFile || isFactionAvatarUploading}
								onClick={handleSaveFactionAvatar}
							>
								Сохранить
							</Button>
						</div>
					</div>
				</div>
			)}
			
		</ModalContainer>
	);
}

