import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useNavigation } from '../../contexts/NavigationContext';
import { useUserProfile } from '../../contexts/UserProfileContext';
import HexGridCanvas from './HexGridCanvasNew'; // TESTING: Using new WebGL renderer
import { fetchAllGameData, fetchMap, fetchTileDetails, type ApiTile, type ApiMine, type MineType, type ApiEvent, type FactionListItem, saveMapDataToStorage, type MapResponse, type TileDetailsResponse } from '../../api/map';
import { fetchUserProfile, type UserProfile, getTileUpgradeStatus, type TileUpgradeStatus, getMineUpgradeStatus, fetchMyCoalition, type MyCoalitionResponse, type PurchaseLootboxResponse } from '../../api/game';
import defaultMine from '../../assets/map/illustrations_webp/mine_tiles/east/default_mine.webp';
import improvedMine from '../../assets/map/illustrations_webp/mine_tiles/east/improoved_mine.webp';
import epicMine from '../../assets/map/illustrations_webp/mine_tiles/east/epic_mine.webp';
import { createFraction, getMyFaction } from '../../api/fractions';
import { attackTile, attackMine, defendTile, defendMine, getTileCombatStatus, getMineCombatStatus, type TileCombatStatus, AlreadyInBattleError } from '../../api/game';
import { fetchCoalitionByFactionId, fetchDiplomacyStatuses, type DiplomacyStatusesResponse } from '../../api/coalitions';
import { tokenManager } from '../../mock/tokens';
import { authUtils } from '../../utils/auth';
import { getWebSocket } from '../../api/websocket';
import { colors } from '../../core/app_colors';
import { MOCK_MODE } from '../../config';
import { getMockMapData, getMockUserProfile } from '../../mock/mapData';
import Loading from '../loading/Loading';
import ErrorView from '../error/ErrorView';
import TileModal_TileInfo from '../cell_info/Upgrade_modals/TileInfo';
import TileModal_Contribute from '../cell_info/Contribute_modals/Contribute';
import TileModal_Defended from '../cell_info/Defence_modals/Defended';
import TileModal_Defending from '../cell_info/Defence_modals/AbleToDefend';
import TileModal_UnableToDefend from '../cell_info/Defence_modals/UnableToDefend';
import TokenSwitcher from '../../components/TokenSwitcher';
import TileModal_AbleToCapture from '../cell_info/Capture_modals/AbleToCapture';
import TileModal_Captured from '../cell_info/Capture_modals/Captured';
import AlreadyInBattleModal from '../cell_info/Capture_modals/AlreadyInBattleModal';
import TileModal_GoldContribution from '../cell_info/Contribute_modals/GoldContribution';
import TileModal_Defence from '../cell_info/Defence_modals/Defence';
import TileModal_Upgrade from '../cell_info/Upgrade_modals/Upgrade';
import TileModal_Donation from '../cell_info/Upgrade_modals/Donation';
import TileModal_MineInfo from '../cell_info/mine_info/TileModal_MineInfo';
import { SetCapitalModal } from '../cell_info/SetCapital_modals';
import TileModal_ForeignTileInfo from '../cell_info/Diplomacy_modals/ForeignTileInfo';
import { NotifyBanner } from '../../shared/widgets';
import DeclareWar from '../cell_info/Diplomacy_modals/DeclareWar';
import SignPact from '../cell_info/Diplomacy_modals/SignPact';
import Faction from '../main_menu/faction/Faction';
import FactionMembersList from '../main_menu/faction/FactionMembersList';
import RemovePlayer from '../main_menu/faction/submodals/RemovePlayer';
import PromotePlayer from '../main_menu/faction/submodals/PromotePlayer';
import CreateTask from '../main_menu/faction/submodals/CreateTask';
// import DeleteTask from '../main_menu/faction/submodals/DeleteTask';
import UpdateTask from '../main_menu/faction/UpdateTask';
import FactionList from '../main_menu/faction/FactionList';
import CoalitionsList from '../main_menu/coalitions/CoalitionsList';
import ChestModal from '../main_menu/chest/ChestModal';
import ChestOpening from '../main_menu/chest/submodals/ChestOpening';
import ShopModal from '../main_menu/shop/ShopModal';
import BoostsModal from '../main_menu/boosts/BoostsModal';
import TalentModal from '../main_menu/talent/TalentModal';
import CoalitionsScreen from '../main_menu/coalitions/CoalitionsScreen';
import TasksScreen from '../main_menu/tasks/tasks_screen';
import Season7Modal from '../main_menu/season7/Season7Modal';
import TopBar from './widgets/TopBar';
import { BoostCard } from '../../shared/widgets/BoostCard';
import UserProfileHeader from '../../shared/widgets/UserProfileHeader';
import orangeCapitalHex from '../../assets/map/illustrations_webp/capitals/south/lvl_1.webp';
import blueCapitalFlag from '../../assets/map/illustrations_webp/capitals/north/lvl_1.webp';
import greenCapitalFlag from '../../assets/map/illustrations_webp/capitals/east/lvl_1.webp';
import yellowCapitalFlag from '../../assets/map/illustrations_webp/capitals/west/lvl_1.webp';
import { type NavItemKey } from '../main_menu/faction/widgets/MainMenuFooter';
import FactionChatScreen from '../main_menu/faction/faction_chat_screen';
import EconomyModal from '../main_menu/economy/EconomyModal';
import ReferalModal from '../main_menu/referal/ReferalModal';
import SettingsModal from '../main_menu/settings/SettingsModal';
import SeasonalPrizeScreen from '../main_menu/events/SeasonalPrizeScreen';
import EventsModal from '../main_menu/events/EventsModal';
import HelpModal from '../main_menu/help/HelpModal';
import CommingSoonScreen from '../main_menu/coming_soon/CommingSoonScreen';
import { useTranslation } from '../../localization';
import CaptureVictoryModal from './widgets/CaptureVictoryModal';
import CaptureDefeatModal from './widgets/CaptureDefeatModal';
import DefendVictoryModal from './widgets/DefendVictoryModal';
import DefendDefeatModal from './widgets/DefendDefeatModal';
import ImmuneCapturedModal from './widgets/ImmuneCapturedModal';
import ImmuneDefendedModal from './widgets/ImmuneDefendedModal';

export type Role = 'viewer' | 'streamer' | 'officer';

interface SelectedTileState { 
	tile: ApiTile | null; 
	mineId?: string;
	capitalFactionId?: string; // ID фракции для столицы
}

export default function MapScreen() {
	const { t } = useTranslation();
	const {
		currentScreen,
		activeItem: activeMenuItem,
		setActiveItem: setActiveMenuItem,
		setCurrentScreen,
		setShowMainMenu,
		setIsBottomBarHidden,
	} = useNavigation();
	const { profile: userProfile, updateBalance } = useUserProfile(); // Используем глобальный кэшированный профиль
	const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
	const [error, setError] = useState<string>('');
	const [tiles, setTiles] = useState<ApiTile[]>([]);
	const [mines, setMines] = useState<ApiMine[]>([]);
	const [events, setEvents] = useState<ApiEvent[]>([]);
	const [factions, setFactions] = useState<FactionListItem[]>([]);
	const [clientFactionId, setClientFactionId] = useState<string | null>(null);
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
	type ModalType = 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task' | 'faction_list' | 'foreign_tile_info' | 'declare_war' | 'sign_pact' | 'boosts' | 'talent' | 'coalitions' | 'set_capital';
	const [modalType, setModalType] = useState<ModalType>('basic');
	const [notification, setNotification] = useState<{ text: string; palette: 'green' | 'red' } | null>(null);
	const [showAlreadyInBattleModal, setShowAlreadyInBattleModal] = useState(false);
	// const [tasksCount, setTasksCount] = useState(1); // Для теста поставил 1
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);

	// Локальное представление "открыт ли какой-то экран поверх карты"
	const showMainMenu = currentScreen !== 'MAP';

	const [showChestOpeningModal, setShowChestOpeningModal] = useState(false);
	const [chestPurchaseResult, setChestPurchaseResult] = useState<PurchaseLootboxResponse | null>(null);
	const [showChat, setShowChat] = useState(false);
	const [showEconomyModal, setShowEconomyModal] = useState(false);
	const [showSeason7Modal, setShowSeason7Modal] = useState(false);

	// Role menu state
	const [role] = useState<Role>(() => (localStorage.getItem('role') as Role) || 'viewer');
	const [_coalitionOwnerFactionId, setCoalitionOwnerFactionId] = useState<string | null>(null);
	const [_myFactionOwnerUserId, setMyFactionOwnerUserId] = useState<string | null>(null);
	const [_currentUserId, setCurrentUserId] = useState<string | null>(null);
	const [clansOpen, setClansOpen] = useState<boolean>(false);
	const [fractionName, setFractionName] = useState<string>('');
	const [creating, setCreating] = useState<boolean>(false);
	const [createError, setCreateError] = useState<string>('');
	const [upgradeStatus, setUpgradeStatus] = useState<TileUpgradeStatus | null>(null);
	const [combatStatus, setCombatStatus] = useState<TileCombatStatus | null>(null);

	// --- Battle result modals (shown when user clicks an immune tile/mine) ---
	type TileDataForModal = { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; level: number; texture: number };
	type MineDataForModal = { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; type: 'DEFAULT' | 'IMPROVED' | 'EPIC'; output: number };
	type BattleResultKind =
		| 'capture_victory'
		| 'capture_defeat'
		| 'defend_victory'
		| 'defend_defeat'
		| 'immunity_captured'
		| 'immunity_defended';
	type BattleSummaryForModal = {
		damage_total: number;
		defense_contributed: number;
		max_hp: number;
		bonus_damage?: number;
		bonus_heal?: number;
		my_defense?: number;
	};
	type BattleResultPayload = {
		kind: BattleResultKind;
		tileData: TileDataForModal;
		mineData?: MineDataForModal;
		battleSummary?: BattleSummaryForModal;
		immunity_expires_at?: number | null;
	};
	const [battleResultModal, setBattleResultModal] = useState<BattleResultPayload | null>(null);
	const pendingBattleResultRef = useRef<Record<string, BattleResultPayload>>({});
	// Public outcome for observers (third parties) during immunity: computed on *_IMMUNITY_ACTIVATED using prev owner.
	const immunityPublicOutcomeByKeyRef = useRef<Record<string, 'captured' | 'defended'>>({});
	// Результат боя для текущего клиента (для иконки на карте во время иммунитета).
	// ВАЖНО: это state, чтобы гарантировать перерисовку карты без клика.
	const [immunityOutcomeByKey, setImmunityOutcomeByKey] = useState<Record<string, 'win' | 'lose'>>({});
	const tilesRef = useRef<ApiTile[]>([]);
	const minesRef = useRef<ApiMine[]>([]);
	const clientFactionIdRef = useRef<string | null>(null);
	const currentUserIdRef = useRef<string | null>(null);
	const myDefenseByTileIdRef = useRef<Record<string, number>>({});
	const myDefenseByMineIdRef = useRef<Record<string, number>>({});
	const totalDefenseByTileIdRef = useRef<Record<string, number>>({});
	const totalDefenseByMineIdRef = useRef<Record<string, number>>({});
	useEffect(() => { tilesRef.current = tiles; }, [tiles]);
	useEffect(() => { minesRef.current = mines; }, [mines]);
	useEffect(() => { clientFactionIdRef.current = clientFactionId; }, [clientFactionId]);
	useEffect(() => { currentUserIdRef.current = _currentUserId; }, [_currentUserId]);

	// Закрываем все модалки при переключении экрана
	useEffect(() => {
		if (currentScreen !== 'MAP') {
			setSelected({ tile: null });
			setShowAlreadyInBattleModal(false);
			setShowChestOpeningModal(false);
			setShowChat(false);
			setShowEconomyModal(false);
			setShowSeason7Modal(false);
			setBattleResultModal(null);
		}
	}, [currentScreen]);

	const queueBattleResult = useCallback((key: string, payload: BattleResultPayload) => {
		pendingBattleResultRef.current[key] = payload;
		// Для UI на карте: помним, что конкретно МЫ выиграли/проиграли этот бой.
		const kind = payload.kind;
		if (kind === 'capture_victory' || kind === 'defend_victory') {
			setImmunityOutcomeByKey(prev => (prev[key] === 'win' ? prev : { ...prev, [key]: 'win' }));
		} else if (kind === 'capture_defeat' || kind === 'defend_defeat') {
			setImmunityOutcomeByKey(prev => (prev[key] === 'lose' ? prev : { ...prev, [key]: 'lose' }));
		}
	}, []);
	
	if (combatStatus) {
		// TODO: Pass combatStatus to modal windows when they are ready to use it
		// This is a temporary placeholder to avoid TypeScript unused variable error
	}
	const menuRef = useRef<HTMLDivElement | null>(null);

	// Pseudo tile helper (нужен для экранов, где tile может быть null)
	const makePseudoTile = useCallback(
		(): ApiTile => ({
			id: 'pseudo',
			x: 0,
			y: 0,
			zone: 'NORTH',
			level: 1,
			hp: 100,
			defense: 0,
			faction_id: null,
			texture: 0,
			is_attackable: false,
			is_immune: false,
			immunity_expires_at: null,
		}),
		[]
	);

	// Telegram WebApp bootstrap (if available)
	useEffect(() => {
		// Sync auth token for APIs that read from localStorage via authUtils
		let unsubscribe: (() => void) | undefined;
		try {
			authUtils.setToken(tokenManager.getCurrentToken().token);
			unsubscribe = tokenManager.onTokenChange((tok) => {
				authUtils.setToken(tok.token);
			});
		} catch {}

		if (window.Telegram?.WebApp) {
			const tg = window.Telegram.WebApp;
			// console.log('📱 Initializing Telegram WebApp...');
			// console.log('🔍 WebApp version:', tg.version);
			// console.log('📱 Platform:', tg.platform);
			// console.log('🎨 Color scheme:', tg.colorScheme);
			
			try {
				tg.ready();
				tg.expand();
				tg.setBackgroundColor('#0E254D');
				tg.setHeaderColor('#0E254D');
				// console.log('✅ Telegram WebApp initialized successfully');
			} catch (error) {
				console.error('❌ Failed to initialize Telegram WebApp:', error);
			}
		} else {
			// console.log('ℹ️ Not running in Telegram WebApp environment');
		}

		const abort = new AbortController();

		// Extract current user id from JWT (localStorage or tokenManager)
		try {
			const jwt = localStorage.getItem('auth_token') || localStorage.getItem('jwt') || tokenManager.getCurrentToken().token;
			const parts = jwt.split('.');
			if (parts.length >= 2) {
				const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
				if (payload && typeof payload.id === 'string') {
					setCurrentUserId(payload.id);
				}
			}
	} catch {}
	
	// Sync faction status
	if (MOCK_MODE) {
		// В моковом режиме устанавливаем первую фракцию как фракцию клиента
		// console.log('🎮 MOCK_MODE: Setting mock faction for client');
		const mockFactionId = 'faction-0'; // Первая фракция из моковых данных
		localStorage.setItem('fraction_id', mockFactionId);
		setClientFactionId(mockFactionId);
		setMyFactionOwnerUserId('mock-user-1');
	} else {
		getMyFaction(abort.signal)
			.then(faction => {
				if (faction) {
					localStorage.setItem('fraction_id', faction.id);
					setClientFactionId(faction.id);
					// Save my faction owner user id if provided
					if ((faction as any).owner_id) {
						setMyFactionOwnerUserId((faction as any).owner_id as string);
					}
				} else {
					localStorage.removeItem('fraction_id');
					setClientFactionId(null);
					setMyFactionOwnerUserId(null);
					// console.log(`🗑️ No faction for user, removed fraction_id from localStorage.`);
				}
			})
			.catch(err => {
				if (abort.signal.aborted) return;
				console.error(" faction check failed:", err);
			});
	}

		return () => {
			unsubscribe?.();
			abort.abort();
		};
	}, []);

// Load my coalition and keep owner faction id
	useEffect(() => {
		const abort = new AbortController();
		fetchMyCoalition(abort.signal)
			.then((coalition: MyCoalitionResponse | null) => {
            if (!coalition) { setCoalitionOwnerFactionId(null); return; }
            setCoalitionOwnerFactionId(coalition.owner_faction_id);
			})
        .catch(() => setCoalitionOwnerFactionId(null));
	return () => abort.abort();
}, [clientFactionId]);

// Check if user is in a faction (re-check when clientFactionId changes)
// useEffect(() => {
// 	const abort = new AbortController();
// 	fetchMyFaction(abort.signal)
// 		.then(() => {
// 			// console.log('✅ User IS in a faction, showing chat button');
// 			setIsUserInFaction(true);
// 		})
// 		.catch(() => {
// 			// console.log('❌ User is NOT in a faction, hiding chat button');
// 			setIsUserInFaction(false);
// 		});
// 	return () => abort.abort();
// }, [clientFactionId]); // Пересчитываем при изменении clientFactionId (после join/leave)

// Sync clientFactionId from localStorage when returning to map (after join/leave faction)
useEffect(() => {
	// Проверяем только когда возвращаемся на карту (modalType === 'basic' и меню закрыто)
	if (modalType === 'basic' && !showMainMenu) {
		const storedFactionId = localStorage.getItem('fraction_id');
		if (storedFactionId !== clientFactionId) {
			setClientFactionId(storedFactionId);
			// console.log(`🔄 [useEffect] Updated clientFactionId from localStorage: ${storedFactionId}`);
		}
	}
}, [modalType, showMainMenu, clientFactionId]);

// Also sync when currentScreen changes (e.g., returning from FactionList)
useEffect(() => {
	if (currentScreen === 'MAP') {
		const storedFactionId = localStorage.getItem('fraction_id');
		if (storedFactionId !== clientFactionId) {
			setClientFactionId(storedFactionId);
			// console.log(`🔄 [currentScreen=MAP] Updated clientFactionId from localStorage: ${storedFactionId}`);
		}
	}
}, [currentScreen, clientFactionId]);

// Декремент таймеров каждую секунду и очистка истекших событий
useEffect(() => {
	const interval = setInterval(() => {
		setEvents(prevEvents => {
			// Декрементируем time_remaining и фильтруем истекшие
			const updatedEvents = prevEvents
				.map(event => ({
					...event,
					time_remaining: Math.max(0, event.time_remaining - 1)
				}))
				.filter(event => {
					if (event.time_remaining <= 0) {
						// console.log(`🧹 [MapScreen] Auto-removing expired event for ${event.tile_id}`);
						// Очищаем tileDamage для этого события
						setTileDamage(prev => {
							const newDamage = { ...prev };
							delete newDamage[event.tile_id];
							return newDamage;
						});
						return false;
					}
					return true;
				});
			return updatedEvents;
		});
	}, 1000); // Каждую секунду
	
	return () => clearInterval(interval);
}, []);

// Listener removed: red arrow to open all-widgets demo deleted

	useEffect(() => {
	const abort = new AbortController();
	const _startTime = performance.now();
	// console.log('⏱️ [PERF] Map loading started');
		
		setStatus('loading');
		setLoaded(0); // Начинаем с 0%
		setTotal(100);
		
		// Плавная анимация прогресса загрузки данных с замедлением
		let currentProgress = 0;
		let progressSpeed = 3; // Начальная скорость
		const progressInterval = setInterval(() => {
			if (currentProgress < 45) {
				currentProgress += progressSpeed;
				// Замедляем скорость по мере приближения к 45%
				progressSpeed = Math.max(0.1, progressSpeed * 0.95);
				setLoaded(Math.floor(Math.min(45, currentProgress))); // Округляем до целых
			}
		}, 100); // Обновление каждые 100мс
		
		// Используем моковые данные если MOCK_MODE включен
		const dataPromise = MOCK_MODE 
			? Promise.resolve(getMockMapData())
			: fetchAllGameData(abort.signal);
		
		dataPromise
			.then(({ mapData, eventsData, factionsData }) => {
				if (abort.signal.aborted) return;
				
				// Останавливаем анимацию прогресса
			clearInterval(progressInterval);
			
			const _fetchTime = performance.now();
			// console.log(`⏱️ [PERF] Data fetched in ${((fetchTime - startTime) / 1000).toFixed(2)}s`);
				
				// Устанавливаем прогресс 50% - данные загружены
				setLoaded(50);
			
		// Восстанавливаем tileDamage из событий
		// ВАЖНО: НЕ обновляем tile.hp и mine.hp - они должны содержать максимальное HP из данных карты
		// Текущее HP хранится только в tileDamage
		const _processingStart = performance.now();
		const newTileDamage: Record<string, number> = {};
			const battleEvents = new Map<string, ApiEvent>();
			
			// Получаем server_time для вычисления time_remaining
			const serverTime = eventsData.server_time || Math.floor(Date.now() / 1000);
			
			eventsData.events?.forEach(event => {
				if (event.type === 'BATTLE') {
					// Для событий типа BATTLE из API:
					// - goal = максимальное HP тайла
					// - progress = нанесенный урон
					// - current_hp = goal - progress (оставшееся HP)
					const currentHp = event.goal - event.progress;
					// Добавляем событие в battleEvents всегда (даже если progress = 0)
					battleEvents.set(event.tile_id, event);
					// Добавляем запись в tileDamage только если был нанесен урон (progress > 0)
					if (event.progress > 0) {
						newTileDamage[event.tile_id] = currentHp; // Сохраняем оставшееся HP в tileDamage
					}
				}
			});
			
			// НЕ обновляем tile.hp - это максимальное HP из данных карты, оно не должно меняться
			// Текущее HP хранится в tileDamage
			const updatedTiles = mapData.tiles;
			
			// НЕ обновляем mine.hp - это максимальное HP из данных карты, оно не должно меняться
			// Текущее HP хранится в tileDamage (с префиксом "mine-")
			const updatedMines = mapData.mines || [];
			
			// Вычисляем time_remaining для каждого события (end_time - server_time)
			const eventsWithTimeRemaining = (eventsData.events || []).map(event => ({
				...event,
				time_remaining: Math.max(0, event.end_time - serverTime)
			}));
			
			// Фильтруем истекшие события (time_remaining <= 0)
			const validEvents = eventsWithTimeRemaining.filter(event => {
				if (event.time_remaining <= 0) {
					// console.log(`🧹 Filtering out expired event for ${event.tile_id}`);
					return false;
				}
				return true;
			});
			
			if ((eventsData.events?.length || 0) > validEvents.length) {
			// console.log(`📊 Events: ${eventsData.events?.length || 0} total, ${validEvents.length} valid`);
		}
		
		const _processingTime = performance.now();
			
			setTiles(updatedTiles);
			setMines(updatedMines);
			setEvents(validEvents);
			setFactions(factionsData.factions || []);
		setTileDamage(newTileDamage);
		
		const _stateUpdateTime = performance.now();
	// console.log(`⏱️ [PERF] State updated in ${((stateUpdateTime - processingTime) / 1000).toFixed(2)}s`);
		
		// console.log('💥 Restored tile damage from events:', newTileDamage);
		// console.log('❤️ Updated tile HP from events:', 
		// 	Array.from(battleEvents.entries()).map(([id, event]) => 
		// 		`${id}: ${event.goal - event.progress}/${event.goal}`
		// 	)
		// );
			
			// console.log('📊 LOADED GAME DATA:');
			// console.log(`  🗺️ Tiles: ${mapData.tiles.length}`);
			// console.log(`  ⛏️ Mines: ${mapData.mines?.length || 0}`);
			// console.log(`  ⚔️ Events: ${eventsData.events?.length || 0}`);
			if (eventsData.events && eventsData.events.length > 0) {
				// console.log('  📋 Events details:', eventsData.events);
				// console.log('  ⚠️ WARNING: Events detected on map! Showing borders and HP bars for these tiles.');
			} else {
				// console.log('  ✅ No events on map - tiles should show clean with only faction icons');
			}
			// console.log(`  🏰 Factions: ${factionsData.factions?.length || 0}`);
			
		// DEBUG: Check faction data
		const tilesWithFactions = updatedTiles.filter(t => t.faction_id);
		// console.log(`  🏰 Tiles with faction_id: ${tilesWithFactions.length}/${updatedTiles.length}`);
		if (tilesWithFactions.length > 0) {
			// console.log('  📋 Sample tiles with factions:', tilesWithFactions.slice(0, 3).map(t => ({
			// 	id: t.id,
			// 	x: t.x,
			// 	y: t.y,
			// 	faction_id: t.faction_id,
			// 	texture: t.texture
			// })));
		}
		if (factionsData.factions?.length > 0) {
			// console.log('  📋 Factions list:', factionsData.factions.map(f => ({
			// 	id: f.id,
			// 	name: f.name,
			// 	tiles_count: f.tiles?.length || 0
			// })));
		}
				
				// TEMPORARY: Add test tiles for testing upgrade modal logic
				if (mapData.tiles.length === 0) {
					const testTiles = [
						{
							id: 'test-tile-1',
							x: 25,
							y: 50,
							zone: 'EAST' as const,
							level: 1,
							hp: 800,
							defense: 10,
							faction_id: 'd1d8a59b-b82b-4124-85e0-ebe596f63e14', // Streamer faction
							texture: 0,
							is_attackable: false,
						},
						{
							id: 'test-tile-2',
							x: 26,
							y: 50,
							zone: 'EAST' as const,
							level: 1,
							hp: 1000,
							defense: 15,
							faction_id: null, // Neutral tile
							texture: 0,
							is_attackable: false,
						},
						{
							id: 'test-tile-3',
							x: 27,
							y: 50,
							zone: 'EAST' as const,
							level: 1,
							hp: 900,
							defense: 12,
							faction_id: 'de4e0430-26af-4ad2-b883-6bd01dba815b', // Admin faction (regular tile)
							texture: 0,
							is_attackable: false,
						},
						{
							id: 'test-capital-enemy',
							x: 28,
							y: 50,
							zone: 'EAST' as const,
							level: 1,
							hp: 1000,
							defense: 20,
							faction_id: 'de4e0430-26af-4ad2-b883-6bd01dba815b', // Admin faction (capital)
							texture: 0,
							is_attackable: false,
						}
					];
					// console.log('🧪 Adding test tiles for upgrade modal testing');
					setTiles(testTiles);
					
					// Also add a test faction with capital for testing
					const testFactions = [
						...factionsData.factions,
						{
							id: 'de4e0430-26af-4ad2-b883-6bd01dba815b',
							name: 'Admin Test',
							owner_name: 'Test Owner',
							capital_tile_id: 'test-capital-enemy', // Make test tile a capital
							owner_id: 'de4e0430-26af-4ad2-b883-6bd01dba815b',
							gold_balance: 0,
							created_at: new Date().toISOString()
						}
					];
					setFactions(testFactions);
				}
				
		// console.log('🏰 Factions loaded in MapScreen:', factionsData.factions.length);
		factionsData.factions.forEach(faction => {
			if (faction.capital_tile_id) {
				const _capitalTile = mapData.tiles.find(t => t.id === faction.capital_tile_id);
				// console.log(`  ✅ ${faction.name}: capital at (${capitalTile?.x}, ${capitalTile?.y}) zone: ${capitalTile?.zone}, tile_id: ${faction.capital_tile_id}`);
				} else {
					// console.log(`  - ${faction.name}: no capital`);
				}
		});
			
			const _readyTime = performance.now();
			// console.log(`⏱️ [PERF] Total loading time: ${((readyTime - startTime) / 1000).toFixed(2)}s`);
				// console.log(`⏱️ [PERF] Breakdown:`);
				// console.log(`  - Network fetch: ${((fetchTime - startTime) / 1000).toFixed(2)}s`);
				// console.log(`  - Data processing: ${((processingTime - processingStart) / 1000).toFixed(2)}s`);
				// console.log(`  - State update: ${((stateUpdateTime - processingTime) / 1000).toFixed(2)}s`);
				// console.log(`  - Render prep: ${((readyTime - stateUpdateTime) / 1000).toFixed(2)}s`);
				
				// Анимация прогресса отрисовки карты (50% → 100%)
				let currentProgress = 50;
				const renderProgressInterval = setInterval(() => {
					currentProgress += 5; // Увеличиваем по 5% каждые 50мс
					setLoaded(Math.floor(currentProgress)); // Округляем до целых
					
					if (currentProgress >= 100) {
						clearInterval(renderProgressInterval);
						// Устанавливаем ready только после 100%
						setTimeout(() => {
							setStatus('ready');
						}, 100);
					}
				}, 50); // Интервал 50мс, достигнем 100% примерно за 0.5 секунды
			})
			.catch((err: unknown) => {
				clearInterval(progressInterval);
				if (abort.signal.aborted) return;
				if ((err as any)?.name === 'AbortError') return;
				setError(err instanceof Error ? err.message : String(err));
				setStatus('error');
			});

		// Load user profile
		loadUserProfile(abort.signal);

		return () => {
			clearInterval(progressInterval);
			abort.abort();
		};
	}, []);

	// WebSocket connection and event handlers
	useEffect(() => {
		// Пропускаем WebSocket в моковом режиме
		if (MOCK_MODE) {
			// console.log('🎮 MOCK_MODE: Skipping WebSocket connection');
			return;
		}
		
		// console.log('🌐 Setting up WebSocket connection...');
		const ws = getWebSocket();
		
		// Set up handlers
		ws.setHandlers({
			onConnected: () => {
				// console.log('✅ WebSocket connected in MapScreen');
			},
			onDisconnected: () => {
				// console.log('❌ WebSocket disconnected in MapScreen');
			},
		onMineCaptureInitiated: (data) => {
			// reset my defense contribution accumulator for this mine battle
			if (data.mine_id) myDefenseByMineIdRef.current[data.mine_id] = 0;
			// reset total defense accumulator for this mine battle
			if (data.mine_id) totalDefenseByMineIdRef.current[data.mine_id] = 0;
			// console.log('🎮 [MapScreen] Handling MINE_CAPTURE_INITIATED', data);
			// console.log(`  - Full HP: ${data.full_hp}`);
			// console.log(`  - Current HP (from server): ${data.current_hp}`);
			// console.log(`  - Dealed damage: ${data.dealed_damage}`);
			// console.log(`  - End time: ${data.end_time}, Server time: ${data.server_time}`);
			
			// Fallback: если сервер не отправил current_hp, вычисляем его
			const currentHp = data.current_hp !== undefined 
				? data.current_hp 
				: data.full_hp - data.dealed_damage;
			
			// console.log(`  - HP Bar: ${currentHp}/${data.full_hp} (${Math.round(currentHp / data.full_hp * 100)}%)`);
			
			// Create pseudo-tile ID for mine events
			const pseudoTileId = `mine-${data.mine_id}`;
			// console.log(`  - Creating battle event for ${pseudoTileId}`);
			
			// Вычисляем time_remaining = end_time - server_time
			const serverTime = data.server_time || Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			// console.log(`  - Time remaining: ${timeRemaining} seconds`);
			
			// Create battle event using data from server
			const newEvent: ApiEvent = {
				tile_id: pseudoTileId, // Use pseudo-tile ID for compatibility
				x: data.x,
				y: data.y,
				type: 'BATTLE',
				initiator_faction_id: data.attacking_faction_id,
				end_time: data.end_time, // Unix timestamp в секундах
				goal: data.full_hp,
				progress: data.dealed_damage, // Initial damage from first hit
				time_remaining: timeRemaining
			};
				
		// console.log(`  - Adding event: ${newEvent.type} at (${newEvent.x}, ${newEvent.y}), goal: ${newEvent.goal}, progress: ${newEvent.progress}`);
		setEvents(prevEvents => [...prevEvents, newEvent]);
		
		// Set initial HP for HP bar rendering (remaining HP, not damage)
		setTileDamage(prev => ({ ...prev, [pseudoTileId]: currentHp }));
	},
			onMineAttacked: (data) => {
				// console.log('🎮 [MapScreen] Handling MINE_ATTACKED', data);
				// console.log(`  - Updating mine ${data.mine_id} HP to ${data.current_hp}`);
				
				// НЕ обновляем mine.hp - это максимальное HP, оно не должно меняться
				// Максимальное HP уже есть в mine.hp из исходных данных
				
				// Update event progress (damage dealt)
				const pseudoTileId = `mine-${data.mine_id}`;
				setEvents(prevEvents =>
					prevEvents.map(e => {
						if (e.tile_id === pseudoTileId) {
							const damageDealt = e.goal - data.current_hp;
							// console.log(`  - Updating event progress: ${damageDealt}/${e.goal}`);
							
							// Update tileDamage for rendering (remaining HP, not damage)
							setTileDamage(prev => ({ ...prev, [pseudoTileId]: data.current_hp }));
							
							return { ...e, progress: damageDealt };
						}
						return e;
					})
				);
			},
			onMineDefended: (data, message) => {
				// console.log('🎮 [MapScreen] Handling MINE_DEFENDED', data);
				// console.log(`  - Updating mine ${data.mine_id} HP to ${data.current_hp} (healed ${data.heal_amount})`);
				// Track "Your defense" (sum of heals done by current user during this battle)
				totalDefenseByMineIdRef.current[data.mine_id] = (totalDefenseByMineIdRef.current[data.mine_id] ?? 0) + (data.heal_amount ?? 0);
				if (message?.user_id && message.user_id === currentUserIdRef.current) {
					myDefenseByMineIdRef.current[data.mine_id] = (myDefenseByMineIdRef.current[data.mine_id] ?? 0) + (data.heal_amount ?? 0);
				}
				// Update mine HP
				setMines(prevMines =>
					prevMines.map(m =>
						m.id === data.mine_id
							? { ...m, hp: data.current_hp }
							: m
					)
				);
			},
			onMineCaptured: (data, message) => {
				console.log('🎮 [MapScreen] Handling MINE_CAPTURED', data);
				// Prepare battle result modal payload (show it later when immunity is activated)
				const myFactionId = clientFactionIdRef.current;
				const prevMine = minesRef.current.find(m => m.id === data.mine_id);
				const prevOwner = prevMine?.faction_id ?? null;
				const winnerFactionId = data.faction_id || message.faction_id;
				const mineTileData = { zone: (prevMine?.zone ?? 'NORTH') as any, level: 1, texture: 0 } as TileDataForModal;
				const mineData = prevMine ? ({ zone: prevMine.zone, type: prevMine.type as any, output: prevMine.output } as MineDataForModal) : undefined;
				if (myFactionId) {
					if (winnerFactionId === myFactionId) {
						queueBattleResult(`mine:${data.mine_id}`, { kind: 'capture_victory', tileData: mineTileData, mineData });
					} else if (prevOwner === myFactionId) {
						queueBattleResult(`mine:${data.mine_id}`, { kind: 'defend_defeat', tileData: mineTileData, mineData });
					}
				}
				// Remove battle event for this mine
				const pseudoTileId = `mine-${data.mine_id}`;
				setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== pseudoTileId));
				
				// Remove tileDamage entry to clear HP bar
				setTileDamage(prev => {
					const newDamage = { ...prev };
					delete newDamage[pseudoTileId];
					return newDamage;
				});
				
				// Используем faction_id из data, так как в message он может быть null
				// (winnerFactionId already computed above for queueBattleResult)
				console.log(`  - Winner faction: ${winnerFactionId} (from data: ${data.faction_id}, from message: ${message.faction_id})`);
				
				// Update mine's faction_id to winner faction and restore HP to max
				setMines(prevMines => {
					const updatedMines = prevMines.map(m => {
						if (m.id === data.mine_id) {
							// Находим оригинальную шахту для получения максимального HP
							const originalMine = prevMines.find(orig => orig.id === data.mine_id);
							const maxHp = originalMine?.hp || m.hp; // Используем текущее HP как максимальное, если не найдено
							return { 
								...m, 
								faction_id: winnerFactionId,
								hp: maxHp // Восстанавливаем HP до максимума при захвате
							};
						}
						return m;
					});
					
					// Сохраняем обновленные данные в localStorage (используем функциональное обновление для tiles)
					setTiles(currentTiles => {
						try {
							const mapData: MapResponse = {
								tiles: currentTiles,
								mines: updatedMines,
							};
							saveMapDataToStorage(mapData);
							console.log('💾 [MapScreen] Updated map data saved to localStorage after mine capture');
						} catch (error) {
							console.error('❌ [MapScreen] Failed to save map data to localStorage:', error);
						}
						return currentTiles; // Не изменяем tiles, просто используем для сохранения
					});
					
					return updatedMines;
				});
			},
		onMineLost: (data) => {
			// console.log('🎮 [MapScreen] Handling MINE_LOST', data);
			// console.log(`  - Mine ${data.mine_id} new owner: ${data.new_owner_faction_id}`);
			// Queue defend defeat for previous owner
			const myFactionId = clientFactionIdRef.current;
			const prevMine = minesRef.current.find(m => m.id === data.mine_id);
			const prevOwner = prevMine?.faction_id ?? null;
			if (myFactionId && prevOwner === myFactionId && data.new_owner_faction_id !== myFactionId) {
				const mineTileData = { zone: (prevMine?.zone ?? 'NORTH') as any, level: 1, texture: 0 } as TileDataForModal;
				const mineData = prevMine ? ({ zone: prevMine.zone, type: prevMine.type as any, output: prevMine.output } as MineDataForModal) : undefined;
				queueBattleResult(`mine:${data.mine_id}`, { kind: 'defend_defeat', tileData: mineTileData, mineData });
			}
			// Update mine owner
			setMines(prevMines =>
				prevMines.map(m =>
					m.id === data.mine_id
						? { ...m, faction_id: data.new_owner_faction_id }
						: m
				)
			);
			// Remove battle event
			const pseudoTileId = `mine-${data.mine_id}`;
			setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== pseudoTileId));
			
			// Remove tileDamage entry to clear HP bar
			setTileDamage(prev => {
				const newDamage = { ...prev };
				delete newDamage[pseudoTileId];
				return newDamage;
			});
		},
		onMineCaptureFailed: (data, message) => {
			// console.log('🎮 [MapScreen] Handling MINE_CAPTURE_FAILED', data);
			// console.log(`  - Mine ${data.mine_id} capture failed`);
			// console.log(`  - Total damage: ${data.total_damage}/${data.required_hp}`);
			const myFactionId = clientFactionIdRef.current;
			const prevMine = minesRef.current.find(m => m.id === data.mine_id);
			const prevOwner = prevMine?.faction_id ?? null;
			const attackerFactionId = message?.faction_id;
			if (myFactionId && attackerFactionId) {
				const mineTileData = { zone: (prevMine?.zone ?? 'NORTH') as any, level: 1, texture: 0 } as TileDataForModal;
				const mineData = prevMine ? ({ zone: prevMine.zone, type: prevMine.type as any, output: prevMine.output } as MineDataForModal) : undefined;
				if (attackerFactionId === myFactionId) {
					queueBattleResult(`mine:${data.mine_id}`, { kind: 'capture_defeat', tileData: mineTileData, mineData });
				} else if (prevOwner === myFactionId) {
					queueBattleResult(`mine:${data.mine_id}`, { kind: 'defend_victory', tileData: mineTileData, mineData });
				}
			}
			
			// Remove battle event (UI битвы) - используем pseudo-tile ID
			const pseudoTileId = `mine-${data.mine_id}`;
			setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== pseudoTileId));
			
			// Remove tileDamage entry to clear HP bar
			setTileDamage(prev => {
				const newDamage = { ...prev };
				delete newDamage[pseudoTileId];
				return newDamage;
			});
		},
		onMineUpgradeInitiated: (data, message) => {
			// console.log('🎮 [MapScreen] Handling MINE_UPGRADE_INITIATED', data);
			// console.log(`  - Mine ${data.mine_id} upgrading to ${data.target_type}`);
			// console.log(`  - End time: ${data.end_time} (Unix timestamp)`);
			// console.log(`  - Gold: ${data.gold_collected}/${data.gold_cost}`);
			
			// Вычисляем time_remaining (для UPGRADE событий server_time может отсутствовать)
			const serverTime = Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			// console.log(`  - Time remaining: ${timeRemaining} seconds`);
			
			// Create upgrade event with real data from WebSocket
			const newEvent: ApiEvent = {
				tile_id: data.mine_id, // Для шахт используем mine_id
				x: data.x,
				y: data.y,
				type: 'MINE_UPGRADE',
				initiator_faction_id: message.faction_id,
				end_time: data.end_time, // Unix timestamp в секундах
				goal: data.gold_cost,
				progress: data.gold_collected,
				time_remaining: timeRemaining
			};
			
			// console.log(`  - Adding MINE_UPGRADE event at (${newEvent.x}, ${newEvent.y})`);
			// console.log(`  - Progress: ${newEvent.progress}/${newEvent.goal}`);
		setEvents(prevEvents => [...prevEvents, newEvent]);
	},
	onMineUpgradeContribution: (_data) => {
		// console.log('🎮 [MapScreen] Handling MINE_UPGRADE_CONTRIBUTION', data);
			// console.log(`  - User: ${data.user_id}`);
			// console.log(`  - Gold attached: ${data.gold_attached}`);
			
			// Здесь не обновляем progress, т.к. нужна полная информация gold_collected
			// WebSocket не предоставляет полный gold_collected, только gold_attached одного пользователя
			// Прогресс обновится при следующем получении данных из API или при MINE_UPGRADE_FUNDED
			// console.log(`  - Note: Progress will update on next API fetch or FUNDED event`);
		},
		onMineUpgradeFunded: (data, message) => {
			// console.log('🎮 [MapScreen] Handling MINE_UPGRADE_FUNDED', data);
			// console.log(`  - Mine ${data.mine_id} upgrade fully funded for type ${data.target_type}`);
			
			// Показываем зеленое уведомление только пользователям фракции
			if (message.faction_id === clientFactionId) {
				setNotification({ text: 'Gold for mine upgrades has been collected', palette: 'green' });
			}
			
			// Remove upgrade UI (green border, progress bar, timer)
			setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE')));
		},
		onMineUpgradeFinish: (data) => {
			// console.log('🎮 [MapScreen] Handling MINE_UPGRADE_FINISH', data);
			// console.log(`  - Mine ${data.mine_id} upgraded to ${data.target_type}`);
			// console.log(`  - Position: (${data.x}, ${data.y})`);
			// console.log(`  - Faction ID: ${data.faction_id}`);
			
			// Remove upgrade event
			setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE')));
			
			// Update mine type (texture)
			setMines(prevMines =>
				prevMines.map(m =>
					m.id === data.mine_id
						? { ...m, type: data.target_type as any } // default -> IMPROVED -> epic
						: m
				)
			);
		},
		onMineUpgradeFailed: (data) => {
			// console.log('🎮 [MapScreen] Handling MINE_UPGRADE_FAILED', data);
			// console.log(`  - Mine ${data.mine_id} failed to upgrade to ${data.target_type}`);
			// console.log(`  - Position: (${data.x}, ${data.y})`);
			
			// Remove upgrade UI (green border, progress bar, timer) - same as MINE_UPGRADE_FUNDED
			setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE')));
			// console.log('  - Removed upgrade event UI');
		},
		onMineUpgradePaused: (data) => {
			// Hide upgrade UI (green border + timer) while paused
			setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE')));
		},
		onMineUpgradeResumed: (data, message) => {
			// Restore upgrade UI when resumed (if payload contains required fields)
			const end_time = (data as any).end_time as number | undefined;
			const goal = ((data as any).goal ?? (data as any).gold_cost) as number | undefined;
			const progress = ((data as any).progress ?? (data as any).gold_collected) as number | undefined;
			const x = (data as any).x as number | undefined;
			const y = (data as any).y as number | undefined;
			if (!end_time || goal == null || progress == null || x == null || y == null) return;
			const serverTime = (data as any).server_time || Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, end_time - serverTime);
			const initiatorFactionId =
				((message as any).faction_id as string | null) ??
				(minesRef.current.find(m => m.id === data.mine_id)?.faction_id ?? 'unknown');
			const newEvent: ApiEvent = {
				tile_id: data.mine_id,
				x,
				y,
				type: 'MINE_UPGRADE',
				initiator_faction_id: initiatorFactionId,
				end_time,
				goal,
				progress,
				time_remaining: timeRemaining,
			};
			setEvents(prev => [...prev.filter(e => !(e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE')), newEvent]);
		},
		// Tile handlers (for regular tiles)
		onTileCaptureInitiated: (data) => {
			// reset my defense contribution accumulator for this tile battle
			if (data.tile_id) myDefenseByTileIdRef.current[data.tile_id] = 0;
			// reset total defense accumulator for this tile battle
			if (data.tile_id) totalDefenseByTileIdRef.current[data.tile_id] = 0;
			// console.log('🎮 [MapScreen] Handling TILE_CAPTURE_INITIATED', data);
			// console.log(`  - Full HP: ${data.full_hp}`);
			// console.log(`  - Current HP (from server): ${data.current_hp}`);
			// console.log(`  - Dealed damage: ${data.dealed_damage}`);
			// console.log(`  - End time: ${data.end_time}, Server time: ${data.server_time}`);
			
			// Fallback: если сервер не отправил current_hp, вычисляем его
			const currentHp = data.current_hp !== undefined 
				? data.current_hp 
				: data.full_hp - data.dealed_damage;
			
			// console.log(`  - HP Bar: ${currentHp}/${data.full_hp} (${Math.round(currentHp / data.full_hp * 100)}%)`);
			
			// Вычисляем time_remaining = end_time - server_time
			const serverTime = data.server_time || Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			// console.log(`  - Time remaining: ${timeRemaining} seconds`);
			
			// Create battle event using data from server
			const newEvent: ApiEvent = {
				tile_id: data.tile_id,
				x: data.x,
				y: data.y,
				type: 'BATTLE',
				initiator_faction_id: data.attacking_faction_id,
				end_time: data.end_time, // Unix timestamp в секундах
				goal: data.full_hp,
				progress: data.dealed_damage, // Initial damage from first hit
				time_remaining: timeRemaining
			};
			
			// console.log(`  - Adding event: ${newEvent.type} at (${newEvent.x}, ${newEvent.y}), goal: ${newEvent.goal}, progress: ${newEvent.progress}`);
			setEvents(prevEvents => [...prevEvents, newEvent]);
			
			// Set initial HP for HP bar rendering (remaining HP, not damage)
			setTileDamage(prev => ({ ...prev, [data.tile_id]: currentHp }));
		},
			onTileAttacked: (data) => {
				// console.log('🎮 [MapScreen] Handling TILE_ATTACKED', data);
				// console.log(`  - Updating tile ${data.tile_id} HP to ${data.current_hp}`);
				
				// НЕ обновляем tile.hp - это максимальное HP, оно не должно меняться
				// Максимальное HP уже есть в tile.hp из исходных данных
				
				// Update event progress (damage dealt) based on event's goal (not tile's level)
				setEvents(prevEvents =>
					prevEvents.map(e => {
						if (e.tile_id === data.tile_id) {
							const damageDealt = e.goal - data.current_hp;
							// console.log(`  - Updating event progress: ${damageDealt}/${e.goal}`);
							
							// Update tileDamage for rendering (remaining HP, not damage)
							setTileDamage(prev => ({ ...prev, [data.tile_id]: data.current_hp }));
							
							return { ...e, progress: damageDealt };
						}
						return e;
					})
				);
			},
		onTileDefended: (data, message) => {
			// console.log('🎮 [MapScreen] Handling TILE_DEFENDED', data);
			// console.log(`  - Updating tile ${data.tile_id} HP to ${data.current_hp} (healed ${data.heal_amount})`);
			// console.log(`  - Attackers: [${data.attacking_faction_ids.join(', ')}]`);
			// console.log(`  - Defender: ${data.defending_faction_id}`);
			// Track "Your defense" (sum of heals done by current user during this battle)
			totalDefenseByTileIdRef.current[data.tile_id] = (totalDefenseByTileIdRef.current[data.tile_id] ?? 0) + (data.heal_amount ?? 0);
			if (message?.user_id && message.user_id === currentUserIdRef.current) {
				myDefenseByTileIdRef.current[data.tile_id] = (myDefenseByTileIdRef.current[data.tile_id] ?? 0) + (data.heal_amount ?? 0);
			}
			setTiles(prevTiles =>
				prevTiles.map(t =>
					t.id === data.tile_id
						? { ...t, hp: data.current_hp }
						: t
				)
			);
		},
			onTileCaptured: (data, message) => {
				console.log('🎮 [MapScreen] Handling TILE_CAPTURED', data);
				// Используем faction_id из data, так как в message он может быть null
				const winnerFactionId = data.faction_id || message.faction_id;
				// Queue battle result (show it later when immunity is activated)
				const myFactionId = clientFactionIdRef.current;
				const prevTile = tilesRef.current.find(t => t.id === data.tile_id);
				const prevOwner = prevTile?.faction_id ?? null;
				if (myFactionId) {
					const tileData: TileDataForModal = {
						zone: (prevTile?.zone ?? 'NORTH') as any,
						level: prevTile?.level ?? 1,
						texture: prevTile?.texture ?? 0,
					};
					if (winnerFactionId === myFactionId) {
						queueBattleResult(`tile:${data.tile_id}`, { kind: 'capture_victory', tileData });
					} else if (prevOwner === myFactionId) {
						queueBattleResult(`tile:${data.tile_id}`, { kind: 'defend_defeat', tileData });
					}
				}
				console.log(`  - Winner faction: ${winnerFactionId} (from data: ${data.faction_id}, from message: ${message.faction_id})`);
				
				// Remove battle event
				setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== data.tile_id));
				
				// Remove tileDamage entry to clear HP bar
				setTileDamage(prev => {
					const newDamage = { ...prev };
					delete newDamage[data.tile_id];
					return newDamage;
				});
				
				// Update tile's faction_id to winner faction and restore HP to max
				setTiles(prevTiles => {
					const updatedTiles = prevTiles.map(t => {
						if (t.id === data.tile_id) {
							// Находим оригинальный тайл для получения максимального HP
							const originalTile = prevTiles.find(orig => orig.id === data.tile_id);
							const maxHp = originalTile?.hp || t.hp; // Используем текущее HP как максимальное, если не найдено
							return { 
								...t, 
								faction_id: winnerFactionId,
								hp: maxHp // Восстанавливаем HP до максимума при захвате
							};
						}
						return t;
					});
					
					// Сохраняем обновленные данные в localStorage (используем функциональное обновление для mines)
					setMines(currentMines => {
						try {
							const mapData: MapResponse = {
								tiles: updatedTiles,
								mines: currentMines,
							};
							saveMapDataToStorage(mapData);
							console.log('💾 [MapScreen] Updated map data saved to localStorage after tile capture');
						} catch (error) {
							console.error('❌ [MapScreen] Failed to save map data to localStorage:', error);
						}
						return currentMines; // Не изменяем mines, просто используем для сохранения
					});
					
					return updatedTiles;
				});
				
				// Обновляем данные карты для получения актуальной информации о доступных для захвата клетках
				// Делаем это асинхронно, чтобы не блокировать UI
				if (!MOCK_MODE) {
					fetchMap().then(mapData => {
						console.log('🔄 [MapScreen] Updating attackable tiles after capture');
						// Обновляем is_attackable для всех тайлов из актуальных данных API
						setTiles(prevTiles => {
							const attackableMap = new Map(mapData.tiles.map(t => [t.id, t.is_attackable]));
							return prevTiles.map(t => {
								const isAttackable = attackableMap.get(t.id);
								if (isAttackable !== undefined && t.is_attackable !== isAttackable) {
									return { ...t, is_attackable: isAttackable };
								}
								return t;
							});
						});
						
						// Обновляем is_attackable для шахт
						setMines(prevMines => {
							const attackableMap = new Map(mapData.mines?.map(m => [m.id, m.is_attackable]) || []);
							return prevMines.map(m => {
								const isAttackable = attackableMap.get(m.id);
								if (isAttackable !== undefined && m.is_attackable !== isAttackable) {
									return { ...m, is_attackable: isAttackable };
								}
								return m;
							});
						});
					}).catch(error => {
						console.error('❌ [MapScreen] Failed to update attackable tiles after capture:', error);
					});
				}
			},
			onTileCaptureFailed: (data, message) => {
				// console.log('🎮 [MapScreen] Handling TILE_CAPTURE_FAILED', data);
				// console.log(`  - Total damage: ${data.total_damage}, Required HP: ${data.required_hp}`);
				// Queue battle result (show it later when immunity is activated)
				const myFactionId = clientFactionIdRef.current;
				const prevTile = tilesRef.current.find(t => t.id === data.tile_id);
				const prevOwner = prevTile?.faction_id ?? null;
				const attackerFactionId = message?.faction_id;
				if (myFactionId && attackerFactionId) {
					const tileData: TileDataForModal = {
						zone: (prevTile?.zone ?? 'NORTH') as any,
						level: prevTile?.level ?? 1,
						texture: prevTile?.texture ?? 0,
					};
					if (attackerFactionId === myFactionId) {
						queueBattleResult(`tile:${data.tile_id}`, { kind: 'capture_defeat', tileData });
					} else if (prevOwner === myFactionId) {
						queueBattleResult(`tile:${data.tile_id}`, { kind: 'defend_victory', tileData });
					}
				}
				
				// Remove battle event - tile was not captured, keep everything as it was
				setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== data.tile_id));
				
				// Remove tileDamage entry to clear HP bar
				setTileDamage(prev => {
					const newDamage = { ...prev };
					delete newDamage[data.tile_id];
					return newDamage;
				});
			},
			onTileLost: (data) => {
				// console.log('🎮 [MapScreen] Handling TILE_LOST', data);
				// console.log(`  - Tile ${data.tile_id} new owner: ${data.new_owner_faction_id}`);
				const myFactionId = clientFactionIdRef.current;
				const prevTile = tilesRef.current.find(t => t.id === data.tile_id);
				const prevOwner = prevTile?.faction_id ?? null;
				if (myFactionId && prevOwner === myFactionId && data.new_owner_faction_id !== myFactionId) {
					const tileData: TileDataForModal = {
						zone: (prevTile?.zone ?? 'NORTH') as any,
						level: prevTile?.level ?? 1,
						texture: prevTile?.texture ?? 0,
					};
					queueBattleResult(`tile:${data.tile_id}`, { kind: 'defend_defeat', tileData });
				}
				setTiles(prevTiles =>
					prevTiles.map(t =>
						t.id === data.tile_id
							? { ...t, faction_id: data.new_owner_faction_id }
							: t
					)
				);
				setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== data.tile_id));
				
				// Remove tileDamage entry to clear HP bar
				setTileDamage(prev => {
					const newDamage = { ...prev };
					delete newDamage[data.tile_id];
					return newDamage;
				});
			},
			onBalanceUpdated: (data) => {
				// console.log('🎮 [MapScreen] Handling BALANCE_UPDATED', data);
				// console.log(`  - New balance: ${data.new_balance}`);
				
				// Update user profile with new balance
				updateBalance(data.new_balance);
			},
		onTileUpgradeInitiated: (data, message) => {
			// console.log('🎮 [MapScreen] Handling TILE_UPGRADE_INITIATED', data);
			// console.log(`  - Tile ${data.tile_id} upgrading to level ${data.target_level}`);
			// console.log(`  - End time: ${data.end_time} (Unix timestamp)`);
			// console.log(`  - Gold: ${data.gold_collected}/${data.gold_cost}`);
			
			// Вычисляем time_remaining (для UPGRADE событий server_time может отсутствовать)
			const serverTime = Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			// console.log(`  - Time remaining: ${timeRemaining} seconds`);
			
		// Create upgrade event with real data from WebSocket
		const newEvent: ApiEvent = {
			tile_id: data.tile_id,
			x: data.x,
			y: data.y,
			type: 'TILE_UPGRADE',
			initiator_faction_id: message.faction_id,
			end_time: data.end_time, // Unix timestamp в секундах
			goal: data.gold_cost,
			progress: data.gold_collected,
			time_remaining: timeRemaining
		};
			
			// console.log(`  - Adding upgrade event at (${newEvent.x}, ${newEvent.y})`);
			// console.log(`  - Progress: ${newEvent.progress}/${newEvent.goal}`);
			setEvents(prevEvents => [...prevEvents, newEvent]);
		},
		onTileUpgradeContribution: (data) => {
			// console.log('🎮 [MapScreen] Handling TILE_UPGRADE_CONTRIBUTION', data);
			// console.log(`  - User: ${data.user_id}`);
			// console.log(`  - Gold collected: ${data.gold_collected}/${data.gold_cost}`);
			
		// Update existing upgrade event progress bar
		setEvents(prevEvents => {
			const existingEventIndex = prevEvents.findIndex(e => e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE');
				
				if (existingEventIndex >= 0) {
					// Update existing event with new progress
					const updatedEvents = [...prevEvents];
					updatedEvents[existingEventIndex] = {
						...updatedEvents[existingEventIndex],
						progress: data.gold_collected,
						goal: data.gold_cost
					};
					// console.log(`  - Updated upgrade progress: ${data.gold_collected}/${data.gold_cost} (${Math.round(data.gold_collected / data.gold_cost * 100)}%)`);
					return updatedEvents;
				} else {
					// If event doesn't exist, it should have been created by TILE_UPGRADE_INITIATED
					console.warn(`  - ⚠️ Upgrade event not found for tile ${data.tile_id}, it should have been created by TILE_UPGRADE_INITIATED`);
					return prevEvents;
				}
			});
		},
			onTileUpgradeFunded: (data) => {
				// console.log('🎮 [MapScreen] Handling TILE_UPGRADE_FUNDED', data);
		// console.log(`  - Tile ${data.tile_id} upgrade fully funded for level ${data.target_level}`);
		
		// Remove upgrade UI (green border, progress bar, timer)
		setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')));
			},
		onTileUpgradeFinish: (data) => {
			// console.log('🎮 [MapScreen] Handling TILE_UPGRADE_FINISH', data);
		// console.log(`  - Tile ${data.tile_id} upgraded to level ${data.target_level}`);
		// console.log(`  - Position: (${data.x}, ${data.y})`);
		// console.log(`  - Faction: ${data.faction_id}`);
		
		// Remove upgrade event
		setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')));
			
			// Update tile level
			setTiles(prevTiles =>
				prevTiles.map(t =>
					t.id === data.tile_id
						? { ...t, level: data.target_level }
						: t
				)
			);
		},
		onTileUpgradeFailed: (data) => {
			// console.log('🎮 [MapScreen] Handling TILE_UPGRADE_FAILED', data);
		// console.log(`  - Tile ${data.tile_id} failed to upgrade to level ${data.target_level}`);
		// console.log(`  - Position: (${data.x}, ${data.y})`);
		
		// Remove upgrade UI (green border, progress bar, timer) - same as TILE_UPGRADE_FUNDED
		setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')));
			// console.log('  - Removed upgrade event UI');
		},
		onTileUpgradePaused: (data) => {
			// Hide upgrade UI (green border + timer) while paused
			setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')));
		},
		onTileUpgradeResumed: (data, message) => {
			const end_time = (data as any).end_time as number | undefined;
			const goal = ((data as any).goal ?? (data as any).gold_cost) as number | undefined;
			const progress = ((data as any).progress ?? (data as any).gold_collected) as number | undefined;
			const x = (data as any).x as number | undefined;
			const y = (data as any).y as number | undefined;
			if (!end_time || goal == null || progress == null || x == null || y == null) return;
			const serverTime = (data as any).server_time || Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, end_time - serverTime);
			const initiatorFactionId =
				((message as any).faction_id as string | null) ??
				(tilesRef.current.find(t => t.id === data.tile_id)?.faction_id ?? 'unknown');
			const newEvent: ApiEvent = {
				tile_id: data.tile_id,
				x,
				y,
				type: 'TILE_UPGRADE',
				initiator_faction_id: initiatorFactionId,
				end_time,
				goal,
				progress,
				time_remaining: timeRemaining,
			};
			setEvents(prev => [...prev.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')), newEvent]);
		},
		onCapitalSet: (data: { tile_id: string; tile_x: number; tile_y: number; faction_id: string; faction_name: string }) => {
			// console.log('🎮 [MapScreen] Handling CAPITAL_SET', data);
			// console.log(`  - Capital set on tile ${data.tile_id} at (${data.tile_x}, ${data.tile_y})`);
			// console.log(`  - Faction: ${data.faction_name} (${data.faction_id})`);
			
			// Обновить информацию о фракции с новой столицей
			setFactions(prevFactions => {
				// console.log(`  - Updating factions (before):`, prevFactions.map(f => `${f.name}: ${f.capital_tile_id || 'null'}`));
				const updated = prevFactions.map(f =>
					f.id === data.faction_id
						? { ...f, capital_tile_id: data.tile_id }
						: f
				);
				// console.log(`  - Updating factions (after):`, updated.map(f => `${f.name}: ${f.capital_tile_id || 'null'}`));
				return updated;
			});
			
			// Обновить faction_id тайла если нужно (на случай если тайл еще не принадлежит фракции)
			setTiles(prevTiles =>
				prevTiles.map(t =>
					t.id === data.tile_id && t.faction_id !== data.faction_id
						? { ...t, faction_id: data.faction_id }
						: t
				)
			);
			
			// console.log('  - Capital faction updated, map will re-render');
		},
		onTileImmunityExpired: (data) => {
			console.log('🛡️ [MapScreen] Handling TILE_IMMUNITY_EXPIRED', data);
			if (!data.tile_id) {
				console.warn('⚠️ TILE_IMMUNITY_EXPIRED notification without tile_id');
				return;
			}
			// очистка сохранённого результата боя для этого тайла (чтобы не держать мусор)
			delete pendingBattleResultRef.current[`tile:${data.tile_id}`];
			delete immunityPublicOutcomeByKeyRef.current[`tile:${data.tile_id}`];
			setImmunityOutcomeByKey(prev => {
				const key = `tile:${data.tile_id}`;
				if (!(key in prev)) return prev;
				const next = { ...prev };
				delete next[key];
				return next;
			});
			delete myDefenseByTileIdRef.current[data.tile_id];
			delete totalDefenseByTileIdRef.current[data.tile_id];
			
			// Обновить состояние клетки - убрать иммунитет
			// Создаем новый массив, чтобы гарантировать обновление React
			setTiles(prevTiles => {
				const updatedTiles = prevTiles.map(t =>
					t.id === data.tile_id
						? { ...t, is_immune: false, immunity_expires_at: null }
						: t
				);
				console.log(`✅ [MapScreen] Updated tile ${data.tile_id} immunity: false`);
				return updatedTiles;
			});
			
			// Обновить selected.tile, если модалка открыта для этой клетки
			setSelected(prevSelected => {
				if (prevSelected.tile && prevSelected.tile.id === data.tile_id) {
					return {
						...prevSelected,
						tile: {
							...prevSelected.tile,
							is_immune: false,
							immunity_expires_at: null
						}
					};
				}
				return prevSelected;
			});
		},
		onMineImmunityExpired: (data) => {
			console.log('🛡️⛏️ [MapScreen] Handling MINE_IMMUNITY_EXPIRED', data);
			if (!data.mine_id) {
				console.warn('⚠️ MINE_IMMUNITY_EXPIRED notification without mine_id');
				return;
			}
			// очистка сохранённого результата боя для этой шахты
			delete pendingBattleResultRef.current[`mine:${data.mine_id}`];
			delete immunityPublicOutcomeByKeyRef.current[`mine:${data.mine_id}`];
			setImmunityOutcomeByKey(prev => {
				const key = `mine:${data.mine_id}`;
				if (!(key in prev)) return prev;
				const next = { ...prev };
				delete next[key];
				return next;
			});
			delete myDefenseByMineIdRef.current[data.mine_id];
			delete totalDefenseByMineIdRef.current[data.mine_id];
			
			// Обновить состояние шахты - убрать иммунитет
			// Создаем новый массив, чтобы гарантировать обновление React
			setMines(prevMines => {
				const updatedMines = prevMines.map(m =>
					m.id === data.mine_id
						? { ...m, is_immune: false, immunity_expires_at: null }
						: m
				);
				console.log(`✅ [MapScreen] Updated mine ${data.mine_id} immunity: false`);
				return updatedMines;
			});
			
			// Обновить selected.tile для шахты, если модалка открыта для этой шахты
			setSelected(prevSelected => {
				const pseudoTileId = `mine-${data.mine_id}`;
				if (prevSelected.tile && (prevSelected.tile.id === pseudoTileId || prevSelected.mineId === data.mine_id)) {
					return {
						...prevSelected,
						tile: {
							...prevSelected.tile,
							is_immune: false,
							immunity_expires_at: null
						}
					};
				}
				return prevSelected;
			});
		},
		onTileImmunityActivated: (data) => {
			console.log('🛡️✅ [MapScreen] Handling TILE_IMMUNITY_ACTIVATED', data);
			if (!data.tile_id) {
				console.warn('⚠️ TILE_IMMUNITY_ACTIVATED notification without tile_id');
				return;
			}
			
			// Обновить состояние клетки - установить иммунитет
			setTiles(prevTiles => {
				// Public outcome (third party):
				// - if defeated_faction_id == null => captured (пустая клетка/нет проигравшего защитника)
				// - else if winning_faction_id == null => defended (защита успешна, но победитель не указан)
				// - else fallback: compare prev owner vs new owner
				const key = `tile:${data.tile_id}`;
				if (data.defeated_faction_id == null) {
					immunityPublicOutcomeByKeyRef.current[key] = 'captured';
				} else if (data.winning_faction_id == null) {
					immunityPublicOutcomeByKeyRef.current[key] = 'defended';
				} else {
					const prevOwnerFactionId = prevTiles.find(t => t.id === data.tile_id)?.faction_id ?? null;
					const newOwnerFactionId = (data.owner_faction_id ?? data.winning_faction_id ?? null);
					immunityPublicOutcomeByKeyRef.current[key] =
						prevOwnerFactionId && newOwnerFactionId && prevOwnerFactionId === newOwnerFactionId ? 'defended' : 'captured';
				}

				const updatedTiles = prevTiles.map(t =>
					t.id === data.tile_id
						? {
								...t,
								is_immune: true,
								immunity_expires_at: data.immunity_expires_at,
								// Сервер шлёт эти поля в *_IMMUNITY_ACTIVATED — сохраняем, чтобы UI мог показать кубок/череп/щит без клика.
								// Важно: не используем fallback на старые значения тайла — иначе иконки (кубок/череп) могут "залипать" от прошлого боя.
								winning_faction_id: data.winning_faction_id ?? data.owner_faction_id ?? null,
								defeated_faction_id: data.defeated_faction_id ?? null,
							}
						: t
				);
				console.log(`✅ [MapScreen] Updated tile ${data.tile_id} immunity: true, expires at ${new Date(data.immunity_expires_at * 1000).toLocaleString()}`);
				return updatedTiles;
			});
			
			// Обновить selected.tile, если модалка открыта для этой клетки
			setSelected(prevSelected => {
				if (prevSelected.tile && prevSelected.tile.id === data.tile_id) {
					return {
						...prevSelected,
						tile: {
							...prevSelected.tile,
							is_immune: true,
							immunity_expires_at: data.immunity_expires_at
						}
					};
				}
				return prevSelected;
			});
		},
		onMineImmunityActivated: (data) => {
			console.log('🛡️✅⛏️ [MapScreen] Handling MINE_IMMUNITY_ACTIVATED', data);
			if (!data.mine_id) {
				console.warn('⚠️ MINE_IMMUNITY_ACTIVATED notification without mine_id');
				return;
			}
			
			// Обновить состояние шахты - установить иммунитет
			setMines(prevMines => {
				const key = `mine:${data.mine_id}`;
				if (data.defeated_faction_id == null) {
					immunityPublicOutcomeByKeyRef.current[key] = 'captured';
				} else if (data.winning_faction_id == null) {
					immunityPublicOutcomeByKeyRef.current[key] = 'defended';
				} else {
					const prevOwnerFactionId = prevMines.find(m => m.id === data.mine_id)?.faction_id ?? null;
					const newOwnerFactionId = (data.owner_faction_id ?? data.winning_faction_id ?? null);
					immunityPublicOutcomeByKeyRef.current[key] =
						prevOwnerFactionId && newOwnerFactionId && prevOwnerFactionId === newOwnerFactionId ? 'defended' : 'captured';
				}

				const updatedMines = prevMines.map(m =>
					m.id === data.mine_id
						? {
								...m,
								is_immune: true,
								immunity_expires_at: data.immunity_expires_at,
								winning_faction_id: data.winning_faction_id ?? data.owner_faction_id ?? null,
								defeated_faction_id: data.defeated_faction_id ?? null,
							}
						: m
				);
				console.log(`✅ [MapScreen] Updated mine ${data.mine_id} immunity: true, expires at ${new Date(data.immunity_expires_at * 1000).toLocaleString()}`);
				return updatedMines;
			});
			
			// Обновить selected.tile для шахты, если модалка открыта для этой шахты
			setSelected(prevSelected => {
				const pseudoTileId = `mine-${data.mine_id}`;
				if (prevSelected.tile && (prevSelected.tile.id === pseudoTileId || prevSelected.mineId === data.mine_id)) {
					return {
						...prevSelected,
						tile: {
							...prevSelected.tile,
							is_immune: true,
							immunity_expires_at: data.immunity_expires_at
						}
					};
				}
				return prevSelected;
			});
		}
		});
		
		// Connect
		ws.connect();
		
		return () => {
			// console.log('🔌 Cleaning up WebSocket connection');
			// Don't disconnect on unmount, keep connection alive for app lifetime
		};
	}, []);

// Закрываем модалки при изменении activeMenuItem через футер
	const prevActiveMenuItemRef = useRef(activeMenuItem);
	useEffect(() => {
		// Если activeMenuItem изменился, закрываем предыдущие модальные окна
		if (prevActiveMenuItemRef.current !== activeMenuItem) {
			const prevItem = prevActiveMenuItemRef.current;
			const newItem = activeMenuItem;

			// Закрываем модалки boosts / talent / coalitions
			if (modalType === 'boosts' || modalType === 'talent' || modalType === 'coalitions') {
				// console.log(`Closing ${modalType} modal because activeMenuItem changed to ${activeMenuItem}`);
				setModalType('basic');
				setSelected({ tile: null, mineId: undefined });
			}

			// Закрываем FactionList при переходе с FACTION на другой экран
			if (prevItem === 'FACTION' && newItem !== 'FACTION' && modalType === 'faction_list') {
				setModalType('basic');
				setSelected({ tile: null, mineId: undefined });
			}

			// Закрываем другие модальные окна при переключении (кроме тех, что должны оставаться)
			if (newItem !== 'FACTION' && modalType === 'faction_list') {
				setModalType('basic');
				setSelected({ tile: null, mineId: undefined });
			}

			// Закрываем чат при переключении на другой экран
			if (showChat && newItem !== 'FACTION') {
				setShowChat(false);
			}

			// Закрываем другие модальные окна при переключении
			if (showEconomyModal && newItem !== 'SHOP') {
				setShowEconomyModal(false);
			}

			prevActiveMenuItemRef.current = activeMenuItem;
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [activeMenuItem, modalType, showChat, showEconomyModal]);

// Закрываем модалки boosts / talent / coalitions только при нажатии на MAP в футере (когда showMainMenu меняется с true на false)
	const prevShowMainMenuRef = useRef(showMainMenu);
	useEffect(() => {
		// Закрываем модалки только если:
		// 1. Меню закрылось (было true, стало false) - это происходит при нажатии на MAP в футере
		// 2. activeItem === 'MAP'
		// 3. Модалка действительно открыта
		const menuJustClosed = prevShowMainMenuRef.current === true && showMainMenu === false;
    if (menuJustClosed && activeMenuItem === 'MAP' && (modalType === 'boosts' || modalType === 'talent' || modalType === 'coalitions')) {
			// console.log(`Closing ${modalType} modal because MAP button clicked in footer`);
			setModalType('basic');
			setSelected({ tile: null, mineId: undefined });
		}
		prevShowMainMenuRef.current = showMainMenu;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [showMainMenu, activeMenuItem]);

	// Автоматически открываем FactionList при переходе на FACTION через футер
	useEffect(() => {
		if (showMainMenu && activeMenuItem === 'FACTION' && modalType !== 'faction_list') {
			// Создаем псевдо-тайл если не выбран тайл
			if (!selected.tile) {
				setSelected({ tile: makePseudoTile() });
			}
			setModalType('faction_list');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [showMainMenu, activeMenuItem]);


	// Reload profile when main menu opens
	useEffect(() => {
		if (showMainMenu) {
			// console.log('📋 Main menu opened, reloading user profile...');
			const abort = new AbortController();
			
			// Используем loadUserProfile для поддержки мокового режима
			loadUserProfile(abort.signal);
			
			return () => abort.abort();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [showMainMenu]);

	// Обновляем tiles/mines из GET /game/map при смене фракции (join/leave/create),
	// чтобы is_attackable всегда соответствовал серверной логике "только соседние".
	useEffect(() => {
		if (MOCK_MODE) return;
		if (status !== 'ready') return;
		const abort = new AbortController();

		fetchMap(abort.signal)
			.then((mapData) => {
				if (abort.signal.aborted) return;
				setTiles(mapData.tiles);
				setMines(mapData.mines || []);
			})
			.catch((err) => {
				if (abort.signal.aborted) return;
				console.error('❌ [MapScreen] Failed to refresh map after faction change:', err);
			});

		return () => abort.abort();
	}, [clientFactionId, status]);

	// Listen for token changes and reload profile
	useEffect(() => {
		const unsubscribe = tokenManager.onTokenChange((newToken) => {
			// console.log(`🔄 Token changed to: ${newToken.name}, reloading profile...`);
			const abort = new AbortController();
			
			// Reload user profile (используем loadUserProfile для поддержки мокового режима)
			loadUserProfile(abort.signal);
			
			// Also reload faction status
			getMyFaction(abort.signal)
				.then(fraction => {
					if (fraction) {
						localStorage.setItem('fraction_id', fraction.id);
						setClientFactionId(fraction.id);
						// console.log(`✅ Updated fraction ID (${fraction.id}) for new token.`);
					} else {
						localStorage.removeItem('fraction_id');
						setClientFactionId(null);
						// console.log(`🗑️ No fraction for new token, cleared fraction ID.`);
					}
				})
				.catch(err => {
					if (abort.signal.aborted) return;
					console.error('❌ Failed to get fraction for new token:', err);
				});
			
			return () => abort.abort();
		});

		return unsubscribe;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);


	const cols = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.x)) + 1 : 50), [tiles]);
	const rows = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.y)) + 1 : 100), [tiles]);

	// Battle event helper functions
	const getBattleEventForTile = useCallback((tileId: string) => {
		return events.find(event => event.tile_id === tileId) || null;
	}, [events]);

	const getBattleInteractionType = useCallback((tile: ApiTile, event: ApiEvent | null) => {
		if (!event || !clientFactionId) return null;
		
		if (event.initiator_faction_id === clientFactionId) {
			return 'our_attack' as const;
		} else if (tile.faction_id === clientFactionId) {
			return 'enemy_attack_our_tile' as const;
		} else {
			return 'other_battle' as const;
		}
	}, [clientFactionId]);

	const getBattleTimeRemaining = useCallback((event: ApiEvent) => {
		// Просто возвращаем time_remaining из события (декрементируется каждую секунду)
		return event.time_remaining;
	}, []);

	// Load user profile
	const loadUserProfile = useCallback(async (signal?: AbortSignal) => {
		// Profile is now loaded by UserProfileContext
		// MOCK_MODE profile handling removed - context handles this
	}, []);


	const handleTileClick = async (x: number, y: number) => {
		console.log(`🎯 Tile click at (${x}, ${y})`);
		
		// DEBUG: Показываем ближайшие тайлы и шахты для отладки
		const nearbyTiles = tiles.filter(t => 
			Math.abs(t.x - x) <= 2 && Math.abs(t.y - y) <= 2
		);
		const nearbyMines = mines.filter(m => 
			Math.abs(m.x - x) <= 2 && Math.abs(m.y - y) <= 2
		);
		if (nearbyTiles.length > 0) {
			// console.log(`🔍 Nearby tiles (±2):`, nearbyTiles.map(t => `(${t.x},${t.y})`).join(', '));
		}
		if (nearbyMines.length > 0) {
			// console.log(`⛏️ Nearby mines (±2):`, nearbyMines.map(m => `(${m.x},${m.y})`).join(', '));
		}
		
		// First, try to find API tile
		const tile = tiles.find(t => t.x === x && t.y === y);
		if (tile) {
			// Всегда дергаем эндпоинт деталей тайла по клику, чтобы получить актуальные is_immune/is_attackable/current_hp и summary боя
			let tileDetails: TileDetailsResponse | null = null;
			try {
				tileDetails = await fetchTileDetails(tile.id);
				// Синхроним состояние тайла в общем стейте (минимально)
				setTiles(prev =>
					prev.map(t =>
						t.id === tile.id
							? {
									...t,
									is_attackable: tileDetails!.is_attackable,
									is_immune: tileDetails!.is_immune,
									immunity_expires_at: tileDetails!.immunity_expires_at,
									hp: tileDetails!.hp,
									// боевые summary-поля (нужны для отображения результата во время иммунитета)
									current_hp: tileDetails!.current_hp,
									defending_faction_id: tileDetails!.defending_faction_id ?? null,
									winning_faction_id: tileDetails!.winning_faction_id ?? null,
									defeated_faction_id: (tileDetails as any).defeated_faction_id ?? null,
									damage_total: tileDetails!.damage_total,
									defense_contributed: tileDetails!.defense_contributed,
									bonus_damage: (tileDetails as any).bonus_damage ?? null,
									bonus_heal: (tileDetails as any).bonus_heal ?? null,
								}
							: t
					)
				);
			} catch (e) {
				// не блокируем UX — просто используем данные карты
				// console.warn('Failed to fetch tile details on click:', e);
			}

			const effectiveTile = tileDetails ?? tile;
			console.log('🧩 Clicked tile flags:', {
				id: tile.id,
				coords: [tile.x, tile.y],
				faction_id: tile.faction_id,
				clientFactionId,
				is_attackable: tile.is_attackable,
				is_immune: tile.is_immune,
				immunity_expires_at: tile.immunity_expires_at,
			});
			// console.log(`🎯 API Tile found:`);
			// console.log(`  ID: ${tile.id}`);
			// console.log(`  Coordinates: (${tile.x}, ${tile.y})`);
			// console.log(`  Faction ID: ${tile.faction_id}`);
			// console.log(`  Client Faction ID: ${clientFactionId}`);

			// Если клетка под иммунитетом — показываем result-модалку ПО КЛИКУ.
			// ВАЖНО: теперь summary может прийти прямо из `/api/game/map`, поэтому используем его как fallback,
			// даже если `fetchTileDetails` не удался.
			if (effectiveTile.is_immune) {
				const myFactionId = clientFactionId;
				if (myFactionId) {
					const td: TileDataForModal = {
						zone: effectiveTile.zone,
						level: effectiveTile.level,
						texture: effectiveTile.texture,
					};
					// Сначала пробуем queued-result (из WS), если его нет — используем summary из `/api/game/map` / tileDetails.
					const key = `tile:${tile.id}`;
					const queued = pendingBattleResultRef.current[key];
					const battleSummary: BattleSummaryForModal = {
						damage_total: Number(tileDetails?.damage_total ?? effectiveTile.damage_total ?? 0),
						defense_contributed: Number(tileDetails?.defense_contributed ?? effectiveTile.defense_contributed ?? 0),
						max_hp: Number(effectiveTile.hp ?? 0),
						bonus_damage: Number((tileDetails as any)?.bonus_damage ?? (effectiveTile as any)?.bonus_damage ?? 0),
						bonus_heal: Number((tileDetails as any)?.bonus_heal ?? (effectiveTile as any)?.bonus_heal ?? 0),
					};
					const immunity_expires_at = tileDetails?.immunity_expires_at ?? effectiveTile.immunity_expires_at ?? null;
					if (queued) {
						setBattleResultModal({
							...queued,
							tileData: queued.tileData ?? td,
							battleSummary: queued.battleSummary ?? battleSummary,
							immunity_expires_at: queued.immunity_expires_at ?? immunity_expires_at,
						});
						return;
					}
					const defendingFactionId =
						(tileDetails?.defending_faction_id ?? null) ??
						(effectiveTile.defending_faction_id ?? null);
					const winningFactionId =
						(tileDetails?.winning_faction_id ?? null) ??
						(effectiveTile.winning_faction_id ?? null) ??
						(effectiveTile.faction_id ?? null);
					const defeatedFactionId =
						(tileDetails?.defeated_faction_id ?? null) ??
						(effectiveTile.defeated_faction_id ?? null);

					// Case: defense succeeded but server didn't provide winning_faction_id.
					// In this situation defeated_faction_id is the attacker who lost.
					if (winningFactionId == null && defeatedFactionId != null) {
						const isWeDefending = defendingFactionId === myFactionId;
						const isWeAttacking = defeatedFactionId === myFactionId;
						if (isWeDefending) {
							setBattleResultModal({
								kind: 'defend_victory',
								tileData: td,
								battleSummary,
								immunity_expires_at,
							});
						} else if (isWeAttacking) {
							setBattleResultModal({
								kind: 'capture_defeat',
								tileData: td,
								battleSummary,
								immunity_expires_at,
							});
						} else {
							setBattleResultModal({
								kind: 'immunity_defended',
								tileData: td,
								battleSummary,
								immunity_expires_at,
							});
						}
						return;
					}

					if (winningFactionId) {
						const isWeDefending = defendingFactionId === myFactionId;
						const isWeAttacking = !isWeDefending && (winningFactionId === myFactionId || defeatedFactionId === myFactionId);

						if (isWeDefending) {
							setBattleResultModal({
								kind: winningFactionId === myFactionId ? 'defend_victory' : 'defend_defeat',
								tileData: td,
								battleSummary,
								immunity_expires_at,
							});
						} else if (isWeAttacking) {
							setBattleResultModal({
								kind: winningFactionId === myFactionId ? 'capture_victory' : 'capture_defeat',
								tileData: td,
								battleSummary,
								immunity_expires_at,
							});
						} else {
							setBattleResultModal({
								// Важно: при захвате ПУСТОЙ клетки сервер иногда ставит defending_faction_id = winning_faction_id,
								// но проигравшего (defeated_faction_id) нет. В таком случае это "captured", а не "defended".
								kind:
									defendingFactionId && defendingFactionId === winningFactionId && defeatedFactionId
										? 'immunity_defended'
										: 'immunity_captured',
								tileData: td,
								battleSummary,
								immunity_expires_at,
							});
						}
						return;
					}

					// Fallback (no winning faction id):
					// правило для пустых клеток/third-party:
					// - winning_faction_id == null => defended
					// - defeated_faction_id == null => captured
					// Если не хватает обоих — пробуем in-memory outcome (только до перезагрузки).
					let shouldShowDefended: boolean;
					if (defeatedFactionId == null) {
						shouldShowDefended = false;
					} else {
						shouldShowDefended = true;
					}
					if (defeatedFactionId == null) {
						const publicOutcome = immunityPublicOutcomeByKeyRef.current[key];
						if (publicOutcome) shouldShowDefended = publicOutcome === 'defended';
					}
					setBattleResultModal({
						kind: shouldShowDefended ? 'immunity_defended' : 'immunity_captured',
						tileData: td,
						battleSummary,
						immunity_expires_at,
					});
					return;
				}
				// Если у игрока нет фракции или не удалось определить результат — не открываем обычные модалки,
				// чтобы не показывать "старую" AbleToCapture с иммунитетом.
				return;
			}

			// Проверяем, является ли пользователь стримером без столицы
			if (userProfile?.is_streamer) {
				// Проверяем, есть ли у пользователя фракция с столицей
				const myFaction = clientFactionId ? factions.find(f => f.id === clientFactionId) : null;
				const hasCapital = myFaction?.capital_tile_id;
				
				// Если стример и нет столицы (или нет фракции) - открываем SetCapitalModal при клике на любую ячейку
				if (!hasCapital) {
					// console.log('  -> Streamer without capital clicked tile, opening SET CAPITAL modal.');
					setSelected({ tile, mineId: undefined });
					setModalType('set_capital');
					return;
				}
			}

			// Проверяем, есть ли активное событие BATTLE (атаки) на этот тайл
			const battleEvent = getBattleEventForTile(tile.id);
			if (battleEvent && battleEvent.type === 'BATTLE') {
				// Запрашиваем актуальную информацию о битве
				try {
					const status = await getTileCombatStatus(tile.id);
					// console.log('✅ Combat status fetched:', status);
					setCombatStatus(status);
					
					// Обновляем tileDamage с актуальным current_hp из API
					setTileDamage(prev => ({ ...prev, [tile.id]: status.current_hp }));
					
					// Обновляем событие с актуальным прогрессом (общий урон)
					const totalDamage = status.damages.reduce((sum, d) => sum + d.total_damage, 0);
					setEvents(prevEvents =>
						prevEvents.map(e =>
							e.tile_id === tile.id && e.type === 'BATTLE'
								? { ...e, progress: totalDamage }
								: e
						)
					);
				} catch (error) {
					console.error('❌ Failed to fetch combat status:', error);
					setCombatStatus(null);
				}
				
				// Если мы атакуем
				if (battleEvent.initiator_faction_id === clientFactionId) {
					// console.log('  -> Active battle event found where we are attacking, opening CAPTURED modal.');
					setSelected({ tile, mineId: undefined });
					setModalType('captured');
					return;
				}
				// Если нас атакуют (мы защищаемся)
				if (tile.faction_id === clientFactionId) {
					// console.log('  -> Active battle event found where we are defending, opening DEFENDING modal.');
					setSelected({ tile, mineId: undefined });
					setModalType('defending');
					return;
				}
			}

			// Проверяем, является ли этот тайл столицей (любой фракции)
			const isCapital = factions.some(faction => faction.capital_tile_id === tile.id);
			// console.log(`  -> Checking if capital: ${isCapital}`);

			if (effectiveTile.faction_id === null) {
				// console.log('  -> No faction, opening CAPTURE modal with real data.');
				// Запрашиваем реальные данные боевого статуса только если есть активный бой
				const activeBattleEvent = getBattleEventForTile(tile.id);
				if (activeBattleEvent && activeBattleEvent.type === 'BATTLE') {
					try {
						const status = await getTileCombatStatus(tile.id);
						setCombatStatus(status);
						// Обновляем tileDamage с актуальным current_hp из API
						setTileDamage(prev => ({ ...prev, [tile.id]: status.current_hp }));
						// Обновляем событие с актуальным прогрессом (общий урон)
						const totalDamage = status.damages.reduce((sum, d) => sum + d.total_damage, 0);
						setEvents(prevEvents =>
							prevEvents.map(e =>
								e.tile_id === tile.id && e.type === 'BATTLE'
									? { ...e, progress: totalDamage }
									: e
							)
						);
					} catch (error) {
						console.error('❌ Failed to fetch combat status for capture:', error);
						// Продолжаем открывать модалку даже если запрос не удался
					}
				} else {
					// Нет активного боя - очищаем combat status
					setCombatStatus(null);
				}
				setModalType('capture');
			} else if (isCapital) {
				// console.log('  -> CAPITAL tile, opening FACTION modal.');
				// Сохраняем ID фракции столицы для передачи в модал
				setSelected({ tile, mineId: undefined, capitalFactionId: tile.faction_id ?? undefined });
				setModalType('faction');
				return; // Выходим раньше, чтобы избежать перезаписи selected
		} else if (effectiveTile.faction_id === clientFactionId) {
			// console.log('  -> Own faction tile (not capital), checking for active TILE_UPGRADE event...');
			
			// Проверяем, есть ли активное событие TILE_UPGRADE для этого тайла
			const upgradeEvent = events.find(e => e.tile_id === tile.id && e.type === 'TILE_UPGRADE');
			
			if (upgradeEvent) {
				// console.log('  -> Active TILE_UPGRADE event found, fetching upgrade status...');
				
				// Запрашиваем актуальную информацию об улучшении
				try {
					const status = await getTileUpgradeStatus(tile.id);
					// console.log('✅ Upgrade status fetched:', status);
					setUpgradeStatus(status);
					setModalType('donation'); // Открываем модальное окно Donation с реальными данными
				} catch (error) {
					console.error('❌ Failed to fetch upgrade status:', error);
					setModalType('donation'); // Открываем модальное окно даже если запрос не удался
				}
			} else {
				// console.log('  -> No active TILE_UPGRADE event, opening CONTRIBUTE TO TILE modal.');
				setModalType('contribute'); // Первое модальное окно (CONTRIBUTE TO TILE)
			}
			} else {
				// Enemy/foreign tile - для всех показываем AbleToCapture с реальными данными
				// Запрашиваем реальные данные боевого статуса только если есть активный бой
				const activeBattleEvent = getBattleEventForTile(tile.id);
				if (activeBattleEvent && activeBattleEvent.type === 'BATTLE') {
					try {
						const status = await getTileCombatStatus(tile.id);
						setCombatStatus(status);
						// Обновляем tileDamage с актуальным current_hp из API
						setTileDamage(prev => ({ ...prev, [tile.id]: status.current_hp }));
						// Обновляем событие с актуальным прогрессом (общий урон)
						const totalDamage = status.damages.reduce((sum, d) => sum + d.total_damage, 0);
						setEvents(prevEvents =>
							prevEvents.map(e =>
								e.tile_id === tile.id && e.type === 'BATTLE'
									? { ...e, progress: totalDamage }
									: e
							)
						);
					} catch (error) {
						console.error('❌ Failed to fetch combat status for capture:', error);
						// Продолжаем открывать модалку даже если запрос не удался
					}
				} else {
					// Нет активного боя - очищаем combat status
					setCombatStatus(null);
				}
				setModalType('capture');
			}

			setSelected({ tile: effectiveTile as ApiTile, mineId: undefined });
			return;
		}
		
	// If no API tile found, check if there's a mine at this position
	const mine = mines.find(m => m.x === x && m.y === y);
	if (mine) {
		console.log('⛏️ Clicked mine flags:', {
			id: mine.id,
			coords: [mine.x, mine.y],
			faction_id: mine.faction_id,
			clientFactionId,
			is_attackable: mine.is_attackable,
			is_immune: mine.is_immune,
			immunity_expires_at: mine.immunity_expires_at,
		});
		// console.log(`🎯 Mine-only position clicked:`);
		// console.log(`  Mine ID: ${mine.id}`);
		// console.log(`  Coordinates: (${mine.x}, ${mine.y})`);
		// console.log(`  Zone: ${mine.zone}`);
		// console.log(`  Mine Type: ${mine.type}`);
		// console.log(`  Mine HP: ${mine.hp}`);
		// console.log(`  Mine Faction ID: ${mine.faction_id}`);
		// console.log(`  Client Faction ID: ${clientFactionId}`);

		// Если шахта под иммунитетом — показываем результатную модалку ПО КЛИКУ.
		// Сначала пробуем queued-result (из WS), если его нет — используем summary из `/api/game/map`.
		if (mine.is_immune) {
			const key = `mine:${mine.id}`;
			const queued = pendingBattleResultRef.current[key];
			const battleSummary: BattleSummaryForModal = {
				damage_total: Number(mine.damage_total ?? 0),
				defense_contributed: Number(mine.defense_contributed ?? 0),
				max_hp: Number(mine.hp ?? 0),
				bonus_damage: Number((mine as any).bonus_damage ?? 0),
				bonus_heal: Number((mine as any).bonus_heal ?? 0),
			};
			const immunity_expires_at = mine.immunity_expires_at ?? null;
			if (queued) {
				setBattleResultModal({
					...queued,
					battleSummary: queued.battleSummary ?? battleSummary,
					immunity_expires_at: queued.immunity_expires_at ?? immunity_expires_at,
				});
				return;
			}

			const myFactionId = clientFactionId;
			if (myFactionId) {
				const mineTileData: TileDataForModal = { zone: mine.zone, level: 1, texture: 0 };
				const mineData = { zone: mine.zone, type: mine.type, output: mine.output };
				const defendingFactionId = mine.defending_faction_id ?? null;
				const winningFactionId = (mine.winning_faction_id ?? null) ?? (mine.faction_id ?? null);
				const defeatedFactionId = mine.defeated_faction_id ?? null;

				if (winningFactionId == null && defeatedFactionId != null) {
					const isWeDefending = defendingFactionId === myFactionId;
					const isWeAttacking = defeatedFactionId === myFactionId;
					if (isWeDefending) {
						setBattleResultModal({
							kind: 'defend_victory',
							tileData: mineTileData,
							mineData,
							battleSummary,
							immunity_expires_at,
						});
					} else if (isWeAttacking) {
						setBattleResultModal({
							kind: 'capture_defeat',
							tileData: mineTileData,
							mineData,
							battleSummary,
							immunity_expires_at,
						});
					} else {
						setBattleResultModal({
							kind: 'immunity_defended',
							tileData: mineTileData,
							mineData,
							battleSummary,
							immunity_expires_at,
						});
					}
					return;
				}

				if (winningFactionId) {
					const isWeDefending = defendingFactionId === myFactionId;
					const isWeAttacking = !isWeDefending && (winningFactionId === myFactionId || defeatedFactionId === myFactionId);
					if (isWeDefending) {
						setBattleResultModal({
							kind: winningFactionId === myFactionId ? 'defend_victory' : 'defend_defeat',
							tileData: mineTileData,
							mineData,
							battleSummary,
							immunity_expires_at,
						});
					} else if (isWeAttacking) {
						setBattleResultModal({
							kind: winningFactionId === myFactionId ? 'capture_victory' : 'capture_defeat',
							tileData: mineTileData,
							mineData,
							battleSummary,
							immunity_expires_at,
						});
					} else {
						setBattleResultModal({
							kind:
								defendingFactionId && defendingFactionId === winningFactionId && defeatedFactionId
									? 'immunity_defended'
									: 'immunity_captured',
							tileData: mineTileData,
							mineData,
							battleSummary,
							immunity_expires_at,
						});
					}
					return;
				}

				// Fallback (no winning faction id): same rule as tiles
				let shouldShowDefended: boolean;
				if (defeatedFactionId == null) {
					shouldShowDefended = false;
				} else {
					shouldShowDefended = true;
				}
				if (defeatedFactionId == null) {
					const publicOutcome = immunityPublicOutcomeByKeyRef.current[key];
					if (publicOutcome) shouldShowDefended = publicOutcome === 'defended';
				}
				setBattleResultModal({
					kind: shouldShowDefended ? 'immunity_defended' : 'immunity_captured',
					tileData: mineTileData,
					mineData,
					battleSummary,
					immunity_expires_at,
				});
				return;
			}
		}
		
		// Create a pseudo-tile for mine-only positions
		const pseudoTile: ApiTile = {
			id: `mine-${mine.id}`,
			x: mine.x,
			y: mine.y,
			zone: mine.zone,
			level: 1,
			hp: mine.hp,
			defense: mine.defense,
			faction_id: mine.faction_id,
			texture: 0,
			is_attackable: mine.is_attackable,
			is_immune: mine.is_immune,
			immunity_expires_at: mine.immunity_expires_at,
			// summary-поля из `/api/game/map` (важны для UI во время иммунитета)
			current_hp: mine.current_hp ?? null,
			defending_faction_id: mine.defending_faction_id ?? null,
			winning_faction_id: mine.winning_faction_id ?? null,
			damage_total: mine.damage_total ?? null,
			defense_contributed: mine.defense_contributed ?? null,
		};
		
		// Проверяем, есть ли активное событие BATTLE (атаки) на эту шахту
		const battleEvent = getBattleEventForTile(pseudoTile.id);
		if (battleEvent && battleEvent.type === 'BATTLE') {
			// Запрашиваем актуальную информацию о битве для шахты
			try {
				const status = await getMineCombatStatus(mine.id);
				console.log('✅ Mine combat status fetched:', status);
				setCombatStatus(status);
				
				// Обновляем tileDamage с актуальным current_hp из API (используем pseudo-tile ID)
				const pseudoTileId = `mine-${mine.id}`;
				setTileDamage(prev => ({ ...prev, [pseudoTileId]: status.current_hp }));
				
				// Обновляем событие с актуальным прогрессом (общий урон)
				const totalDamage = status.damages.reduce((sum, d) => sum + d.total_damage, 0);
				setEvents(prevEvents =>
					prevEvents.map(e =>
						e.tile_id === pseudoTileId && e.type === 'BATTLE'
							? { ...e, progress: totalDamage }
							: e
					)
				);
			} catch (error) {
				console.error('❌ Failed to fetch combat status for mine:', error);
				setCombatStatus(null);
			}
			
			// Если мы атакуем шахту
			if (battleEvent.initiator_faction_id === clientFactionId) {
				console.log('  -> Active battle event found where we are attacking mine, opening CAPTURED modal.');
				setSelected({ tile: pseudoTile, mineId: mine.id });
				setModalType('captured');
				return;
			}
			// Если нашу шахту атакуют (мы защищаемся)
			if (mine.faction_id === clientFactionId) {
				console.log('  -> Active battle event found where our mine is under attack, opening DEFENDING modal.');
				setSelected({ tile: pseudoTile, mineId: mine.id });
				setModalType('defending');
				return;
			}
			// Если событие BATTLE есть, но мы не атакуем и шахта не наша - открываем capture с данными боя
			// (кто-то другой атакует эту шахту)
			console.log('  -> Active battle event found but we are not attacking and mine is not ours, opening CAPTURE modal.');
			setSelected({ tile: pseudoTile, mineId: mine.id });
			setModalType('capture');
			return;
		}
		
	// Check if mine belongs to client's faction
	if (mine.faction_id === clientFactionId) {
		// console.log('  -> Own faction mine, checking for active MINE_UPGRADE event...');
		
		// Проверяем, есть ли активное событие MINE_UPGRADE для этой шахты
		// Событие приходит с tile_id равным mine.id (без префикса "mine-")
		const upgradeEvent = events.find(e => e.tile_id === mine.id && e.type === 'MINE_UPGRADE');
		
		if (upgradeEvent) {
			// console.log('  -> Active MINE_UPGRADE event found, fetching upgrade status...');
			
			// Запрашиваем актуальную информацию об улучшении шахты
			try {
				const status = await getMineUpgradeStatus(mine.id);
				// console.log('✅ Mine upgrade status fetched:', status);
				setUpgradeStatus(status as any); // Cast to any since Donation modal expects TileUpgradeStatus or MineUpgradeStatus
				setModalType('donation'); // Открываем модальное окно Donation с реальными данными
			} catch (error) {
				console.error('❌ Failed to fetch mine upgrade status:', error);
				setModalType('donation'); // Открываем модальное окно даже если запрос не удался
			}
		} else {
			// console.log('  -> No active MINE_UPGRADE event, opening MINE_INFO modal.');
			setModalType('mine_info');
		}
		setSelected({ tile: pseudoTile, mineId: mine.id });
		} else {
			// console.log('  -> Enemy faction mine (or neutral), opening CAPTURE modal with real data.');
			// Для всех показываем AbleToCapture с реальными данными
			// Запрашиваем реальные данные боевого статуса только если есть активный бой
			const pseudoTileId = `mine-${mine.id}`;
			const activeBattleEvent = getBattleEventForTile(pseudoTileId);
			if (activeBattleEvent && activeBattleEvent.type === 'BATTLE') {
				try {
					const status = await getMineCombatStatus(mine.id);
					setCombatStatus(status);
					// Обновляем tileDamage с актуальным current_hp из API (используем pseudo-tile ID)
					setTileDamage(prev => ({ ...prev, [pseudoTileId]: status.current_hp }));
					// Обновляем событие с актуальным прогрессом (общий урон)
					const totalDamage = status.damages.reduce((sum, d) => sum + d.total_damage, 0);
					setEvents(prevEvents =>
						prevEvents.map(e =>
							e.tile_id === pseudoTileId && e.type === 'BATTLE'
								? { ...e, progress: totalDamage }
								: e
						)
					);
					
					// Проверяем, есть ли активный бой и атакуем ли мы эту шахту
					// Если есть активный бой и мы атакуем (есть урон от нашей фракции), открываем 'captured' вместо 'capture'
					const ourDamage = status.damages.find(d => d.faction_id === clientFactionId);
					if (status.is_active && ourDamage && ourDamage.total_damage > 0) {
						console.log('  -> Active battle found where we are attacking mine, opening CAPTURED modal.');
						setSelected({ tile: pseudoTile, mineId: mine.id });
						setModalType('captured');
						return;
					}
				} catch (error) {
					console.error('❌ Failed to fetch combat status for mine capture:', error);
					// Продолжаем открывать модалку даже если запрос не удался
				}
			} else {
				// Нет активного боя - очищаем combat status
				setCombatStatus(null);
			}
			setModalType('capture');
			setSelected({ tile: pseudoTile, mineId: mine.id });
		}
		return;
	}
		
		// console.log(`❌ No tile or mine found at coordinates (${x}, ${y})`);
	};

	const [tileDamage, setTileDamage] = useState<Record<string, number>>({});

	const handleCapture = async (tile: ApiTile) => {
		// UI guard: сервер вычисляет is_attackable (только соседние), иммунитет отдельным флагом
		if (!tile.is_attackable) {
			setNotification({
				text: 'Нельзя атаковать: можно атаковать только соседние клетки/шахты',
				palette: 'red',
			});
			return;
		}
		if (tile.is_immune) {
			setNotification({
				text: 'Нельзя атаковать: объект под иммунитетом',
				palette: 'red',
			});
			return;
		}
		try {
			// console.log(`🎯 Handling capture for tile: ${tile.id}`);
			// console.log(`🔍 selected.mineId: ${selected.mineId}`);
			
			// Determine if we're attacking a mine or a tile
			const isMine = selected.mineId !== undefined;
			const targetId = isMine ? selected.mineId! : tile.id;
			
			// console.log(`⚔️ Attacking ${isMine ? 'MINE' : 'TILE'}: ${targetId}`);
			
			// Use appropriate attack function
			const response = isMine ? await attackMine(targetId) : await attackTile(targetId);
			
			const initiatorFractionId = localStorage.getItem('fraction_id');
			if (!initiatorFractionId) {
				console.error('No fraction_id found in localStorage');
				return;
			}
			
			// Максимальное HP берем из tile.hp или mine.hp (из API) - оно НЕ должно меняться при атаке
			const maxHp = isMine 
				? (mines.find(m => m.id === targetId)?.hp ?? tile.hp)
				: tile.hp;
			
			// Вычисляем оставшееся HP после атаки (текущее HP)
			const newHp = Math.max(0, maxHp - response.total_damage);
			
			// Для шахты используем pseudo-tile ID
			const tileIdForDamage = isMine ? `mine-${targetId}` : tile.id;
			
			// Запрашиваем актуальный статус боя после атаки, чтобы получить правильный current_hp из эндпоинта
			try {
				const combatStatus = isMine 
					? await getMineCombatStatus(targetId)
					: await getTileCombatStatus(targetId);
				setCombatStatus(combatStatus);
				// Обновляем tileDamage с актуальным current_hp из API (из эндпоинта боевки)
				setTileDamage(prev => ({ ...prev, [tileIdForDamage]: combatStatus.current_hp }));
				// Обновляем событие с актуальным прогрессом (общий урон из damages)
				const totalDamage = combatStatus.damages.reduce((sum, d) => sum + d.total_damage, 0);
				const serverTime = response.server_time || Math.floor(Date.now() / 1000);
				const timeRemaining = Math.max(0, combatStatus.end_time - serverTime);
				const newEvent: ApiEvent = {
					tile_id: tileIdForDamage,
					x: tile.x,
					y: tile.y,
					type: 'BATTLE',
					initiator_faction_id: initiatorFractionId,
					end_time: combatStatus.end_time,
					goal: maxHp, // Максимальное HP из данных карты (не меняется)
					progress: totalDamage, // Нанесенный урон из эндпоинта боевки
					time_remaining: timeRemaining
				};
				setEvents(prevEvents => [...prevEvents, newEvent]);
			} catch (error) {
				console.error('❌ Failed to fetch combat status after attack:', error);
				// Fallback: используем данные из response
				setTileDamage(prev => ({ ...prev, [tileIdForDamage]: newHp }));
				const serverTime = response.server_time || Math.floor(Date.now() / 1000);
				const timeRemaining = Math.max(0, response.battle_end_time - serverTime);
				const newEvent: ApiEvent = {
					tile_id: tileIdForDamage,
					x: tile.x,
					y: tile.y,
					type: 'BATTLE',
					initiator_faction_id: initiatorFractionId,
					end_time: response.battle_end_time,
					goal: maxHp, // Максимальное HP из данных карты
					progress: response.total_damage,
					time_remaining: timeRemaining
				};
				setEvents(prevEvents => [...prevEvents, newEvent]);
			}
			
			// console.log(`✅ ${isMine ? 'Mine' : 'Tile'} attack successful`);
			
			// НЕ обновляем tile.hp или mine.hp - это максимальное HP из данных карты, оно не должно меняться
			// Текущее HP хранится в tileDamage и берется из эндпоинта боевки
			
			// Показываем уведомление об успешной атаке
			setNotification({
				text: response.message || `${isMine ? 'Mine' : 'Tile'} attack successful`,
				palette: 'green'
			});
			
			// Переключаем модальное окно сразу - уведомление покажется в captured modal
			setModalType('captured');
		} catch (error: any) {
			console.error(`Failed to capture ${selected.mineId ? 'mine' : 'tile'}:`, error);
			
			// Проверяем, является ли это ошибкой "уже в бою"
			if (error instanceof AlreadyInBattleError) {
				setShowAlreadyInBattleModal(true);
				return;
			}
			
			// Показываем уведомление об ошибке
			// Остаёмся в том же модальном окне
			setNotification({
				text: error?.message || 'Attack failed',
				palette: 'red'
			});
		}
	};

	const handleDefend = async (tile: ApiTile) => {
		try {
			// console.log(`🛡️ Handling defend for tile: ${tile.id}`);
			// console.log(`🔍 selected.mineId: ${selected.mineId}`);
			
			// Determine if we're defending a mine or a tile
			const isMine = selected.mineId !== undefined;
			const targetId = isMine ? selected.mineId! : tile.id;
			
			// console.log(`🛡️ Defending ${isMine ? 'MINE' : 'TILE'}: ${targetId}`);
			
			// Use appropriate defend function
			const response = isMine ? await defendMine(targetId) : await defendTile(targetId);
			
			// console.log(`✅ ${isMine ? 'Mine' : 'Tile'} defend successful:`, response);
			
			// Обновляем HP тайла/шахты в state (добавляем heal_amount)
			const newHp = tile.hp + response.heal_amount;
			
			if (isMine) {
				setMines(prevMines =>
					prevMines.map(m =>
						m.id === targetId
							? { ...m, hp: newHp }
							: m
					)
				);
			} else {
				setTiles(prevTiles => 
					prevTiles.map(t => 
						t.id === tile.id 
							? { ...t, hp: newHp }
							: t
					)
				);
			}
			
			// Обновляем selected tile с новым HP
			setSelected(prev => ({
				...prev,
				tile: prev.tile ? { ...prev.tile, hp: newHp } : null
			}));
			
			// Показываем уведомление об успешной защите
			setNotification({
				text: response.message || `Defense successful! Healed for ${response.heal_amount} HP`,
				palette: 'green'
			});
			
			// НЕ закрываем модальное окно - пользователь увидит уведомление и закроет сам
		} catch (error: any) {
			console.error(`Failed to defend ${selected.mineId ? 'mine' : 'tile'}:`, error);
			
			// Проверяем, является ли это ошибкой "уже в бою"
			if (error instanceof AlreadyInBattleError) {
				setShowAlreadyInBattleModal(true);
				return;
			}
			
			// Показываем уведомление об ошибке
			setNotification({
				text: error?.message || 'Defense failed',
				palette: 'red'
			});
		}
	};

	const mineIconByType: Record<MineType, string> = { DEFAULT: defaultMine, IMPROVED: improvedMine, EPIC: epicMine };


	const capitalIconByZone = {
		NORTH: blueCapitalFlag,
		EAST: greenCapitalFlag,
		SOUTH: orangeCapitalHex,
		WEST: yellowCapitalFlag,
	} as const;


	if (status === 'loading' || status === 'idle') return <Loading loaded={loaded} total={total} />;
	if (status === 'error') return <ErrorView message={error} onRetry={() => window.location.reload()} />;

	return (
		<div style={{ height: '100vh', overflow: 'hidden', overscrollBehavior: 'contain', background: '#0E254D' }}>
		{/* Token Switcher */}
		<TokenSwitcher onTokenChange={() => {
			// Profile will be reloaded by the tokenManager.onTokenChange listener
			// console.log('🔄 TokenSwitcher: Token changed, profile will be reloaded');
		}} />
		
		{/* Карта и TopBar отображаются только на экране MAP (и когда не открыт чат) */}
		{currentScreen === 'MAP' && !showChat && (
			<>
				{/* Header (Figma-like Navigation bar) */}
				<div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20 }}>
					<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(32px)' }}>
			<TopBar 
							goldBalance={userProfile?.gold_balance || 0}
							username={userProfile?.first_name || 'Player'}
							level={userProfile?.level || 1}
							avatarUrl={userProfile?.photo_url}
					attack={userProfile?.attack || 0}
					defense={userProfile?.defense || 0}
						onOpenSeasonalPrize={() => setCurrentScreen('SEASONAL_PRIZE')}
						onOpenSeason7={() => setShowSeason7Modal(true)}
						menuRef={menuRef}
						onToggleMenu={() => { setCurrentScreen('FACTION'); }}
					/>
					</div>
				</div>

					{/* Бусты под header */}
					{(() => {
						const activeBoosts = userProfile?.boosts?.filter(boost => {
							if (!boost.expires_at) return false;
							const expiresAt = new Date(boost.expires_at).getTime();
							const now = new Date().getTime();
							return expiresAt > now;
						}) || [];
						
						if (activeBoosts.length === 0) return null;
						
						return (
							<div style={{
								position: 'fixed',
								top: 'calc(68px + var(--safe-area-top))', // Под TopBar + safe area
								left: 16,
								display: 'flex',
								flexDirection: 'row',
								gap: '8px',
								zIndex: 19,
								pointerEvents: 'none',
							}}>
								{activeBoosts.map((boost) => (
									<div key={boost.boost_id} style={{ pointerEvents: 'auto' }}>
										<BoostCard boost={boost} />
									</div>
								))}
							</div>
						);
					})()}

					<HexGridCanvas
						cols={cols}
						rows={rows}
						tileWidth={62}
						tileHeight={41}
						className="map-svg"
						apiTiles={tiles}
						onTileClick={handleTileClick}
						mines={mines}
						events={events}
						mineIconByType={mineIconByType}
						capitalIconByZone={capitalIconByZone}
						clientFactionId={clientFactionId}
						immunityOutcomeByKey={immunityOutcomeByKey}
						factions={factions}
						tileDamage={tileDamage}
						getBattleEventForTile={getBattleEventForTile}
						getBattleInteractionType={getBattleInteractionType}
						getBattleTimeRemaining={getBattleTimeRemaining}
					/>
					
					{/* Глобальное уведомление поверх всего интерфейса */}
					{notification && (
						<div style={{
							position: 'fixed',
							top: 'calc(100px + var(--safe-area-top))',
							left: '50%',
							transform: 'translateX(-50%)',
							zIndex: 1000,
							pointerEvents: 'none',
						}}>
							<NotifyBanner
								text={notification.text}
								palette={notification.palette}
								isVisible={true}
								onClose={() => setNotification(null)}
								zIndex={1000}
							/>
						</div>
					)}
				</>
			)}

		{/* Глобальный UserProfileHeader для всех экранов кроме MAP */}
		{currentScreen !== 'MAP' && !showChat && (
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				zIndex: 61,
				overflow: 'visible',
			}}>
				<UserProfileHeader currentScreen={currentScreen} />
			</div>
		)}

			{clansOpen && (
				<div style={{ position: 'fixed', inset: 0, background: '#00000055', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }} onClick={() => !creating && setClansOpen(false)}>
					<div style={{ background: '#fff', color: '#222', borderRadius: 10, minWidth: 320, maxWidth: 420, width: '90vw', padding: 16 }} onClick={(e) => e.stopPropagation()}>
						<h3 style={{ margin: '0 0 12px' }}>Создание фракции</h3>
						<label style={{ display: 'block', fontSize: 13, color: '#555', marginBottom: 6 }}>Название фракции</label>
						<input value={fractionName} onChange={(e) => setFractionName(e.target.value)} placeholder="My Fraction" style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #ccc' }} />
						{createError && <div style={{ color: '#b00020', fontSize: 12, marginTop: 8 }}>{createError}</div>}
						<div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
							<button disabled={creating} onClick={() => setClansOpen(false)} style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: '#fff' }}>Отмена</button>
							<button disabled={creating || !fractionName.trim()} onClick={async () => {
								setCreating(true); setCreateError('');
								try { const resp = await createFraction(fractionName.trim()); setClansOpen(false); setFractionName(''); localStorage.setItem('fraction_id', resp.fraction_id); }
								catch (err) { setCreateError(err instanceof Error ? err.message : String(err)); }
								finally { setCreating(false); }
							}} style={{ padding: '10px 12px', borderRadius: 8, border: `1px solid ${colors.green5}`, background: colors.green4, color: '#fff' }}> {creating ? 'Создаем…' : 'Создать'} </button>
						</div>
					</div>
				</div>
			)}

      {selected.tile && modalType === 'basic' && (
			<TileModal_TileInfo 
				tile={selected.tile} 
				factions={factions}
          onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}} 
				role={role}
          navigate={(t) => setModalType(t)}
		/>
	)}
			
			{selected.tile && modalType === 'contribute' && (
        <TileModal_Contribute 
					tile={selected.tile} 
					factions={factions}
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
					}} 
					role={role}
          navigate={(next) => {
						// ВАЖНО: при переходе в donation нужно сначала получить upgradeStatus,
						// иначе модалка "исчезает" (условие рендера: modalType === 'donation' && upgradeStatus).
						if (next === 'donation' && selected.tile) {
							(async () => {
								try {
									const status = await getTileUpgradeStatus(selected.tile!.id);
									setUpgradeStatus(status);
									setModalType('donation');
								} catch (err) {
									console.error('❌ Failed to fetch upgrade status for donation modal:', err);
									setNotification({
										text: `Не удалось загрузить данные улучшения: ${err instanceof Error ? err.message : String(err)}`,
										palette: 'red',
									});
									// Остаемся в текущей модалке, не закрываем.
									setModalType('contribute');
								}
							})();
							return;
						}
						setModalType(next as any);
					}}
				/>
			)}
			
		{selected.tile && modalType === 'defending' && (() => {
			const battleEvent = getBattleEventForTile(selected.tile.id);
			const isMine = selected.mineId !== undefined;
			const targetId = isMine ? selected.mineId! : selected.tile.id;
			// "Your defense" in UI = user's defense STAT (not contribution)
			const yourDefense = Number(userProfile?.defense ?? 0);
			const totalDefense = Number(
				isMine
					? (totalDefenseByMineIdRef.current[targetId] ?? mines.find(m => m.id === targetId)?.defense_contributed ?? 0)
					: (totalDefenseByTileIdRef.current[targetId] ?? tiles.find(t => t.id === targetId)?.defense_contributed ?? selected.tile.defense_contributed ?? 0)
			);
			return (
				<TileModal_Defending 
					tile={selected.tile}
					factions={factions}
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
						setNotification(null);
					}} 
					role={role}
					navigate={(t) => setModalType(t)}
					currentHp={tileDamage[selected.tile.id]}
					battleTimeRemaining={battleEvent?.time_remaining}
					yourDefense={yourDefense}
					totalDefense={totalDefense}
					onDefend={handleDefend}
					notification={notification}
					onCloseNotification={() => setNotification(null)}
				/>
			);
		})()}
			
			{selected.tile && modalType === 'unable_to_defend' && (
        <TileModal_UnableToDefend 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
					yourDefense={Number(userProfile?.defense ?? 0)}
					totalDefense={Number(selected.mineId
						? (totalDefenseByMineIdRef.current[selected.mineId!] ?? mines.find(m => m.id === selected.mineId!)?.defense_contributed ?? 0)
						: (totalDefenseByTileIdRef.current[selected.tile!.id] ?? tiles.find(t => t.id === selected.tile!.id)?.defense_contributed ?? selected.tile!.defense_contributed ?? 0)
					)}
				/>
			)}
			
		{selected.tile && modalType === 'capture' && (() => {
			// СИНХРОНИЗАЦИЯ: Обновляем selected.tile с актуальными данными карты
			// Это важно при обновлении иммунитета через WebSocket
			if (!selected.tile) return null; // TypeScript guard
			
			let actualTile = selected.tile;
			const currentTile = selected.tile; // Для TypeScript
			let mineData: { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; type: 'DEFAULT' | 'IMPROVED' | 'EPIC'; output: number } | undefined;
			
			// Если это шахта (mineId есть или tile.id начинается с "mine-")
			if (selected.mineId || currentTile.id.startsWith('mine-')) {
				const mineId = selected.mineId || currentTile.id.replace('mine-', '');
				const actualMine = mines.find(m => m.id === mineId);
				if (actualMine) {
					mineData = { zone: actualMine.zone, type: actualMine.type, output: actualMine.output };
					// ВСЕГДА обновляем pseudoTile с актуальными данными шахты из карты
					actualTile = {
						id: `mine-${actualMine.id}`,
						x: actualMine.x,
						y: actualMine.y,
						zone: actualMine.zone,
						level: 1,
						hp: actualMine.hp,
						defense: actualMine.defense,
						faction_id: actualMine.faction_id,
						texture: 0,
						is_attackable: actualMine.is_attackable,
						is_immune: actualMine.is_immune,
						immunity_expires_at: actualMine.immunity_expires_at,
					};
				}
			} else {
				// Для обычных клеток ищем актуальную клетку по ID
				const actualTileFromMap = tiles.find(t => t.id === currentTile.id);
				if (actualTileFromMap) {
					actualTile = actualTileFromMap;
				}
			}
			
			const battleEvent = getBattleEventForTile(actualTile.id);
			const currentHp = tileDamage[actualTile.id];
			const maxHp = actualTile.hp;
			// Вычисляем нанесенный урон: либо из события, либо как maxHp - currentHp
			const totalDamage = battleEvent?.progress ?? (currentHp !== undefined ? maxHp - currentHp : 0);
			return (
				<TileModal_AbleToCapture 
					tile={actualTile}
					factions={factions}
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
						setNotification(null);
					}}
					role={role}
					navigate={(t) => setModalType(t)}
					onCapture={handleCapture}
					userAttack={userProfile?.attack ?? 0}
					mineData={mineData}
					totalDamage={totalDamage}
					currentHp={currentHp}
					notification={notification}
					onCloseNotification={() => setNotification(null)}
				/>
			);
		})()}
			
			{selected.tile && modalType === 'defended' && (
        <TileModal_Defended 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
					yourDefense={Number(userProfile?.defense ?? 0)}
					totalDefense={Number(selected.mineId
						? (totalDefenseByMineIdRef.current[selected.mineId!] ?? mines.find(m => m.id === selected.mineId!)?.defense_contributed ?? 0)
						: (totalDefenseByTileIdRef.current[selected.tile!.id] ?? tiles.find(t => t.id === selected.tile!.id)?.defense_contributed ?? selected.tile!.defense_contributed ?? 0)
					)}
				/>
			)}
			
		{selected.tile && modalType === 'captured' && (() => {
			// СИНХРОНИЗАЦИЯ: Обновляем selected.tile с актуальными данными карты
			// Это важно при обновлении страницы, когда selected.tile может содержать устаревшие данные
			if (!selected.tile) return null; // TypeScript guard
			
			let actualTile = selected.tile;
			const currentTile = selected.tile; // Для TypeScript
			let mineData: { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; type: 'DEFAULT' | 'IMPROVED' | 'EPIC'; output: number } | undefined;
			
			// Если это шахта (mineId есть или tile.id начинается с "mine-")
			if (selected.mineId || currentTile.id.startsWith('mine-')) {
				const mineId = selected.mineId || currentTile.id.replace('mine-', '');
				const actualMine = mines.find(m => m.id === mineId);
				if (actualMine) {
					mineData = { zone: actualMine.zone, type: actualMine.type, output: actualMine.output };
					// ВСЕГДА обновляем pseudoTile с актуальными данными шахты из карты
					actualTile = {
						id: `mine-${actualMine.id}`,
						x: actualMine.x,
						y: actualMine.y,
						zone: actualMine.zone,
						level: 1,
						hp: actualMine.hp, // ВСЕГДА берем из актуальных данных карты
						defense: actualMine.defense,
						faction_id: actualMine.faction_id,
						texture: 0,
						is_attackable: actualMine.is_attackable,
					};
				} else {
					// Если шахта не найдена по ID, пробуем найти по координатам
					const mineByCoords = mines.find(m => m.x === currentTile.x && m.y === currentTile.y);
					if (mineByCoords) {
						actualTile = {
							id: `mine-${mineByCoords.id}`,
							x: mineByCoords.x,
							y: mineByCoords.y,
							zone: mineByCoords.zone,
							level: 1,
							hp: mineByCoords.hp, // ВСЕГДА берем из актуальных данных карты
							defense: mineByCoords.defense,
							faction_id: mineByCoords.faction_id,
							texture: 0,
							is_attackable: mineByCoords.is_attackable,
						};
					}
				}
			} else {
				// Это обычный тайл - ВСЕГДА ищем актуальный тайл по ID или координатам
				const actualTileFromMap = tiles.find(t => t.id === currentTile.id);
				if (actualTileFromMap) {
					// ВСЕГДА используем актуальные данные из карты
					actualTile = actualTileFromMap;
				} else {
					// Если тайл не найден по ID, пробуем найти по координатам
					const tileByCoords = tiles.find(t => t.x === currentTile.x && t.y === currentTile.y);
					if (tileByCoords) {
						actualTile = tileByCoords;
					}
				}
			}
			
			// ПРОВЕРКА: Если данные карты не найдены (actualTile.hp === 0 и это не валидное значение),
			// значит данные карты еще не загружены или тайл/шахта не существует
			// В этом случае закрываем модалку, чтобы не показывать неправильные данные
			if (actualTile.hp === 0 && actualTile.id === selected.tile.id && (tiles.length === 0 && mines.length === 0)) {
				console.warn('⚠️ [Captured Modal] Map data not loaded yet, closing modal');
				// Закрываем модалку, если данные карты еще не загружены
				setTimeout(() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}, 0);
				return null;
			}
			
			const battleEvent = getBattleEventForTile(actualTile.id);
			// maxHp ВСЕГДА берется из данных карты (tile.hp или mine.hp) - приходит из /api/game/map
			// НЕ используем event.goal или combatStatus - это максимальное HP из карты
			const maxHp = actualTile.hp;
			
			// ДОПОЛНИТЕЛЬНАЯ ПРОВЕРКА: Если maxHp === 0, но это не валидное значение (данные не найдены),
			// логируем предупреждение для отладки
			if (maxHp === 0 && actualTile.id === selected.tile.id && selected.tile.hp > 0) {
				console.warn('⚠️ [Captured Modal] Tile/mine not found in map data, but using actualTile.hp:', {
					selectedTileHp: selected.tile.hp,
					actualTileHp: actualTile.hp,
					tilesLength: tiles.length,
					minesLength: mines.length,
					tileId: actualTile.id
				});
			}
			
			// currentHp ВСЕГДА берется из эндпоинта боевки (combatStatus.current_hp) - приходит из /api/combat/tile/...
			// Сначала пробуем взять из combatStatus (самый надежный источник)
			let currentHp: number | undefined = undefined;
			if (combatStatus && combatStatus.current_hp !== undefined) {
				currentHp = combatStatus.current_hp;
			} else {
				// Fallback: пробуем взять из tileDamage (может быть устаревшим)
				currentHp = tileDamage[actualTile.id];
			}
			
			// Вычисляем нанесенный урон: либо из combatStatus.damages, либо из события, либо как maxHp - currentHp
			let totalDamage = 0;
			if (combatStatus && combatStatus.damages && combatStatus.damages.length > 0) {
				// Приоритет: данные из эндпоинта боевки
				totalDamage = combatStatus.damages.reduce((sum, d) => sum + d.total_damage, 0);
			} else if (battleEvent?.progress !== undefined) {
				// Fallback: из события
				totalDamage = battleEvent.progress;
			} else if (currentHp !== undefined) {
				// Fallback: вычисляем как разницу
				totalDamage = maxHp - currentHp;
			}
			
			console.log('🔍 [Captured Modal] HP data:', { 
				tileId: actualTile.id, 
				maxHp, 
				currentHp, 
				totalDamage,
				combatStatusCurrentHp: combatStatus?.current_hp,
				combatStatusDamages: combatStatus?.damages,
				tileDamageValue: tileDamage[actualTile.id],
				battleEventProgress: battleEvent?.progress,
				selectedTileHp: selected.tile?.hp,
				actualTileHp: actualTile.hp,
				synced: actualTile.id !== selected.tile.id || actualTile.hp !== selected.tile.hp,
				tilesLength: tiles.length,
				minesLength: mines.length
			});
			// Вычисляем time_remaining из combatStatus, если есть
			let battleTimeRemaining = battleEvent?.time_remaining;
			if (!battleTimeRemaining && combatStatus && combatStatus.is_active) {
				const serverTime = Math.floor(Date.now() / 1000);
				battleTimeRemaining = Math.max(0, combatStatus.end_time - serverTime);
			}
			return (
				<TileModal_Captured 
					tile={actualTile} 
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
						setNotification(null);
					}} 
					role={role}
					notification={notification}
					onCloseNotification={() => setNotification(null)}
					totalDamage={totalDamage}
					currentHp={currentHp}
					userAttack={userProfile?.attack ?? 0}
					mineData={mineData}
					onCapture={handleCapture}
					battleTimeRemaining={battleTimeRemaining}
				/>
			);
		})()}
			
			
			
	{selected.tile && modalType === 'gold_contribution' && (() => {
		// Находим событие TILE_UPGRADE или MINE_UPGRADE для этого тайла/шахты
		// Для шахт событие приходит с tile_id = mine.id, для тайлов с tile_id = tile.id
		const eventId = selected.mineId || selected.tile!.id;
		const upgradeEvent = events.find(e => e.tile_id === eventId && (e.type === 'TILE_UPGRADE' || e.type === 'MINE_UPGRADE'));
		
		// console.log('🎯 [GoldContribution] Modal opened:');
		// console.log(`  - Selected tile ID: ${selected.tile!.id}`);
		// console.log(`  - Selected mine ID: ${selected.mineId || 'none'}`);
		// console.log(`  - Event ID for search: ${eventId}`);
		// console.log(`  - Found event:`, upgradeEvent);
		// console.log(`  - All events:`, events);
		// console.log(`  - GOAL will be: ${upgradeEvent?.progress || 0}/${upgradeEvent?.goal || 1000}`);
		
		if (!upgradeEvent) {
			console.error('⚠️ [GoldContribution] No upgrade event found! This should not happen.');
		}
		
		return (
			<TileModal_GoldContribution 
				balance={userProfile?.gold_balance || 0}
				currentGoal={upgradeEvent?.progress || 0}
				maxGoal={upgradeEvent?.goal || 1000}
				tileId={selected.mineId ? undefined : selected.tile.id}
				mineId={selected.mineId}
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}}
			/>
		);
	})()}
			
		{selected.tile && modalType === 'defence_tile' && (
			<TileModal_Defence 
				tile={selected.tile}
				factions={factions}
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
					setNotification(null);
				}}
				onDefend={handleDefend}
				notification={notification}
				onCloseNotification={() => setNotification(null)}
				yourDefense={Number(userProfile?.defense ?? 0)}
				totalDefense={Number(selected.mineId
					? (totalDefenseByMineIdRef.current[selected.mineId!] ?? mines.find(m => m.id === selected.mineId!)?.defense_contributed ?? 0)
					: (totalDefenseByTileIdRef.current[selected.tile!.id] ?? tiles.find(t => t.id === selected.tile!.id)?.defense_contributed ?? selected.tile!.defense_contributed ?? 0)
				)}
			/>
		)}
		
		{selected.tile && modalType === 'upgrade' && (
			<TileModal_Upgrade 
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}}
				navigate={(t) => setModalType(t)}
				tileId={selected.tile.id}
			/>
		)}

	{selected.tile && modalType === 'donation' && upgradeStatus && (
		<TileModal_Donation 
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
				setUpgradeStatus(null);
				setNotification(null); // Сбрасываем уведомление при закрытии
			}}
			currentLevel={selected.tile.level}
			upgradeTime={`${Math.floor(upgradeStatus.duration / 3600)}h`}
			incomeBoost={10}
			autoRegen={100}
			progress={(upgradeStatus.gold_collected / upgradeStatus.gold_cost) * 100}
			currentGoal={upgradeStatus.gold_collected}
			maxGoal={upgradeStatus.gold_cost}
			timeLeft={upgradeStatus.time_left}
			isActiveUpgrade={true}
			onOpenGoldContribution={() => {
				// Проверяем, достаточно ли собрано золота
				if (upgradeStatus.gold_collected >= upgradeStatus.gold_cost) {
					// Показываем зеленое уведомление
					setNotification({ text: 'Enough gold has been collected', palette: 'green' });
				} else {
					// Открываем модалку для доната
					setModalType('gold_contribution');
				}
			}}
			contributors={upgradeStatus.contributions}
			notification={notification}
			onCloseNotification={() => setNotification(null)}
			/>
		)}

		{selected.tile && modalType === 'mine_info' && selected.mineId && (
			<TileModal_MineInfo 
				tile={selected.tile}
				mineId={selected.mineId}
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
					setNotification(null);
				}}
				role={role}
				navigate={(t) => setModalType(t)}
				notification={notification}
				onCloseNotification={() => setNotification(null)}
				onSetNotification={setNotification}
			/>
		)}

		{selected.tile && modalType === 'set_capital' && (
			<SetCapitalModal
				tile={selected.tile}
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
					setNotification(null);
				}}
				role={role}
				onConfirm={() => {
					// console.log('✅ Capital set for tile:', selected.tile?.id);
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}}
				notification={notification}
				onCloseNotification={() => setNotification(null)}
				onSetNotification={setNotification}
			/>
		)}

		{selected.tile && modalType === 'foreign_tile_info' && (
			<TileModal_ForeignTileInfo 
				tile={selected.tile}
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
				role={role}
				navigate={(t: ModalType) => setModalType(t)}
				teamName={
					factions.find(f => f.id === selected.tile!.faction_id)?.name
					|| t('map/tile_info/unknown')
				}
				ownerName={
					factions.find(f => f.id === selected.tile!.faction_id)?.owner_name
					|| t('map/tile_info/unknown')
				}
			/>
		)}

			{selected.tile && modalType === 'declare_war' && (
				<DeclareWar 
					tile={selected.tile}
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}}
					role={role}
					navigate={(t: ModalType) => setModalType(t)}
					onSetDiplomacy={() => {}}
				/>
			)}

			{selected.tile && modalType === 'sign_pact' && (
				<SignPact 
					tile={selected.tile}
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}}
					role={role}
					navigate={(t: ModalType) => setModalType(t)}
					onSetDiplomacy={() => {}}
				/>
			)}


	{modalType === 'faction' && (
		<Faction 
			tile={selected.tile ?? undefined}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
				setNotification(null);
			}}
			role={role}
			navigate={(t: ModalType) => setModalType(t)}
			// tasksCount={tasksCount}
			notification={notification}
			onCloseNotification={() => setNotification(null)}
			onSetNotification={setNotification}
			targetFactionId={selected.capitalFactionId !== clientFactionId ? selected.capitalFactionId : undefined}
		/>
	)}

	{selected.tile && (modalType === 'delete_task' || modalType === 'update_task') && (
		<Faction 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
				setNotification(null);
			}}
			role={role}
			navigate={(t: ModalType) => setModalType(t)}
			// tasksCount={tasksCount}
			notification={notification}
			onCloseNotification={() => setNotification(null)}
			onSetNotification={setNotification}
		/>
	)}

	{modalType === 'faction_members_list' && (
		<FactionMembersList 
			tile={selected.tile || undefined}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
		}}
		role={role}
		navigate={(t: ModalType) => setModalType(t)}
		onSelectMember={(userId) => { localStorage.setItem('selected_member_id', userId); }}
	/>
	)}
	{selected.tile && modalType === 'remove_player' && (
        <RemovePlayer 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			role={role}
            navigate={(t) => setModalType(t)}
            userId={localStorage.getItem('selected_member_id') || undefined}
		/>
	)}
	{selected.tile && modalType === 'promote_player' && (
        <PromotePlayer 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			role={role}
            navigate={(t) => setModalType(t)}
            userId={localStorage.getItem('selected_member_id') || undefined}
		/>
	)}
	{selected.tile && modalType === 'create_task' && (
		<CreateTask 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
		/>
	)}
	{/* {selected.tile && modalType === 'delete_task' && (
		<DeleteTask 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
			setTasksCount={setTasksCount}
		/>
	)} */}
	{selected.tile && modalType === 'update_task' && (
		<UpdateTask 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
			initialTitle="attack faction"
			initialCondition="capture 3 factions"
			initialReward="20"
		/>
	)}

	{/* MainMenuFooter теперь рендерится глобально через GlobalMainMenuFooter */}

	{/* FactionList Modal */}
	{selected.tile && modalType === 'faction_list' && (
		<FactionList 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
				
				// Перечитываем fraction_id из localStorage (может быть обновлен при leave/join)
				const storedFactionId = localStorage.getItem('fraction_id');
				if (storedFactionId !== clientFactionId) {
					setClientFactionId(storedFactionId);
					// console.log(`🔄 Updated clientFactionId from localStorage: ${storedFactionId}`);
				}
				
				// НЕ трогаем showMainMenu - меню управляется только через MAP
		}}
		role={role}
		navigate={(t: ModalType) => setModalType(t)}
		activeMenuItem={activeMenuItem}
		onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				// console.log(`Navigating to: ${item}`);
			}}
		userProfile={userProfile}
		/>
	)}
	
	{/* TasksScreen (EVENT screen - открывается через кнопку ЗАДАНИЯ в профиле) */}
	{currentScreen === 'EVENT' && (
		<TasksScreen 
			onBackClick={() => {
				// При закрытии через кнопку закрытия - возвращаемся на карту
				setCurrentScreen('MAP');
				setActiveMenuItem('MAP');
			}}
			activeMenuItem={activeMenuItem}
			userProfile={userProfile}
			onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				// console.log(`Navigating to: ${item}`);
				
				// Закрываем предыдущую модалку если переходим на другую кнопку
				if (modalType === 'faction_list' && item !== 'FACTION') {
					setSelected({ tile: null });
					setModalType('basic');
				}
				
				// Переход на MAP через TasksScreen
				if (item === 'MAP') {
					setCurrentScreen('MAP');
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}
				
				// Открываем FactionList при клике на FACTION
				if (item === 'FACTION') {
					// Если уже открыт, просто оставляем как есть
					if (modalType === 'faction_list') {
						return;
					}
					// Создаем псевдо-тайл если не выбран тайл
					if (!selected.tile) {
						setSelected({ tile: makePseudoTile() });
					}
					setModalType('faction_list');
				}
				
				// Закрываем предыдущую модалку если переходим на CHEST или другие экраны
				if (item === 'CHEST' && modalType === 'faction_list') {
					setSelected({ tile: null });
					setModalType('basic');
				}
			}}
		/>
	)}
	
	{/* FactionList экран (FACTION) */}
	{currentScreen === 'FACTION' && (
		<FactionList 
			tile={selected.tile || makePseudoTile()}
			onClose={() => {
				// При закрытии через крестик - возвращаемся на карту
				setCurrentScreen('MAP');
				setActiveMenuItem('MAP');
			}}
			role={role}
			navigate={(t: ModalType) => setModalType(t)}
			activeMenuItem={activeMenuItem}
			onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				// console.log(`Navigating to: ${item}`);
				
				// Переход на MAP через экран фракций
				if (item === 'MAP') {
					setCurrentScreen('MAP');
				}
			}}
			userProfile={userProfile}
		/>
	)}
	
	{/* CoalitionsList экран (COALITIONS_LIST) */}
	{currentScreen === 'COALITIONS_LIST' && (
		<CoalitionsList 
			userProfile={userProfile}
		/>
	)}
	
	{/* ChestModal экран (CHEST) */}
	{currentScreen === 'CHEST' && (
		<ChestModal 
			onClose={() => {
				// При закрытии через крестик - возвращаемся на карту
				setCurrentScreen('MAP');
				setActiveMenuItem('MAP');
			}}
			activeMenuItem={activeMenuItem}
			onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				// console.log(`Navigating to: ${item}`);
				
				// Переход на MAP через экран сундуков
				if (item === 'MAP') {
					setCurrentScreen('MAP');
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
				}
				
				// Открываем FactionList при клике на FACTION
				if (item === 'FACTION') {
					// Создаем псевдо-тайл если не выбран тайл
					if (!selected.tile) {
						setSelected({ tile: makePseudoTile() });
					}
					setModalType('faction_list');
				}
			}}
			onShowChestOpening={(purchaseResult) => {
				// console.log('🎁 Opening chest with result:', purchaseResult);
				setChestPurchaseResult(purchaseResult);
				setShowChestOpeningModal(true);
				// Скрываем нижний бар на время анимации открытия сундука
				setIsBottomBarHidden(true);
			}}
			userProfile={userProfile}
		/>
	)}
	
	{/* ShopModal экран (SHOP) - временно заменен на Coming Soon */}
	{currentScreen === 'SHOP' && (
		<CommingSoonScreen />
	)}
	
	{/* ChestOpening Modal */}
	{showChestOpeningModal && chestPurchaseResult && (
		<ChestOpening
			onClose={() => {
				setShowChestOpeningModal(false);
				setChestPurchaseResult(null);
				setIsBottomBarHidden(false);
			}}
			purchaseResult={chestPurchaseResult}
		/>
	)}
	
	{/* BoostsModal */}
	{modalType === 'boosts' && (
		<BoostsModal 
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			activeMenuItem={activeMenuItem}
			onNavigate={(item: NavItemKey) => {
				// console.log(`Navigating from Boosts to: ${item}`);
				// Close Boosts modal view
				setModalType('basic');

				if (item === 'MAP') {
					setCurrentScreen('MAP');
					setSelected({ tile: null, mineId: undefined });
					setActiveMenuItem('MAP');
					return;
				}

				if (item === 'CHEST') {
					setActiveMenuItem('CHEST');
					setCurrentScreen('CHEST');
					return;
				}

			if (item === 'FACTION') {
				// Ensure we have a tile context, unconditionally set pseudo tile
				setSelected({ tile: makePseudoTile() });
				setModalType('faction_list');
				setActiveMenuItem('FACTION');
				setCurrentScreen('FACTION');
				return;
			}

			if (item === 'SHOP') {
				setActiveMenuItem('SHOP');
				setCurrentScreen('SHOP');
				return;
			}


			// if (item === 'COALITIONS') {
			// 	setActiveMenuItem('COALITIONS');
			// 	setCurrentScreen('COALITIONS_LIST');
			// 	return;
			// }

			if (item === 'REFERRAL') {
				setActiveMenuItem('REFERRAL');
				setCurrentScreen('REFERRAL');
				return;
			}

			// Default: set active item, try to open main menu overlay if applicable
			setActiveMenuItem(item);
			setCurrentScreen(item);
			}}
		/>
	)}

	{/* TalentScreen (экран TALENT) */}
	{currentScreen === 'TALENT' && (
		<TalentModal
			onClose={() => {
				setCurrentScreen('MAP');
			}}
		/>
	)}

	{/* SeasonalPrizeScreen (экран SEASONAL_PRIZE) */}
	{currentScreen === 'SEASONAL_PRIZE' && (
		<SeasonalPrizeScreen />
	)}

	{/* Economy screen */}
	{currentScreen === 'ECONOMY' && (
		<EconomyModal 
			userProfile={userProfile ?? undefined}
		/>
	)}

	{/* Referral screen */}
	{currentScreen === 'REFERRAL' && (
		<ReferalModal 
			userProfile={userProfile ?? undefined}
		/>
	)}

	{/* Settings screen */}
	{currentScreen === 'SETTINGS' && (
		<SettingsModal 
			activeMenuItem={activeMenuItem}
			onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				if (item === 'MAP') {
					setCurrentScreen('MAP');
				} else if (item === 'SHOP') {
					setCurrentScreen('SHOP');
				} else if (item === 'REFERRAL') {
					setCurrentScreen('REFERRAL');
				// } else if (item === 'COALITIONS') {
				// 	setCurrentScreen('COALITIONS_LIST');
				} else {
					setCurrentScreen(item);
				}
			}}
		/>
	)}

	{/* Events screen (EVENTS) */}
	{currentScreen === 'EVENTS' && (
		<EventsModal />
	)}

	{/* Help screen */}
	{currentScreen === 'HELP' && (
		<HelpModal />
	)}

	{/* Coalitions Screen */}
	{modalType === 'coalitions' && (
		<CoalitionsScreen 
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			userProfile={userProfile}
			activeMenuItem={activeMenuItem}
			onNavigate={(item: NavItemKey) => {
				// console.log(`Navigating from Coalitions to: ${item}`);
				// Close Coalitions view first
				setModalType('basic');

				if (item === 'MAP') {
					// Stay on map, ensure main menu overlay is hidden
					setShowMainMenu(false);
					setSelected({ tile: null, mineId: undefined });
					setActiveMenuItem('MAP');
					return;
				}

				if (item === 'CHEST') {
					setActiveMenuItem('CHEST');
					setShowMainMenu(true);
					return;
				}

			if (item === 'FACTION') {
				// Ensure we have a tile context, unconditionally set pseudo tile
				setSelected({ tile: makePseudoTile() });
				setModalType('faction_list');
				setActiveMenuItem('FACTION');
				setShowMainMenu(true);
				return;
			}

			if (item === 'SHOP') {
				setActiveMenuItem('SHOP');
				setCurrentScreen('SHOP');
				return;
			}

			// if (item === 'COALITIONS') {
			// 	setActiveMenuItem('COALITIONS');
			// 	setCurrentScreen('COALITIONS_LIST');
			// 	return;
			// }

			if (item === 'REFERRAL') {
				setActiveMenuItem('REFERRAL');
				setCurrentScreen('REFERRAL');
				return;
			}

			// Default: открываем соответствующий экран
			setActiveMenuItem(item);
			setCurrentScreen(item);
			}}
		/>
	)}

	{/* Chat Screen - открывается через showChat (старый способ) или через currentScreen === 'CHAT' */}
	{(showChat || currentScreen === 'CHAT') && (
		<FactionChatScreen 
			onNavigate={(item) => {
				// console.log('Chat navigation to:', item);
				
				// Закрываем чат
				setShowChat(false);
				
				// При навигации из чата переключаем экран
				if (item === 'MAP') {
					setActiveMenuItem('MAP');
					setCurrentScreen('MAP');
					return;
				}
				
			// if (item === 'CHEST' || item === 'SHOP' || item === 'REFERRAL' || item === 'FACTION') {
			if (item === 'CHEST' || item === 'SHOP' || item === 'REFERRAL' || item === 'FACTION') {
				setActiveMenuItem(item);
				// Открываем соответствующий экран
				// if (item === 'COALITIONS') {
				// 	// Кнопка REFERRAL открывает экран рефералов
				// 	setCurrentScreen('COALITIONS_LIST');

				if (item === 'REFERRAL') {
					// Кнопка REFERRAL открывает экран рефералов
					setCurrentScreen('REFERRAL');
				} else {
					setCurrentScreen(item);
				}
			}
			}}
		/>
	)}

	{/* EconomyModal */}
	{showEconomyModal && (
		<EconomyModal 
			onClose={() => setShowEconomyModal(false)}
			userProfile={userProfile ?? undefined}
			activeMenuItem="SHOP"
			onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				setShowEconomyModal(false);
				
				if (item === 'MAP') {
					setCurrentScreen('MAP');
				} else if (item === 'SHOP') {
					setCurrentScreen('SHOP');
				// } else if (item === 'COALITIONS') {
				// 	setCurrentScreen('COALITIONS_LIST');
				} else if (item === 'REFERRAL') {
					setCurrentScreen('REFERRAL');
				} else {
					setCurrentScreen(item);
				}
			}}
		/>
	)}

	{/* SeasonalPrizeModal – больше не используется напрямую, экран SeasonalPrizeScreen рендерится через currentScreen */}
	{/* Season7Modal */}
	{showSeason7Modal && (
		<Season7Modal onClose={() => setShowSeason7Modal(false)} />
	)}

	{/* AlreadyInBattleModal */}
	{showAlreadyInBattleModal && (
		<AlreadyInBattleModal onClose={() => setShowAlreadyInBattleModal(false)} />
	)}

	{/* Battle result modals (triggered when immunity is activated) */}
	{battleResultModal?.kind === 'capture_victory' && (
		<CaptureVictoryModal
			onClose={() => setBattleResultModal(null)}
			tileData={battleResultModal.tileData}
			mineData={battleResultModal.mineData}
			battleSummary={battleResultModal.battleSummary}
			immunity_expires_at={battleResultModal.immunity_expires_at}
		/>
	)}
	{battleResultModal?.kind === 'capture_defeat' && (
		<CaptureDefeatModal
			onClose={() => setBattleResultModal(null)}
			tileData={battleResultModal.tileData}
			mineData={battleResultModal.mineData}
			battleSummary={battleResultModal.battleSummary}
			immunity_expires_at={battleResultModal.immunity_expires_at}
		/>
	)}
	{battleResultModal?.kind === 'defend_victory' && (
		<DefendVictoryModal
			onClose={() => setBattleResultModal(null)}
			tileData={battleResultModal.tileData}
			mineData={battleResultModal.mineData}
			battleSummary={battleResultModal.battleSummary}
			immunity_expires_at={battleResultModal.immunity_expires_at}
		/>
	)}
	{battleResultModal?.kind === 'defend_defeat' && (
		<DefendDefeatModal
			onClose={() => setBattleResultModal(null)}
			tileData={battleResultModal.tileData}
			mineData={battleResultModal.mineData}
			battleSummary={battleResultModal.battleSummary}
			immunity_expires_at={battleResultModal.immunity_expires_at}
		/>
	)}
	{battleResultModal?.kind === 'immunity_captured' && (
		<ImmuneCapturedModal
			onClose={() => setBattleResultModal(null)}
			tileData={battleResultModal.tileData}
			mineData={battleResultModal.mineData}
			battleSummary={battleResultModal.battleSummary}
			immunity_expires_at={battleResultModal.immunity_expires_at}
		/>
	)}
	{battleResultModal?.kind === 'immunity_defended' && (
		<ImmuneDefendedModal
			onClose={() => setBattleResultModal(null)}
			tileData={battleResultModal.tileData}
			mineData={battleResultModal.mineData}
			battleSummary={battleResultModal.battleSummary}
			immunity_expires_at={battleResultModal.immunity_expires_at}
		/>
	)}
	</div>
);
}
