import type { ReactElement } from 'react';
import React from 'react';
import { useEffect, useState } from 'react';
import { fetchMyFaction, fetchFactionById, fetchMyFactionMembers, type FactionSummary, type FactionMember } from '../../../api/fractions';
import { upgradeCapital } from '../../../api/game';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import { tokenManager } from '../../../mock/tokens';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, ButtonText } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ScrollPanel, DonorCard, Button, /* MemberCardContainer, */ NotifyBanner } from '../../../shared/widgets';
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
    tile?: ApiTile;
	onClose: () => void;
	role: Role;
    navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' /* | 'create_task' | 'delete_task' | 'update_task' | 'coalitions' */) => void;
	// tasksCount: number;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	onSetNotification?: (notification: { text: string; palette: 'green' | 'red' } | null) => void;
	targetFactionId?: string; // ID фракции для отображения (если не указан - показываем свою фракцию)
}

export default function Faction({ onClose, navigate, /* tasksCount, */ notification, onCloseNotification, onSetNotification, targetFactionId }: FactionProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [isGoldButton1Pressed, setIsGoldButton1Pressed] = React.useState(false);
	const [isGoldButton2Pressed, setIsGoldButton2Pressed] = React.useState(false);
    const [isGoldButton3Pressed, setIsGoldButton3Pressed] = React.useState(false);
    // const [isCoalitionsButtonPressed, setIsCoalitionsButtonPressed] = React.useState(false);
	const [isUpgradeCapitalButtonPressed, setIsUpgradeCapitalButtonPressed] = React.useState(false);
	const [data, setData] = useState<FactionSummary | null>(null);
	const [membersTotal, setMembersTotal] = useState<number>(0);
	const [members, setMembers] = useState<FactionMember[]>([]);
	const [, setLoading] = useState<boolean>(false);
    const [, setError] = useState<string | null>(null);
    const [isOwner, setIsOwner] = useState<boolean>(false);
	
	// Состояние для динамической высоты скролл-панели
	const [scrollHeight, setScrollHeight] = useState<number>(513);

	// Обновляем высоту скролл-панели при изменении размера окна и isOwner
	React.useEffect(() => {
		const updateScrollHeight = () => {
			const topOffset = 72; // 68px топбар + 4px отступ
			const bottomOffset = 84; // 80px футер + 4px отступ
			const maxModalHeight = 580;
			const modalPadding = 16; // padding модалки
			const contentTopOffset = 62; // отступ сверху внутри модалки
			
			const availableHeight = window.innerHeight - topOffset - bottomOffset;
			const modalHeight = Math.min(availableHeight, maxModalHeight);
			let newScrollHeight = Math.max(modalHeight - modalPadding - contentTopOffset, 200);
			
			// Увеличиваем высоту для не-владельцев, так как кнопки управления не отображаются
			// 4 кнопки по 52px + 3 отступа по 8px = 232px
			if (!isOwner) {
				newScrollHeight += 232;
			}
			
			setScrollHeight(newScrollHeight);
		};

		updateScrollHeight();
		window.addEventListener('resize', updateScrollHeight);
		return () => window.removeEventListener('resize', updateScrollHeight);
	}, [isOwner]);

	useEffect(() => {
		let abort = false;
		const load = async () => {
			try {
				setLoading(true);
				setError(null);
				
				// Если указан targetFactionId - загружаем эту фракцию, иначе свою
				const factionPromise = targetFactionId 
					? fetchFactionById(targetFactionId)
					: fetchMyFaction();
				
				// Членов фракции загружаем только для своей фракции
				const membersPromise = targetFactionId 
					? Promise.resolve({ members: [], total: 0 })
					: fetchMyFactionMembers(10, 0);
				
				const [faction, membersResp] = await Promise.all([
					factionPromise,
					membersPromise,
				]);
				if (abort) return;
				
			// DEBUG: Логируем данные участников для проверки photo_url
			// console.log('🔍 [Faction] Members data:', membersResp.members);
			// membersResp.members.forEach((m, idx) => {
			// 	console.log(`  Member ${idx}: ${m.first_name}, photo_url: "${m.photo_url}"`);
			// });
				
				setData(faction);
				setMembersTotal(membersResp.total);
				setMembers(membersResp.members);
                try {
                    const raw = localStorage.getItem('jwt') || tokenManager.getCurrentToken().token;
                    const parts = (raw || '').split('.');
                    if (parts.length >= 2) {
                        const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
                        const uid: string | undefined = payload?.id;
                        if (uid && faction?.faction?.owner_id) {
                            // setIsOwner(uid === faction.faction.owner_id);
                        } else {
                            // setIsOwner(false);
                        }
                    } else {
                        // setIsOwner(false);
                    }
                } catch {
                    // setIsOwner(false);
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
	
	const handleUpgradeCapital = async () => {
		try {
			await upgradeCapital();
			onSetNotification?.({ text: t('map/faction/upgrade_success'), palette: 'green' });
		} catch (error: any) {
			const errorMessage = error?.detail || t('map/faction/upgrade_failed');
			onSetNotification?.({ text: errorMessage, palette: 'red' });
		}
	};
	
	// Определяем, просматриваем ли мы чужую фракцию
	const isForeignFaction = !!targetFactionId;
	
	const shortTeamName = data?.faction.name?.length && data?.faction.name.length > 12 ? data?.faction.name.substring(0, 12) : data?.faction.name;

	const teamName = shortTeamName || t('map/faction/default_team_name');
	const ownerName =
		data?.faction.owner_name ||
		(data?.faction.owner_id ? data.faction.owner_id.slice(0, 8) : t('map/faction/default_owner_name'));
	const capitalTile = data?.tiles.find((t: ApiTile) => t.id === data?.faction.capital_tile_id) || null;
	const territory = getLocalizedZone(capitalTile?.zone || 'SOUTH', t);
	const levelValue = String(capitalTile?.level ?? 1);
	const mainCellText = capitalTile
		? t('map/faction/main_cell', { x: capitalTile.x, y: capitalTile.y })
		: t('map/faction/main_cell_unknown');
	const cellsCountText = t('map/faction/number_of_cells', { count: data?.tiles.length ?? 0 });
	const minesCountText = t('map/faction/number_of_mines', { count: data?.mines.length ?? 0 });
	const treasuryText = t('map/faction/treasury', { amount: data?.faction.gold_balance ?? 0 });
	const participantsText = `${membersTotal || 0}/100`;
	
		return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={580}
			maxHeight={580}
			adaptiveHeight={true}
			topOffset={72}
			bottomOffset={84}
			animateAppear
			appearDurationMs={400}
			title={t('map/faction/title')}
		>
			
			{/* Невидимый контейнер со скроллингом */}
			<div style={{
				position: 'absolute',
				top: 62,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 358,
				height: scrollHeight,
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
					top={16}
					width={326}
					height={304}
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
						height: 157,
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
							height: 122,
							background: colors.blue_dark_container,
							boxShadow: 'inset 0 4px 0 rgba(0, 0, 0, 0.25)',
							borderRadius: 12,
						}}>
							{/* Текст main cell - контур */}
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
								{mainCellText}
							</div>
							{/* Текст main cell - заливка */}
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
								{mainCellText}
							</div>

							{/* Текст number of cells - контур */}
							<div style={{
								position: 'absolute',
								top: 42,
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
								top: 42,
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
								top: 68,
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
								top: 68,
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
								top: 90,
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
					top: 336,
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
							left={0}
							width={162.5}
							height={58}
							leftLabel={t('map/common/attack')}
							leftValue={String(data?.attack ?? 0)}
							rightLabel={t('map/common/defence')}
							rightValue={String(data?.defense ?? 0)}
							labelFontSize={isRussian ? 'calc(var(--font-size-small) + 2px)' : undefined}
						/>
					</div>
				</div>
				
				{/* Скроллируемая панель */}
				<ScrollPanel
					top={400}
					left={16}
					width={326}
					height={members.length === 0 ? 52 : (isOwner ? 232 : 656)}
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
                    {members.map((m, idx) => {
						const role = (m.role || 'MEMBER').toLowerCase();
						const roleText = role === 'owner' 
							? t('map/faction/role_owner') 
							: t('map/faction/role_member');
						
						// Определяем тип бейджа: золотой, серебряный, бронзовый, синий для остальных
						let badgeType: 'gold' | 'silver' | 'bronze' | 'common' = 'common';
						if (idx === 0) badgeType = 'gold';
						else if (idx === 1) badgeType = 'silver';
						else if (idx === 2) badgeType = 'bronze';
						
						return (
							<DonorCard
								key={m.user_id}
								rank={idx + 1}
								name={m.first_name || m.user_id.slice(0, 8)}
							owner={roleText}
							amount={m.gold_balance ?? 0}
							photo={getMemberPhotoUrl(m.photo_url, defaultAvatar)}
							badgeType={badgeType}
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
					top={422}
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
				
			{/* Кнопка gold distribution (только для владельца) */}
			{isOwner && (
			<div 
				style={{ position: 'absolute', top: 640, left: 16 }}
					onMouseDown={() => setIsGoldButton1Pressed(true)}
					onMouseUp={() => setIsGoldButton1Pressed(false)}
					onMouseLeave={() => setIsGoldButton1Pressed(false)}
					onTouchStart={() => setIsGoldButton1Pressed(true)}
					onTouchEnd={() => setIsGoldButton1Pressed(false)}
				>
				<Button
					palette="darkblue"
					width={326}
					height={52}
					onClick={() => {}}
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
					{/* Контур текста */}
					<div style={{ 
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
						position: 'absolute',
						top: '50%',
						left: 12,
						transform: isGoldButton1Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
						transition: 'transform 0.35s ease-in-out',
					} as React.CSSProperties}>
						{t('map/faction/button_gold_distribution')}
					</div>
						{/* Заливка текста */}
						<div style={{ 
							...ButtonText(),
							fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
							color: '#ffffff',
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: 'none',
							position: 'absolute',
							top: '50%',
							left: 12,
							transform: isGoldButton1Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
							transition: 'transform 0.15s ease-in-out',
						} as React.CSSProperties}>
							{t('map/faction/button_gold_distribution')}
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
								right: isGoldButton1Pressed ? 9 : 15,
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
						
						{/* Треугольник - белая заливка (меньший) */}
						<svg
							width="11"
							height="17"
							viewBox="0 0 11 17"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton1Pressed ? 11 : 17,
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
				
			{/* Кнопка Tax management (только для владельца) */}
			{isOwner && (
			<div 
				style={{ position: 'absolute', top: 700, left: 16 }}
					onMouseDown={() => setIsGoldButton2Pressed(true)}
					onMouseUp={() => setIsGoldButton2Pressed(false)}
					onMouseLeave={() => setIsGoldButton2Pressed(false)}
					onTouchStart={() => setIsGoldButton2Pressed(true)}
					onTouchEnd={() => setIsGoldButton2Pressed(false)}
				>
				<Button
					palette="darkblue"
					width={326}
					height={52}
					onClick={() => {}}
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
					{/* Контур текста */}
					<div style={{ 
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
						position: 'absolute',
						top: '50%',
						left: 12,
						transform: isGoldButton2Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
						transition: 'transform 0.35s ease-in-out',
					} as React.CSSProperties}>
						{t('map/faction/button_tax_management')}
					</div>
						{/* Заливка текста */}
						<div style={{ 
							...ButtonText(),
							fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
							color: '#ffffff',
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: 'none',
							position: 'absolute',
							top: '50%',
							left: 12,
							transform: isGoldButton2Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
							transition: 'transform 0.15s ease-in-out',
						} as React.CSSProperties}>
							{t('map/faction/button_tax_management')}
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
								right: isGoldButton2Pressed ? 9 : 15,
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
						
						{/* Треугольник - белая заливка (меньший) */}
						<svg
							width="11"
							height="17"
							viewBox="0 0 11 17"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton2Pressed ? 11 : 17,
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
				
			{/* Кнопка Appointment of officers (только для владельца) */}
			{isOwner && (
			<div 
				style={{ position: 'absolute', top: 760, left: 16 }}
					onMouseDown={() => setIsGoldButton3Pressed(true)}
					onMouseUp={() => setIsGoldButton3Pressed(false)}
					onMouseLeave={() => setIsGoldButton3Pressed(false)}
					onTouchStart={() => setIsGoldButton3Pressed(true)}
					onTouchEnd={() => setIsGoldButton3Pressed(false)}
				>
				<Button
					palette="darkblue"
					width={326}
					height={52}
					onClick={() => {}}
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
					{/* Контур текста */}
					<div style={{ 
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
						position: 'absolute',
						top: '50%',
						left: 12,
						transform: isGoldButton3Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
						transition: 'transform 0.35s ease-in-out',
					} as React.CSSProperties}>
						{t('map/faction/button_appointment')}
					</div>
						{/* Заливка текста */}
						<div style={{ 
							...ButtonText(),
							fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
							color: '#ffffff',
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: 'none',
							position: 'absolute',
							top: '50%',
							left: 12,
							transform: isGoldButton3Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
							transition: 'transform 0.15s ease-in-out',
						} as React.CSSProperties}>
							{t('map/faction/button_appointment')}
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
								right: isGoldButton3Pressed ? 9 : 15,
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
						
						{/* Треугольник - белая заливка (меньший) */}
						<svg
							width="11"
							height="17"
							viewBox="0 0 11 17"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton3Pressed ? 11 : 17,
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

			{/* Кнопка Upgrade Capital (зеленая, последняя, только для владельца) */}
			{isOwner && (
			<div 
				style={{ position: 'absolute', top: 820, left: 16 }}
				onMouseDown={() => setIsUpgradeCapitalButtonPressed(true)}
				onMouseUp={() => setIsUpgradeCapitalButtonPressed(false)}
				onMouseLeave={() => setIsUpgradeCapitalButtonPressed(false)}
				onTouchStart={() => setIsUpgradeCapitalButtonPressed(true)}
				onTouchEnd={() => setIsUpgradeCapitalButtonPressed(false)}
			>
				<Button
					palette="green"
					width={326}
					height={52}
					onClick={handleUpgradeCapital}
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
					{/* Контур текста */}
					<div style={{ 
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: 'transparent',
						position: 'absolute',
						top: '50%',
						left: 12,
						transform: isUpgradeCapitalButtonPressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
						transition: 'transform 0.35s ease-in-out',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_capital')}
					</div>
					{/* Заливка текста */}
					<div style={{ 
						...ButtonText(),
						fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : undefined,
						color: '#ffffff',
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						position: 'absolute',
						top: '50%',
						left: 12,
						transform: isUpgradeCapitalButtonPressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
						transition: 'transform 0.15s ease-in-out',
					} as React.CSSProperties}>
						{t('map/faction/button_upgrade_capital')}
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

            {/* Пустой блок для возможности прокрутки ниже последней кнопки */}
            <div style={{ height: 16, position: 'relative', top: 842 }} />
			
			</div>
			
			{/* Уведомление (используем готовый NotifyBanner) */}
			{notification && (
				<NotifyBanner 
					text={notification.text}
					palette={notification.palette}
					isVisible={true}
					onClose={onCloseNotification}
				/>
			)}
			
		</ModalContainer>
	);
}

