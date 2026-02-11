import type { ReactElement } from 'react';
import React from 'react';
import { useEffect, useState } from 'react';
import { fetchMyFaction, fetchFactionById, fetchMyFactionMembers, fetchFactionMembersById, type FactionSummary, type FactionMember, type FactionResponse } from '../../../api/fractions';
import { upgradeCapital } from '../../../api/game';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import { tokenManager } from '../../../mock/tokens';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, ButtonText } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ScrollPanel, DonorCard, Button /* MemberCardContainer */ } from '../../../shared/widgets';
// import { ProgressBar } from '../../../shared/widgets/progress';
import coin from '../../../assets/common/coin.png';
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

export default function Faction({ tile, onClose, navigate, /* tasksCount, */ onSetNotification, targetFactionId, triggerUpgradeAnimation }: FactionProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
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
					return;
				}

				// Своя фракция: подробный ответ FactionSummary
				const [factionSummary, membersResp] = await Promise.all([
					fetchMyFaction(),
					fetchMyFactionMembers(10, 0),
				]);
				if (abort) return;

				setMyData(factionSummary);
				setForeignFaction(null);
				setMembersTotal(membersResp.total);
				setMembers(membersResp.members);

				try {
					const raw = localStorage.getItem('jwt') || tokenManager.getCurrentToken().token;
					const parts = (raw || '').split('.');
					if (parts.length >= 2) {
						const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
						const uid: string | undefined = payload?.id;
						const ownerId = factionSummary?.faction?.owner_id ?? undefined;
						setIsOwner(!!uid && !!ownerId && uid === ownerId);
					} else {
						setIsOwner(false);
					}
				} catch {
					setIsOwner(false);
				}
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
	
	const startUpgradeAnimation = React.useCallback(() => {
		setIsCapitalUpgrading(true);
		setTextAnimationPhase(1); // Первый слайд: "Уже улучшается" опускается
		
		// Через 1 секунду после завершения первой анимации (1s анимация + 1s пауза)
		setTimeout(() => {
			// Телепортируем "Улучшить столицу" наверх без анимации
			setDisableTransition(true);
			setTextAnimationPhase(2); // Телепорт наверх
			
			// Через минимальную задержку включаем transition и начинаем второй слайд
			setTimeout(() => {
				setDisableTransition(false);
				
				// Еще небольшая задержка для применения transition
				setTimeout(() => {
					setTextAnimationPhase(3); // Второй слайд: оба текста опускаются
					
					// Сбрасываем состояние для повторного цикла
					setTimeout(() => {
						setTextAnimationPhase(0);
						setIsCapitalUpgrading(false);
					}, 1000); // После завершения второй анимации
				}, 50);
			}, 50);
		}, 2000);
	}, []);
	
	// Эффект для запуска анимации извне через prop
	React.useEffect(() => {
		if (triggerUpgradeAnimation && !isCapitalUpgrading) {
			startUpgradeAnimation();
		}
	}, [triggerUpgradeAnimation, isCapitalUpgrading, startUpgradeAnimation]);

	const handleUpgradeCapital = async () => {
		// Если уже улучшается (по бекенду или локально), игнорируем клик
		if (isCapitalUpgrading || isCapitalUpgradeActive) return;
		
		try {
			await upgradeCapital();
			onSetNotification?.({ text: t('map/faction/upgrade_success'), palette: 'green' });
			// Подтягиваем актуальные данные (в т.ч. capital_upgrade: end_time/duration)
			try {
				const updated = await fetchMyFaction();
				setMyData(updated);
			} catch {
				// не блокируем UX
			}
		} catch (error: any) {
			const errorMessage = error?.detail || t('map/faction/upgrade_failed');
			const errorText = typeof errorMessage === 'string' ? errorMessage.toLowerCase() : '';
			
			// Проверяем, является ли это ошибкой "already in progress"
			if (errorText.includes('already in progress') || errorText.includes('в процессе')) {
				// Запускаем анимацию вместо уведомления
				setTimeout(() => startUpgradeAnimation(), 100);
			} else {
				// Для других ошибок показываем уведомление
				onSetNotification?.({ text: errorMessage, palette: 'red' });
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

	// Функция для форматирования времени в формат "00:00:00"
	const formatTimeRemaining = (seconds: number): string => {
		const safe = Math.max(0, Math.floor(seconds || 0));
		const hours = Math.floor(safe / 3600);
		const minutes = Math.floor((safe % 3600) / 60);
		const secs = safe % 60;
		return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
	};

	const [capitalUpgradeTimeLeftSec, setCapitalUpgradeTimeLeftSec] = React.useState<number | null>(null);
	React.useEffect(() => {
		if (!isCapitalUpgradeActive || !capitalUpgrade?.end_time) {
			setCapitalUpgradeTimeLeftSec(null);
			return;
		}
		const tick = () => {
			const now = Math.floor(Date.now() / 1000);
			setCapitalUpgradeTimeLeftSec(Math.max(0, capitalUpgrade.end_time! - now));
		};
		tick();
		const id = setInterval(tick, 1000);
		return () => clearInterval(id);
	}, [isCapitalUpgradeActive, capitalUpgrade?.end_time]);

	// Если апгрейд уже идёт — показываем "Уже улучшается" в кнопке
	const effectiveTextAnimationPhase = isCapitalUpgradeActive ? 1 : textAnimationPhase;
	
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
	// Время: если апгрейд идёт — таймер до end_time, иначе — duration для следующего апгрейда
	const upgradeSeconds = isCapitalUpgradeActive
		? (capitalUpgradeTimeLeftSec ?? Math.max(0, (capitalUpgrade?.end_time ?? 0) - Math.floor(Date.now() / 1000)))
		: Math.max(0, capitalUpgrade?.duration ?? 0);
	const upgradeTimeText = t('map/faction/upgrade_time', { time: formatTimeRemaining(upgradeSeconds) });
	const cellsCountText = t('map/faction/number_of_cells', { count: isForeignFaction ? (faction?.total_tiles ?? 0) : tiles.length });
	const minesCountText = t('map/faction/number_of_mines', { count: mines.length });
	const treasuryText = t('map/faction/treasury', { amount: faction?.gold_balance ?? 0 });
	const participantsText = `${membersTotal || 0}/100`;
	const attackValue = isForeignFaction ? (faction?.attack ?? 0) : (myData?.attack ?? 0);
	const defenseValue = isForeignFaction ? (faction?.defense ?? 0) : (myData?.defense ?? 0);
	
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
				height={342}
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
					height: 195,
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
						height: 160,
						background: colors.blue_dark_container,
						boxShadow: 'inset 0 4px 0 rgba(0, 0, 0, 0.25)',
						borderRadius: 12,
					}}>
					{/* Текст upgrade time - контур */}
					<div style={{
						position: 'absolute',
						top: 16,
						left: 12,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 16,
						lineHeight: '20px',
						color: 'transparent',
						WebkitTextStroke: `2px ${colors.black}`,
						textStroke: `2px ${colors.black}`,
					} as React.CSSProperties}>
						{upgradeTimeText}
					</div>
					{/* Текст upgrade time - заливка */}
					<div style={{
						position: 'absolute',
						top: 16,
						left: 12,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 16,
						lineHeight: '20px',
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						zIndex: 1,
					} as React.CSSProperties}>
						{upgradeTimeText}
					</div>

						{/* Текст number of cells - контур */}
						<div style={{
							position: 'absolute',
							top: 66,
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
							top: 66,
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
							top: 96,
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
							top: 96,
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
							top: 126,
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
				top: 358,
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
			top: 482,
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
			top={422}
			left={16}
			width={326}
			height={120}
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
				top={436}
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

	{/* Кнопка Upgrade Capital (зеленая, последняя, только для своей фракции) */}
	{!targetFactionId && (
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
					disabled={isCapitalUpgradeActive || isCapitalUpgrading || textAnimationPhase !== 0}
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
						left: 12,
						right: 60,
						height: 50,
						overflow: 'hidden',
						transform: 'translateY(-50%)',
						transition: 'top 0.7s ease-in-out',
					}}>
						{/* Контейнер с тремя текстами для цикличной анимации */}
						<div style={{
							position: 'relative',
							transform: 
								effectiveTextAnimationPhase === 0 ? 'translateY(-52px)' : // Начало: "Улучшить столицу" видно
								effectiveTextAnimationPhase === 1 ? 'translateY(0)' :      // Фаза 1: "Уже улучшается" опустился
								effectiveTextAnimationPhase === 2 ? 'translateY(-104px)' :  // Фаза 2: Телепорт "Улучшить столицу" наверх
								'translateY(-52px)',                               // Фаза 3: Оба текста опускаются, "Улучшить столицу" на место
							transition: disableTransition ? 'none' : 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)',
						}}>
							{/* Текст "Уже улучшается" (изначально сверху, не видимый) */}
							<div style={{ height: 52, display: 'flex', alignItems: 'center' }}>
								{/* Контур */}
								<div style={{ 
									...ButtonText(),
									fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
									color: 'transparent',
									position: 'absolute',
								} as React.CSSProperties}>
									{t('map/faction/button_upgrading')}
								</div>
								{/* Заливка */}
								<div style={{ 
									...ButtonText(),
									fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
									color: '#ffffff',
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: 'none',
									position: 'absolute',
								} as React.CSSProperties}>
									{t('map/faction/button_upgrading')}
								</div>
							</div>
							
							{/* Текст "Улучшить столицу" (изначально видимый) */}
							<div style={{ height: 52, display: 'flex', alignItems: 'center' }}>
								{/* Контур */}
								<div style={{ 
									...ButtonText(),
									fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
									color: 'transparent',
									position: 'absolute',
								} as React.CSSProperties}>
									{t('map/faction/button_upgrade_capital')}
								</div>
								{/* Заливка */}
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
							</div>
							
							{/* Текст "Уже улучшается" (для второго цикла, изначально снизу) */}
							<div style={{ height: 52, display: 'flex', alignItems: 'center' }}>
								{/* Контур */}
								<div style={{ 
									...ButtonText(),
									fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
									color: 'transparent',
									position: 'absolute',
								} as React.CSSProperties}>
									{t('map/faction/button_upgrading')}
								</div>
								{/* Заливка */}
								<div style={{ 
									...ButtonText(),
									fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
									color: '#ffffff',
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: 'none',
									position: 'absolute',
								} as React.CSSProperties}>
									{t('map/faction/button_upgrading')}
								</div>
							</div>
						</div>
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
			)}

            {/* Пустой блок для возможности прокрутки (16px отступ снизу) */}
            <div style={{ 
				height: 16, 
				position: 'relative', 
				top: targetFactionId ? 602 : 662 
			}} />
			
			</div>
			
		</ModalContainer>
	);
}

