import { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback, Suspense, lazy } from 'react';
import { useNavigation } from '../../contexts/NavigationContext';
import HexGridCanvas from './HexGridCanvasNew'; // TESTING: Using new WebGL renderer
import { fetchAllGameData, fetchAllGameDataWithFogOfWar, fetchFogOfWarMap, fetchMap, fetchMineDetails, fetchTileDetails, getTileMaxHp, getTileUpgradeDurationSeconds, getTileUpgradeGoldCostForLevel, resolveTileUpgradeGoldCost, type ApiTile, type ApiMine, type MineType, type ApiEvent, type FactionListItem, saveMapDataToStorage, type MapResponse, type MineDetailsResponse, type TileDetailsResponse } from '../../api/map';
import { fetchUserProfile, type UserProfile, getTileUpgradeStatus, type TileUpgradeStatus, getMineUpgradeStatus, type MineUpgradeStatus, fetchMyCoalition, type MyCoalitionResponse, type PurchaseLootboxResponse, initiateTileUpgrade, initiateMineUpgrade } from '../../api/game';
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
// Token switcher (mock users) must never be available in production.
// Note: werf builds dev/prod via `vite build` (static build), so `import.meta.env.DEV` is not a reliable toggle there.
// Use an explicit Vite env var instead: set `VITE_ENABLE_TOKEN_SWITCHER=true` only in dev env file.
// const enableTokenSwitcher = String(import.meta.env.VITE_ENABLE_TOKEN_SWITCHER) === 'true';
// Using conditional lazy import lets Vite/Rollup drop this code (and mock tokens) from builds where it's disabled.
// const TokenSwitcher = enableTokenSwitcher ? lazy(() => import('../../components/TokenSwitcher')) : null;
import TokenSwitcher from '../../components/TokenSwitcher';
import TileModal_AbleToCapture from '../cell_info/Capture_modals/AbleToCapture';
import TileModal_Captured from '../cell_info/Capture_modals/Captured';
import TileModal_GoldContribution from '../cell_info/Contribute_modals/GoldContribution';
import TileModal_Defence from '../cell_info/Defence_modals/Defence';
import TileModal_Upgrade from '../cell_info/Upgrade_modals/Upgrade';
import TileModal_Donation from '../cell_info/Upgrade_modals/Donation';
import TileModal_MineInfo from '../cell_info/mine_info/TileModal_MineInfo';
import { SetCapitalModal } from '../cell_info/SetCapital_modals';
import TileModal_ForeignTileInfo from '../cell_info/Diplomacy_modals/ForeignTileInfo';
import CaptureVictoryModal from './widgets/CaptureVictoryModal';
import CaptureDefeatModal from './widgets/CaptureDefeatModal';
import DefendVictoryModal from './widgets/DefendVictoryModal';
import DefendDefeatModal from './widgets/DefendDefeatModal';
import ImmuneCapturedModal from './widgets/ImmuneCapturedModal';
import ImmuneDefendedModal from './widgets/ImmuneDefendedModal';
import { NotifyBanner } from '../../shared/widgets';
import CaptureReportWidget from '../../shared/widgets/CaptureReportWidget';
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
// import ShopModal from '../main_menu/shop/ShopModal';
import ShopModal from '../main_menu/coming_soon/CommingSoonScreen'; // Временно заменено на Coming Soon
import BoostsModal from '../main_menu/boosts/BoostsModal';
import TalentModal from '../main_menu/talent/TalentModal';
import CoalitionsScreen from '../main_menu/coalitions/CoalitionsScreen';
import TasksScreen from '../main_menu/tasks/tasks_screen';
import Season7Modal from '../main_menu/season7/Season7Modal';
import TopBar from './widgets/TopBar';
import GoToCapitalButton, { useMyCapitalHex } from './widgets/GoToCapitalButton';
import orangeCapitalHex from '../../assets/map/illustrations_webp/capitals/south/lvl_1.webp';
import blueCapitalFlag from '../../assets/map/illustrations_webp/capitals/north/lvl_1.webp';
import greenCapitalFlag from '../../assets/map/illustrations_webp/capitals/east/lvl_1.webp';
import yellowCapitalFlag from '../../assets/map/illustrations_webp/capitals/west/lvl_1.webp';
import fogBgImage from '../../assets/map/clouds_fow_1000.webp';
import { type NavItemKey } from '../main_menu/faction/widgets/MainMenuFooter';
import FactionChatScreen from '../main_menu/faction/faction_chat_screen';
import EconomyModal from '../main_menu/economy/EconomyModal';
import ReferalModal from '../main_menu/referal/ReferalModal';
import SettingsModal from '../main_menu/settings/SettingsModal';
import SeasonalPrizeScreen from '../main_menu/events/SeasonalPrizeScreen';
import EventsModal from '../main_menu/events/EventsModal';
import HelpModal from '../main_menu/help/HelpModal';
import { useTranslation } from '../../localization';

export type Role = 'viewer' | 'streamer' | 'officer';

interface SelectedTileState { 
	tile: ApiTile | null; 
	mineId?: string;
	capitalFactionId?: string; // ID фракции для столицы
}

function buildPlaceholderTileUpgradeStatus(tile: ApiTile): TileUpgradeStatus {
	return {
		tile_id: tile.id,
		target_level: (tile.level ?? 1) + 1,
		gold_cost: resolveTileUpgradeGoldCost(tile),
		gold_collected: 0,
		duration: 3600,
		time_left: 0,
		status: 'pending',
		contributions: [],
	};
}

function getNextMineUpgradeMeta(mine: ApiMine): { targetType: MineType; goldCost: number; duration: number; hp: number; outputPerMinute: number } | null {
	if (mine.type === 'DEFAULT') {
		return { targetType: 'IMPROVED', goldCost: Number(mine.gold_to_next_level ?? 5000), duration: 30 * 60, hp: 5000, outputPerMinute: 25 / 60 };
	}
	if (mine.type === 'IMPROVED') {
		return { targetType: 'EPIC', goldCost: Number(mine.gold_to_next_level ?? 10000), duration: 60 * 60, hp: 10000, outputPerMinute: 50 / 60 };
	}
	return null;
}

function buildPlaceholderMineUpgradeStatus(mine: ApiMine): MineUpgradeStatus {
	const nextMeta = getNextMineUpgradeMeta(mine);
	return {
		mine_id: mine.id,
		target_type: nextMeta?.targetType ?? mine.type,
		gold_cost: nextMeta?.goldCost ?? Number(mine.gold_to_next_level ?? 0),
		gold_collected: 0,
		duration: nextMeta?.duration ?? 0,
		time_left: 0,
		status: 'pending',
		contributions: [],
	};
}

let renderCount = 0;
const prevStateRef = { current: {} as any };

// Константа для размера плитки фона тумана войны (мелкость)
// Чем меньше значение, тем мельче будет паттерн
const FOG_BG_TILE_SIZE = 1000; // пикселей

/** Верх карты: TopBar (`122px + safe-area-top`). */
const MAP_SCREEN_CANVAS_TOP = 'calc(122px + var(--safe-area-top))';
/**
 * Низ canvas: до верха непрозрачной панели навигации.
 * В портале: полоса 34px (`GlobalMainMenuFooter`) + панель 60px (`MainMenuFooter`, `bottom: 34`).
 * Safe-area-bottom здесь НЕ добавляем: глобальный футер уже живёт внутри `#root`,
 * который сам учитывает safe area через padding. Иначе на мобильных получается двойной
 * нижний отступ и карта визуально "не липнет" к футеру.
 * 18px `paddingTop` у футера — прозрачная зона над панелью, в отступ снизу для canvas не входит.
 */
const MAP_SCREEN_CANVAS_BOTTOM = '94px';

export default function MapScreen() {
	renderCount++;
	const { t } = useTranslation();
	const {
		currentScreen,
		activeItem: activeMenuItem,
		setActiveItem: setActiveMenuItem,
		setCurrentScreen,
		setFlashNotification,
		consumeMapOpenRequest,
		setShowMainMenu,
		setIsBottomBarHidden,
	} = useNavigation();
	const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
	const [error, setError] = useState<string>('');
	const [tiles, setTiles] = useState<ApiTile[]>([]);
	const [mines, setMines] = useState<ApiMine[]>([]);
	const [events, setEvents] = useState<ApiEvent[]>([]);
	const [factions, setFactions] = useState<FactionListItem[]>([]);
	const [clientFactionId, setClientFactionId] = useState<string | null>(null);
	const [visibleTileIds, setVisibleTileIds] = useState<Set<string>>(new Set()); // FOG OF WAR: visible tile IDs
	const [fogShaderEnabled, setFogShaderEnabled] = useState(true);
	const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
	// When the auth user changes we must reload map-scoped data (Fog of War etc.) and force a redraw.
	const [mapReloadKey, setMapReloadKey] = useState(0);
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
	type ModalType =
		| 'basic'
		| 'contribute'
		| 'defending'
		| 'unable_to_defend'
		| 'capture'
		| 'defended'
		| 'captured'
		| 'gold_contribution'
		| 'defence_tile'
		| 'upgrade'
		| 'donation'
		| 'mine_info'
		| 'faction'
		| 'faction_members_list'
		| 'remove_player'
		| 'promote_player'
		| 'create_task'
		| 'delete_task'
		| 'update_task'
		| 'faction_list'
		| 'foreign_tile_info'
		| 'declare_war'
		| 'sign_pact'
		| 'boosts'
		| 'talent'
		| 'coalitions'
		| 'set_capital'
		| 'capture_victory'
		| 'capture_defeat'
		| 'defend_victory'
		| 'defend_defeat'
		| 'immune_captured'
		| 'immune_defended';
	const [modalType, setModalType] = useState<ModalType>('basic');
	const [notification, setNotification] = useState<{ text: string; palette: 'green' | 'red' } | null>(null);
	const [triggerCapitalUpgradeAnimation, setTriggerCapitalUpgradeAnimation] = useState(false);
	// const [tasksCount, setTasksCount] = useState(1); // Для теста поставил 1
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);
	const fogBackgroundHostRef = useRef<HTMLDivElement | null>(null);
	const fogBackgroundPendingViewportRef = useRef<{ x: number; y: number; scale: number }>({ x: 0, y: 0, scale: 1 });
	const fogCanvasRef = useRef<HTMLCanvasElement | null>(null);
	const fogImageRef = useRef<HTMLImageElement | null>(null);
	/**
	 * Смещение canvas-обёртки карты (mapCanvasWrapRef) относительно fog-canvas.
	 * Вычисляется один раз при mount и при resize — НЕ внутри RAF,
	 * чтобы избежать флуктуаций getBoundingClientRect() для position:fixed
	 * на iOS/Android во время жестов (visual viewport vs layout viewport).
	 */
	const fogCanvasOffsetRef = useRef<{ L: number; T: number }>({ L: 0, T: 0 });

	// Track which "map reload generation" has already reached ready, so switching back to MAP
	// doesn't flash the Loading screen again.
	const mapReloadKeyRef = useRef(mapReloadKey);
	useEffect(() => {
		mapReloadKeyRef.current = mapReloadKey;
	}, [mapReloadKey]);
	const lastReadyMapReloadKeyRef = useRef<number | null>(null);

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
	/** Тайл: открыли donation из Contribute до вызова initiate — первый клик «start funding» запускает апгрейд. */
	const [tileDonationAwaitingInit, setTileDonationAwaitingInit] = useState(false);
	/** Шахта: открыли donation до вызова initiate — первый вклад запускает апгрейд. */
	const [mineDonationAwaitingInit, setMineDonationAwaitingInit] = useState(false);
	const [combatStatus, setCombatStatus] = useState<TileCombatStatus | null>(null);

	const openPendingTileDonation = useCallback((tile: ApiTile) => {
		setUpgradeStatus(buildPlaceholderTileUpgradeStatus(tile));
		setTileDonationAwaitingInit(true);
		setMineDonationAwaitingInit(false);
		setSelected({ tile, mineId: undefined });
		setModalType('donation');
	}, []);

	const openPendingMineDonation = useCallback((tile: ApiTile, mine: ApiMine) => {
		setUpgradeStatus(buildPlaceholderMineUpgradeStatus(mine) as any);
		setTileDonationAwaitingInit(false);
		setMineDonationAwaitingInit(true);
		setSelected({ tile, mineId: mine.id });
		setModalType('donation');
	}, []);
	
	// Immunity state for displaying correct icons (win/lose) on the map
	const pendingBattleResultRef = useRef<Record<string, any>>({});
	const immunityPublicOutcomeByKeyRef = useRef<Record<string, 'captured' | 'defended'>>({});
	const [immunityOutcomeByKey, setImmunityOutcomeByKey] = useState<Record<string, 'win' | 'lose'>>({});
	const [pendingReportKeys, setPendingReportKeys] = useState<Set<string>>(new Set()); // Клетки, для которых виджет еще не завершился
	const [showCaptureReport, setShowCaptureReport] = useState<{
		type: 'win' | 'lose';
		tileId?: string;
		mineId?: string;
		key: string; // key формата "tile:ID" или "mine:ID" для обновления immunityOutcomeByKey
	} | null>(null);
	const [captureReportQueue, setCaptureReportQueue] = useState<Array<{
		type: 'win' | 'lose';
		tileId?: string;
		mineId?: string;
		key: string;
	}>>([]);
	const [mapViewport, setMapViewport] = useState<{ x: number; y: number; scale: number }>({ x: 0, y: 0, scale: 1 });
	const mapCanvasWrapRef = useRef<HTMLDivElement | null>(null);
	const [mapCanvasScreenOffset, setMapCanvasScreenOffset] = useState({ left: 0, top: 0, width: 0, height: 0 });
	const [focusCapitalRequestId, setFocusCapitalRequestId] = useState(0);

	useLayoutEffect(() => {
		const el = mapCanvasWrapRef.current;
		if (!el) return;
		const sync = () => {
			const r = el.getBoundingClientRect();
			setMapCanvasScreenOffset({ left: r.left, top: r.top, width: r.width, height: r.height });
		};
		sync();
		const ro = new ResizeObserver(sync);
		ro.observe(el);
		window.addEventListener('resize', sync);
		return () => {
			ro.disconnect();
			window.removeEventListener('resize', sync);
		};
	}, []);

	const tilesRef = useRef<ApiTile[]>([]);
	const minesRef = useRef<ApiMine[]>([]);
	const eventsRef = useRef<ApiEvent[]>([]);
	const clientFactionIdRef = useRef<string | null>(null);
	const currentUserIdRef = useRef<string | null>(null);
	
	useEffect(() => { tilesRef.current = tiles; }, [tiles]);
	useEffect(() => { minesRef.current = mines; }, [mines]);
	useEffect(() => { eventsRef.current = events; }, [events]);
	useEffect(() => { clientFactionIdRef.current = clientFactionId; }, [clientFactionId]);
	useEffect(() => { currentUserIdRef.current = _currentUserId; }, [_currentUserId]);

	// Обрезка кешей при обновлении tiles/mines — предотвращает бесконечный рост памяти.
	// Оставляем только ключи для существующих тайлов/шахт (immunity — только для is_immune).
	useEffect(() => {
		const validTileIds = new Set(tiles.map(t => t.id));
		const validMineIds = new Set(mines.map(m => m.id));
		const immuneTileKeys = new Set(tiles.filter(t => t.is_immune).map(t => `tile:${t.id}`));
		const immuneMineKeys = new Set(mines.filter(m => m.is_immune).map(m => `mine:${m.id}`));

		let immunityChanged = false;
		setImmunityOutcomeByKey(prev => {
			const next = { ...prev };
			for (const key of Object.keys(next)) {
				const isValid = key.startsWith('mine:') ? immuneMineKeys.has(key) : immuneTileKeys.has(key);
				if (!isValid) {
					delete next[key];
					immunityChanged = true;
				}
			}
			return immunityChanged ? next : prev;
		});

		// Очистка refs от orphan-ключей
		for (const key of Object.keys(pendingBattleResultRef.current)) {
			const id = key.startsWith('mine:') ? key.slice(6) : key.startsWith('tile:') ? key.slice(5) : '';
			const isValid = key.startsWith('mine:') ? validMineIds.has(id) : validTileIds.has(id);
			if (!isValid) delete pendingBattleResultRef.current[key];
		}
		for (const key of Object.keys(immunityPublicOutcomeByKeyRef.current)) {
			const id = key.startsWith('mine:') ? key.slice(6) : key.startsWith('tile:') ? key.slice(5) : '';
			const isValid = key.startsWith('mine:') ? validMineIds.has(id) : validTileIds.has(id);
			if (!isValid) delete immunityPublicOutcomeByKeyRef.current[key];
		}
	}, [tiles, mines]);

	// Extract current user id from JWT (supports telegram auth token / mock token manager)
	const extractUserIdFromJwt = useCallback((jwt: string | null | undefined): string | null => {
		if (!jwt) return null;
		try {
			const parts = jwt.split('.');
			if (parts.length < 2) return null;
			const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
			return payload && typeof payload.id === 'string' ? payload.id : null;
		} catch {
			return null;
		}
	}, []);

	// ===== FOG OF WAR helpers =====
	// Бек исторически возвращал видимые объекты врагов в разных полях:
	// - faction.tiles / faction.mines
	// - faction.visible_tiles / faction.visible_mines
	// Первичная загрузка (fetchAllGameDataWithFogOfWar в api/map.ts) учитывает оба варианта,
	// но в MapScreen ниже были места, где читали только tiles/mines → враги "пропадали" после повторного /factions/my/detailed.
	const getFogFactionTiles = (faction: any): ApiTile[] => {
		const tiles = (faction as any)?.tiles;
		if (Array.isArray(tiles)) return tiles as ApiTile[];
		const visibleTiles = (faction as any)?.visible_tiles;
		if (Array.isArray(visibleTiles)) return visibleTiles as ApiTile[];
		return [];
	};
	const getFogFactionMines = (faction: any): ApiMine[] => {
		const mines = (faction as any)?.mines;
		if (Array.isArray(mines)) return mines as ApiMine[];
		const visibleMines = (faction as any)?.visible_mines;
		if (Array.isArray(visibleMines)) return visibleMines as ApiMine[];
		return [];
	};

	// Normalize unix timestamps that can (rarely) arrive in milliseconds.
	// We expect seconds across the app; modals timers rely on this.
	const normalizeUnixSeconds = useCallback((value: any): number | null | undefined => {
		if (value === null) return null;
		if (value === undefined) return undefined;
		const n = Number(value);
		if (!Number.isFinite(n)) return undefined;
		// 1e12 ~ 2001-09-09 in ms; everything above is almost certainly ms.
		if (n > 1e12) return Math.floor(n / 1000);
		return Math.floor(n);
	}, []);

	/**
	 * Mine "details" prefetch for immunity flows.
	 *
	 * There is no `/tiles/{id}`-like endpoint for mines, but we still need:
	 * - immunity_expires_at (timer)
	 * - battle summary (damage_total / defense_contributed / bonus_*)
	 *
	 * Backend provides a dedicated endpoint for mines details:
	 * - `/api/game/map/mines/{mine_id}`
	 */
	const refreshMineSnapshotForImmunity = useCallback(async (
		mineId: string,
		opts?: { preferNonZeroSummary?: boolean }
	): Promise<MineDetailsResponse | ApiMine | null> => {
		console.log('🔄 [MINE REFRESH] refreshMineSnapshotForImmunity called:', { mineId, opts, MOCK_MODE });
		try {
			const local = minesRef.current.find(m => m.id === mineId);
			if (MOCK_MODE) {
				console.log('🔄 [MINE REFRESH] MOCK_MODE enabled, returning local data:', local);
				return local ?? null;
			}

			const sleep = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
			const delaysMs = opts?.preferNonZeroSummary ? [0, 250, 750] : [0];

			let fresh: MineDetailsResponse | null = null;
			for (let i = 0; i < delaysMs.length; i++) {
				if (delaysMs[i] > 0) await sleep(delaysMs[i]);
				console.log(`🔄 [MINE REFRESH] Calling fetchMineDetails for mine ${mineId}, attempt ${i + 1}`);
				fresh = await fetchMineDetails(mineId).catch((err) => {
					console.error('🔄 [MINE REFRESH] fetchMineDetails error:', err);
					return null;
				});
				if (!fresh) continue;

				if (!opts?.preferNonZeroSummary) break;

				// Immediately after battle->immunity transition backend might not have persisted battle_summary yet,
				// so mine-details can temporarily return zeros. Retry briefly to avoid opening modals with 0 damage/bonus.
				const immune = (fresh as any).is_immune === true;
				const dmg = Number((fresh as any).damage_total ?? (fresh as any).total_damage ?? 0);
				const def = Number((fresh as any).defense_contributed ?? 0);
				const bd = Number((fresh as any).bonus_damage ?? 0);
				const bh = Number((fresh as any).bonus_heal ?? 0);
				const summaryLooksEmpty = dmg === 0 && def === 0 && bd === 0 && bh === 0;
				if (!(immune && summaryLooksEmpty)) break;
			}

			if (!fresh) return local ?? null;

			// Sync global mines state (do not force-change is_attackable computed in fog-of-war mode).
			setMines(prevMines =>
				prevMines.map(m =>
					m.id === mineId
						? ({
								...m,
								...fresh,
								damage_total:
									(fresh as any).damage_total ??
									(fresh as any).total_damage ??
									(m as any).damage_total ??
									(m as any).total_damage ??
									null,
								defense_contributed: (fresh as any).defense_contributed ?? (m as any).defense_contributed ?? null,
								bonus_damage: (fresh as any).bonus_damage ?? (m as any).bonus_damage ?? null,
								bonus_heal: (fresh as any).bonus_heal ?? (m as any).bonus_heal ?? null,
								current_hp: (fresh as any).current_hp ?? (m as any).current_hp ?? null,
							} as any)
						: m
				)
			);

			// Sync selected pseudo-tile if a modal is open for this mine.
			setSelected(prevSelected => {
				const pseudoTileId = `mine-${mineId}`;
				const matches =
					(prevSelected.mineId && prevSelected.mineId === mineId) ||
					(prevSelected.tile && prevSelected.tile.id === pseudoTileId);
				if (!matches || !prevSelected.tile) return prevSelected;
				const normalizedExpires = normalizeUnixSeconds((fresh as any).immunity_expires_at);
				return {
					...prevSelected,
					mineId,
					tile: {
						...prevSelected.tile,
						id: pseudoTileId,
						x: fresh.x,
						y: fresh.y,
						zone: fresh.zone,
						level: (fresh as any).level ?? (prevSelected.tile as any).level ?? 1,
						hp: fresh.hp,
						defense: fresh.defense,
						faction_id: fresh.faction_id,
						is_attackable: (fresh as any).is_attackable ?? (prevSelected.tile as any).is_attackable,
						is_immune: (fresh as any).is_immune ?? (prevSelected.tile as any).is_immune,
						immunity_expires_at: normalizedExpires ?? (prevSelected.tile as any).immunity_expires_at,
						defending_faction_id: (fresh as any).defending_faction_id ?? (prevSelected.tile as any).defending_faction_id ?? null,
						winning_faction_id: (fresh as any).winning_faction_id ?? (prevSelected.tile as any).winning_faction_id ?? null,
						defeated_faction_id: (fresh as any).defeated_faction_id ?? (prevSelected.tile as any).defeated_faction_id ?? null,
						damage_total:
							(fresh as any).damage_total ??
							(fresh as any).total_damage ??
							(prevSelected.tile as any).damage_total ??
							(prevSelected.tile as any).total_damage ??
							null,
						defense_contributed: (fresh as any).defense_contributed ?? (prevSelected.tile as any).defense_contributed ?? null,
						bonus_damage: (fresh as any).bonus_damage ?? (prevSelected.tile as any).bonus_damage ?? null,
						bonus_heal: (fresh as any).bonus_heal ?? (prevSelected.tile as any).bonus_heal ?? null,
						current_hp: (fresh as any).current_hp ?? (prevSelected.tile as any).current_hp ?? null,
					} as any,
				};
			});

			return fresh;
		} catch (err) {
			// IMPORTANT: if this fails, immunity modals will show 0 damage/bonus (no summary).
			console.error('❌ Failed to fetch mine details for immunity:', { mineId, err });
			return null;
		}
	}, []);
	
	// Queue battle result and update immunity outcome for the client
	const queueBattleResult = useCallback((key: string, payload: any) => {
		pendingBattleResultRef.current[key] = payload;
		// For UI on the map: remember if WE won or lost this battle
		const kind = payload.kind;
		
		// Извлекаем ID клетки или шахты из ключа (формат: "tile:ID" или "mine:ID")
		const [type, id] = key.split(':');
		const isWin = kind === 'capture_victory' || kind === 'defend_victory';
		const isLose = kind === 'capture_defeat' || kind === 'defend_defeat';
		
		if (isWin) {
			// НЕ обновляем immunityOutcomeByKey сразу - это будет сделано после закрытия виджета
			// Добавляем ключ в pendingReportKeys, чтобы иконка не появилась раньше времени
			setPendingReportKeys(prev => new Set(prev).add(key));
			// Добавляем виджет победы в очередь (макс 5 отчетов)
			setCaptureReportQueue(prev => {
				const newQueue = [...prev, {
					type: 'win' as const,
					tileId: type === 'tile' ? id : undefined,
					mineId: type === 'mine' ? id : undefined,
					key: key,
				}];
				
				// Ограничиваем очередь до 5 отчетов
				if (newQueue.length > 5) {
					const removed = newQueue.shift()!;
					console.log(`🎬 [CaptureReport Queue] Queue full (5), removing oldest report: ${removed.key}`);
					// Для удаленного отчета сразу показываем иконку
					setPendingReportKeys(prev => {
						const next = new Set(prev);
						next.delete(removed.key);
						return next;
					});
					setImmunityOutcomeByKey(prev => ({
						...prev,
						[removed.key]: removed.type === 'win' ? 'win' : 'lose'
					}));
				}
				
				console.log(`🎬 [CaptureReport Queue] Adding WIN report to queue (${type}: ${id}), queue size: ${newQueue.length}`);
				return newQueue;
			});
		} else if (isLose) {
			// НЕ обновляем immunityOutcomeByKey сразу - это будет сделано после закрытия виджета
			// Добавляем ключ в pendingReportKeys, чтобы иконка не появилась раньше времени
			setPendingReportKeys(prev => new Set(prev).add(key));
			// Добавляем виджет поражения в очередь (макс 5 отчетов)
			setCaptureReportQueue(prev => {
				const newQueue = [...prev, {
					type: 'lose' as const,
					tileId: type === 'tile' ? id : undefined,
					mineId: type === 'mine' ? id : undefined,
					key: key,
				}];
				
				// Ограничиваем очередь до 5 отчетов
				if (newQueue.length > 5) {
					const removed = newQueue.shift()!;
					console.log(`🎬 [CaptureReport Queue] Queue full (5), removing oldest report: ${removed.key}`);
					// Для удаленного отчета сразу показываем иконку
					setPendingReportKeys(prev => {
						const next = new Set(prev);
						next.delete(removed.key);
						return next;
					});
					setImmunityOutcomeByKey(prev => ({
						...prev,
						[removed.key]: removed.type === 'win' ? 'win' : 'lose'
					}));
				}
				
				console.log(`🎬 [CaptureReport Queue] Adding LOSE report to queue (${type}: ${id}), queue size: ${newQueue.length}`);
				return newQueue;
			});
		}
	}, []);


	// Автоматически показываем следующий отчет из очереди
	useEffect(() => {
		// Если виджет не отображается и в очереди есть элементы
		if (!showCaptureReport && captureReportQueue.length > 0) {
			// Проверяем, можем ли показать виджет (только на MAP экране без модалок)
			const canShowWidget = currentScreen === 'MAP' && modalType === 'basic';
			
			if (canShowWidget) {
				const nextReport = captureReportQueue[0];
				console.log(`🎬 [CaptureReport Queue] Showing next report from queue (${captureReportQueue.length} remaining)`);
				// Показываем первый элемент из очереди
				setShowCaptureReport(nextReport);
				// Удаляем из очереди
				setCaptureReportQueue(prev => prev.slice(1));
			} else {
				console.log(`🎬 [CaptureReport Queue] Waiting for MapScreen to open... (${captureReportQueue.length} reports in queue)`);
				// Не показываем виджет - отчет остается в очереди
				// Когда игрок вернется на карту, useEffect сработает снова
			}
		}
	}, [showCaptureReport, captureReportQueue, currentScreen, modalType]);

	// Auto modal transitions:
	// - Only when a modal is ALREADY open (never auto-open modals just because WS came in background).
	// - captured/defending (battle) -> victory/defeat modal when immunity activates
	// - victory/defeat modal -> contribute/attack modal when immunity expires
	const lastAutoModalTransitionRef = useRef<string>('');
	const getMyOutcomeModalTypeFromPending = useCallback((key: string): ModalType | null => {
		const pending = pendingBattleResultRef.current?.[key];
		const kind = pending?.kind as ModalType | undefined;
		if (kind === 'capture_victory' || kind === 'capture_defeat' || kind === 'defend_victory' || kind === 'defend_defeat') {
			return kind;
		}
		return null;
	}, []);
	const resolveSelectedActual = useCallback((): { actualTile: ApiTile; mineId?: string } | null => {
		if (!selected.tile) return null;

		const currentTile = selected.tile;
		const isMine = !!selected.mineId || currentTile.id.startsWith('mine-');
		if (isMine) {
			const mineId = selected.mineId || currentTile.id.replace('mine-', '');
			const mine = minesRef.current.find(m => m.id === mineId);
			if (!mine) return null;
			// Cooldowns live on a "real" tile in `tiles` state; mines are represented as pseudo-tiles in the UI.
			// To keep the UX consistent (show seconds on the button), carry cooldowns over from:
			// - mine snapshot if backend provides them
			// - otherwise, the underlying tile at the same coordinates (if present)
			const underlyingTile = tilesRef.current.find(t => t.x === mine.x && t.y === mine.y) as any;
			const attackCd = Math.max(
				0,
				Number((mine as any).attack_cooldown_seconds ?? underlyingTile?.attack_cooldown_seconds ?? 0)
			);
			const defenseCd = Math.max(
				0,
				Number((mine as any).defense_cooldown_seconds ?? underlyingTile?.defense_cooldown_seconds ?? 0)
			);
			// Build a pseudo-tile from mine state, including immunity + summary fields (so result modals have data).
			const pseudoTile: ApiTile = {
				id: `mine-${mine.id}`,
				x: mine.x,
				y: mine.y,
				zone: mine.zone,
				level: (mine as any).level ?? 1,
				hp: mine.hp,
				defense: mine.defense,
				faction_id: mine.faction_id,
				texture: 0,
				is_attackable: mine.is_attackable,
				is_immune: (mine as any).is_immune,
				immunity_expires_at: (mine as any).immunity_expires_at,
				attack_cooldown_seconds: attackCd,
				defense_cooldown_seconds: defenseCd,
				current_hp: (mine as any).current_hp ?? undefined,
				defending_faction_id: (mine as any).defending_faction_id ?? undefined,
				winning_faction_id: (mine as any).winning_faction_id ?? undefined,
				defeated_faction_id: (mine as any).defeated_faction_id ?? undefined,
				damage_total: (mine as any).damage_total ?? undefined,
				defense_contributed: (mine as any).defense_contributed ?? undefined,
				bonus_damage: (mine as any).bonus_damage ?? undefined,
				bonus_heal: (mine as any).bonus_heal ?? undefined,
			} as any;
			return { actualTile: pseudoTile, mineId: mine.id };
		}

		const actualTile = tilesRef.current.find(t => t.id === currentTile.id) ?? currentTile;
		return { actualTile, mineId: undefined };
	}, [selected]);

	const getImmunityResultModalType = useCallback((tile: ApiTile, myFactionId: string | null): ModalType | null => {
		if (!myFactionId) return null;

		const defendingFactionId = ((tile as any).defending_faction_id ?? null) as string | null;
		const winningFactionId = (((tile as any).winning_faction_id ?? null) ?? (tile.faction_id ?? null)) as string | null;
		const defeatedFactionId = ((tile as any).defeated_faction_id ?? null) as string | null;

		// If defeated_faction_id == null — this is neutral capture (no losing defender).
		const isNeutralCapture = defeatedFactionId == null;
		const isDefender = !isNeutralCapture && !!defendingFactionId && defendingFactionId === myFactionId;
		const isWinner = winningFactionId === myFactionId;
		const isLoser = defeatedFactionId === myFactionId;

		// If we are neither winner nor loser — do not show any modal (third-party outcome).
		if (!isWinner && !isLoser) return null;

		return isWinner
			? (isDefender ? 'defend_victory' : 'capture_victory')
			: (isDefender ? 'defend_defeat' : 'capture_defeat');
	}, []);

	const getPublicImmunityModalType = useCallback((key: string, tile: ApiTile): ModalType => {
		// Prefer the explicit public outcome captured during *_IMMUNITY_ACTIVATED
		const pub = immunityPublicOutcomeByKeyRef.current[key];
		if (pub === 'defended') return 'immune_defended';
		if (pub === 'captured') return 'immune_captured';

		// Fallbacks:
		// Prefer owner-vs-defender comparison (more reliable than defeated_faction_id presence).
		const defendingFactionId = ((tile as any).defending_faction_id ?? null) as string | null;
		const ownerFactionId =
			((((tile as any).owner_faction_id ?? null) as string | null) ??
				(((tile as any).winning_faction_id ?? null) as string | null) ??
				((tile.faction_id ?? null) as string | null));
		if (defendingFactionId && ownerFactionId && ownerFactionId === defendingFactionId) return 'immune_defended';

		const winningFactionId = ((tile as any).winning_faction_id ?? null) as string | null;
		const defeatedFactionId = ((tile as any).defeated_faction_id ?? null) as string | null;
		if (winningFactionId == null && defendingFactionId) return 'immune_defended';
		if (defeatedFactionId == null) return 'immune_captured';
		return 'immune_captured';
	}, []);

	// Any open modal for our tile/mine -> switch to DEFENDING when an enemy attack (BATTLE) starts.
	// IMPORTANT: still never auto-open modals from background; only switch if a modal is already open for this selected tile.
	useEffect(() => {
		// If no selection, nothing to switch.
		if (!selected.tile) return;

		// Do not override battle/immunity flows.
		const isBattleOrImmunityModal =
			modalType === 'defending' ||
			modalType === 'unable_to_defend' ||
			modalType === 'captured' ||
			modalType === 'capture' ||
			modalType === 'defended' ||
			modalType === 'capture_victory' ||
			modalType === 'capture_defeat' ||
			modalType === 'defend_victory' ||
			modalType === 'defend_defeat';
		if (isBattleOrImmunityModal) return;

		const resolved = resolveSelectedActual();
		if (!resolved) return;
		const { actualTile, mineId } = resolved;

		const myFactionId = clientFactionIdRef.current;
		if (!myFactionId) return;

		// Only for OUR tile/mine.
		const ownerFactionId = (actualTile.faction_id ?? null) as string | null;
		if (ownerFactionId !== myFactionId) return;

		const eventTileId = mineId ? `mine-${mineId}` : actualTile.id;
		const battleEvent = events.find(e => e.type === 'BATTLE' && e.tile_id === eventTileId);
		if (!battleEvent) return;

		// Only if someone else is attacking us.
		const defenderId = (battleEvent as any).defending_faction_id ?? ownerFactionId ?? null;
		const initiatorId = (battleEvent as any).initiator_faction_id ?? null;
		if (defenderId !== myFactionId) return;
		if (initiatorId === myFactionId) return;

		const transitionKey = `any->defending:${modalType}:${eventTileId}:${battleEvent.end_time}:${initiatorId}`;
		if (lastAutoModalTransitionRef.current === transitionKey) return;
		lastAutoModalTransitionRef.current = transitionKey;

		setSelected({ tile: actualTile, mineId });
		setModalType('defending');
	}, [events, modalType, resolveSelectedActual, selected.tile]);

	// Battle -> Immunity modal (triggered by WS setting is_immune=true while battle modal is open)
	useEffect(() => {
		// "Battle-related" modals that should auto-transition into immunity when WS activates immunity
		// (including third-party capture modal while a battle is running).
		console.log('⚔️ [BATTLE->IMMUNITY] Effect triggered:', { modalType });
		
		if (modalType !== 'captured' && modalType !== 'defending' && modalType !== 'capture') {
			console.log('⚔️ [BATTLE->IMMUNITY] Skipping: wrong modalType');
			return;
		}

		const resolved = resolveSelectedActual();
		console.log('⚔️ [BATTLE->IMMUNITY] Resolved:', resolved);
		if (!resolved) return;
		const { actualTile, mineId } = resolved;

		const isImmune = (actualTile as any).is_immune === true;
		const expiresAt = (actualTile as any).immunity_expires_at as number | null | undefined;
		
		console.log('⚔️ [BATTLE->IMMUNITY] Checking immunity:', {
			mineId,
			isImmune,
			expiresAt,
			tileId: actualTile.id,
		});
		
		if (!isImmune) {
			console.log('⚔️ [BATTLE->IMMUNITY] Skipping: not immune');
			return;
		}
		// Tiles require expiresAt (we have /tiles/{id} details to fetch and it should be present).
		// Mines can temporarily have missing expiresAt right after WS; still proceed and refetch mine-details.
		if (!mineId && !expiresAt) {
			console.log('⚔️ [BATTLE->IMMUNITY] Skipping: tile without expiresAt');
			return;
		}

		const transitionKey = `battle->immunity:${modalType}:${mineId ? `mine:${mineId}` : `tile:${actualTile.id}`}:${expiresAt ?? 'unknown'}`;
		console.log('⚔️ [BATTLE->IMMUNITY] Transition key:', transitionKey, 'Last:', lastAutoModalTransitionRef.current);
		if (lastAutoModalTransitionRef.current === transitionKey) {
			console.log('⚔️ [BATTLE->IMMUNITY] Skipping: already processed');
			return;
		}

		const mineKey = mineId ? `mine:${mineId}` : null;
		const tileKey = `tile:${actualTile.id}`;
		const key = mineKey ?? tileKey;

		// IMPORTANT: for "our" outcome prefer the pending kind (computed at *_CAPTURED time),
		// otherwise we can misclassify defender defeat as capture_defeat if defending_faction_id is missing.
		const myOutcomeModalType =
			getMyOutcomeModalTypeFromPending(key) ?? getImmunityResultModalType(actualTile, clientFactionIdRef.current);
		const nextModalType = myOutcomeModalType ?? getPublicImmunityModalType(key, actualTile);

		// Mark as handled to avoid duplicate requests / flicker.
		lastAutoModalTransitionRef.current = transitionKey;

		(async () => {
			// For TILEs: ALWAYS fetch details BEFORE opening immunity/result modals,
			// so the UI never flashes zeros for damage/bonuses on auto-transition.
			// For MINES: there is no details endpoint in api/map.ts; pull latest mine snapshot from map datasource.
			let tileForModal: ApiTile = actualTile;
			if (!mineId) {
				try {
					const details = await fetchTileDetails(actualTile.id);
					// Merge details over current tile (details includes summary fields and immunity fields).
					tileForModal = { ...actualTile, ...details };
					// Also sync global tiles state so subsequent opens/clicks reuse fresh summary.
					setTiles(prev =>
						prev.map(t =>
							t.id === actualTile.id
								? {
										...t,
										...details,
										// keep any extra fields server might include even if TS type doesn't list them
										bonus_damage: (details as any).bonus_damage ?? (t as any).bonus_damage ?? null,
										bonus_heal: (details as any).bonus_heal ?? (t as any).bonus_heal ?? null,
										defeated_faction_id: (details as any).defeated_faction_id ?? (t as any).defeated_faction_id ?? null,
									}
								: t
						)
					);
				} catch (err) {
					console.error('❌ Failed to fetch tile details for immunity modal auto-transition:', err);
				}
			} else {
				// Mine: ALWAYS refresh snapshot (this is the required network request to /game/map/mines/{id}).
				// We do it even if expiresAt is missing right now — the details endpoint provides the real timer.
				const freshMine = await refreshMineSnapshotForImmunity(mineId, { preferNonZeroSummary: true });
				console.log('⛏️ [IMMUNITY PREFETCH] mine details before open:', {
					mineId,
					ok: !!freshMine,
					immunity_expires_at: (freshMine as any)?.immunity_expires_at,
					damage_total: (freshMine as any)?.damage_total,
					bonus_damage: (freshMine as any)?.bonus_damage,
				});
				if (freshMine) {
					const normalizedExpires = normalizeUnixSeconds((freshMine as any).immunity_expires_at);
					const underlyingTile = tilesRef.current.find(t => t.x === freshMine.x && t.y === freshMine.y) as any;
					const attackCd = Math.max(
						0,
						Number((freshMine as any).attack_cooldown_seconds ?? underlyingTile?.attack_cooldown_seconds ?? 0)
					);
					const defenseCd = Math.max(
						0,
						Number((freshMine as any).defense_cooldown_seconds ?? underlyingTile?.defense_cooldown_seconds ?? 0)
					);
					tileForModal = {
						id: `mine-${freshMine.id}`,
						x: freshMine.x,
						y: freshMine.y,
						zone: freshMine.zone,
						level: (freshMine as any).level ?? 1,
						hp: freshMine.hp,
						defense: freshMine.defense,
						faction_id: freshMine.faction_id,
						texture: 0,
						is_attackable: (freshMine as any).is_attackable,
						is_immune: (freshMine as any).is_immune,
						immunity_expires_at: normalizedExpires,
						attack_cooldown_seconds: attackCd,
						defense_cooldown_seconds: defenseCd,
						current_hp: (freshMine as any).current_hp ?? undefined,
						defending_faction_id: (freshMine as any).defending_faction_id ?? undefined,
						winning_faction_id: (freshMine as any).winning_faction_id ?? undefined,
						defeated_faction_id: (freshMine as any).defeated_faction_id ?? undefined,
						damage_total:
							(freshMine as any).damage_total ??
							(freshMine as any).total_damage ??
							undefined,
						defense_contributed: (freshMine as any).defense_contributed ?? undefined,
						bonus_damage: (freshMine as any).bonus_damage ?? undefined,
						bonus_heal: (freshMine as any).bonus_heal ?? undefined,
					} as any;
				}
			}

		setSelected({ tile: tileForModal, mineId });
		setModalType(nextModalType);
	})();
}, [
	modalType,
	tiles, // IMPORTANT: trigger effect when tiles update (e.g., from WS TILE_IMMUNITY_ACTIVATED)
	mines, // IMPORTANT: trigger effect when mines update (e.g., from WS MINE_IMMUNITY_ACTIVATED)
	resolveSelectedActual,
	getMyOutcomeModalTypeFromPending,
	getImmunityResultModalType,
	getPublicImmunityModalType,
	refreshMineSnapshotForImmunity,
]);

	// Safety net: if we opened an immunity/result modal for a TILE or MINE and missing/empty fields, refetch details.
	// This covers rare race conditions during battle->immunity auto-transition when summary fields arrive a bit позже.
	useEffect(() => {
		const isImmunityResultModal =
			modalType === 'capture_victory' ||
			modalType === 'capture_defeat' ||
			modalType === 'defend_victory' ||
			modalType === 'defend_defeat' ||
			modalType === 'immune_captured' ||
			modalType === 'immune_defended';
		
		console.log('🛡️ [SAFETY NET] Effect triggered:', {
			modalType,
			isImmunityResultModal,
			hasTile: !!selected.tile,
			tileId: selected.tile?.id,
			mineId: selected.mineId,
		});
		
		if (!isImmunityResultModal) return;
		if (!selected.tile) return;

		const mineId =
			selected.mineId ??
			(selected.tile.id?.startsWith('mine-') ? selected.tile.id.replace('mine-', '') : undefined);

		const isImmune = (selected.tile as any).is_immune === true;
		
		console.log('🛡️ [SAFETY NET] Checking conditions:', {
			mineId,
			isImmune,
			immunity_expires_at: (selected.tile as any).immunity_expires_at,
			damage_total: (selected.tile as any).damage_total,
			defense_contributed: (selected.tile as any).defense_contributed,
			bonus_damage: (selected.tile as any).bonus_damage,
			bonus_heal: (selected.tile as any).bonus_heal,
		});
		
		if (!isImmune) {
			console.log('🛡️ [SAFETY NET] Skipping: not immune');
			return;
		}

		const nowSec = Math.floor(Date.now() / 1000);
		const expiresAtRaw = (selected.tile as any).immunity_expires_at;
		const expiresAt = normalizeUnixSeconds(expiresAtRaw);
		const timerMissingOrInvalid =
			expiresAt == null || (typeof expiresAt === 'number' && expiresAt <= nowSec);

		const dmg = Number((selected.tile as any).damage_total ?? (selected.tile as any).total_damage ?? 0);
		const def = Number((selected.tile as any).defense_contributed ?? 0);
		const bd = Number((selected.tile as any).bonus_damage ?? 0);
		const bh = Number((selected.tile as any).bonus_heal ?? 0);
		const summaryLooksEmpty = dmg === 0 && def === 0 && bd === 0 && bh === 0;
		
		console.log('🛡️ [SAFETY NET] Data validation:', {
			expiresAt,
			timerMissingOrInvalid,
			dmg, def, bd, bh,
			summaryLooksEmpty,
			shouldFetch: summaryLooksEmpty || timerMissingOrInvalid,
		});
		
		if (!(summaryLooksEmpty || timerMissingOrInvalid)) {
			console.log('🛡️ [SAFETY NET] Skipping: data looks valid');
			return;
		}

		(async () => {
			if (mineId) {
				// Mine: refresh mine snapshot
				console.log('🛡️ [SAFETY NET] Fetching mine details for:', mineId);
				await refreshMineSnapshotForImmunity(mineId, { preferNonZeroSummary: true });
			} else {
				// Tile: fetch tile details and update selected.tile
				const tileId = selected.tile!.id;
				console.log('🔄 [SAFETY NET] Fetching tile details for immunity modal:', tileId);
				try {
					const details = await fetchTileDetails(tileId);
					console.log('✅ [SAFETY NET] Tile details fetched:', {
						tileId,
						damage_total: details.damage_total,
						defense_contributed: details.defense_contributed,
						bonus_damage: (details as any).bonus_damage,
						bonus_heal: (details as any).bonus_heal,
						immunity_expires_at: (details as any).immunity_expires_at,
					});
					// Update tiles state
					setTiles(prev =>
						prev.map(t => {
							if (t.id !== tileId) return t;
							const lvl = (details as any).level ?? t.level ?? 1;
							const dGold = (details as any).gold_to_next_level;
							const mergedGold =
								dGold !== undefined && dGold !== null
									? dGold
									: getTileUpgradeGoldCostForLevel(lvl);
							return {
								...t,
								...details,
								level: lvl,
								gold_to_next_level: mergedGold,
								bonus_damage: (details as any).bonus_damage ?? (t as any).bonus_damage ?? null,
								bonus_heal: (details as any).bonus_heal ?? (t as any).bonus_heal ?? null,
								defeated_faction_id: (details as any).defeated_faction_id ?? (t as any).defeated_faction_id ?? null,
							};
						})
					);
					// Update selected.tile with fresh data from API
					setSelected(prev => {
						const pt = prev.tile;
						if (!pt) return prev;
						const lvl = (details as any).level ?? pt.level ?? 1;
						const dGold = (details as any).gold_to_next_level;
						const mergedGold =
							dGold !== undefined && dGold !== null
								? dGold
								: getTileUpgradeGoldCostForLevel(lvl);
						return {
							...prev,
							tile: {
								...pt,
								...details,
								level: lvl,
								gold_to_next_level: mergedGold,
								bonus_damage: (details as any).bonus_damage ?? (pt as any).bonus_damage ?? null,
								bonus_heal: (details as any).bonus_heal ?? (pt as any).bonus_heal ?? null,
								defeated_faction_id: (details as any).defeated_faction_id ?? (pt as any).defeated_faction_id ?? null,
							},
						};
					});
				} catch (err) {
					console.error('❌ [SAFETY NET] Failed to fetch tile details:', err);
				}
			}
		})();
	}, [modalType, normalizeUnixSeconds, refreshMineSnapshotForImmunity, selected.mineId, selected.tile]);

	// Immunity -> Post-immunity modal (triggered by WS setting is_immune=false OR local time passing)
	useEffect(() => {
		const isImmunityModal =
			modalType === 'capture_victory' ||
			modalType === 'capture_defeat' ||
			modalType === 'defend_victory' ||
			modalType === 'defend_defeat' ||
			modalType === 'immune_captured' ||
			modalType === 'immune_defended';
		if (!isImmunityModal) return;

		const resolved = resolveSelectedActual();
		if (!resolved) return;
		const { actualTile, mineId } = resolved;

		const nowSec = Math.floor(Date.now() / 1000);
		const expiresAt = (actualTile as any).immunity_expires_at as number | null | undefined;
		const immuneActive = (actualTile as any).is_immune === true && (expiresAt == null || expiresAt > nowSec);
		if (immuneActive) return;

		const transitionKey = `immunity->post:${modalType}:${mineId ? `mine:${mineId}` : `tile:${actualTile.id}`}:${expiresAt ?? 'null'}`;
		if (lastAutoModalTransitionRef.current === transitionKey) return;
		lastAutoModalTransitionRef.current = transitionKey;

		// IMPORTANT: WS can send TILE_IMMUNITY_EXPIRED and TILE_UPGRADE_RESUMED very close to each other,
		// and upgrade-resumed may arrive slightly позже. We wait a bit to avoid flicker / wrong auto-route.
		// (Do NOT auto-open donation solely because UPGRADE_RESUMED arrived.)
		const timeoutMs = 500;
		const id = window.setTimeout(() => {
			// Re-resolve the latest tile/mine state after the short wait.
			const latestResolved = resolveSelectedActual();
			if (!latestResolved) return;
			const { actualTile: latestTile, mineId: latestMineId } = latestResolved;
			const myFactionId = clientFactionIdRef.current;
			// IMPORTANT: for mines, do NOT rely on pseudo-tile.faction_id alone — it can be stale depending on update order.
			// Always re-check the mine in minesRef to decide "ours" and to match click behaviour.
			const isMine = !!latestMineId || (latestTile.id?.startsWith('mine-') ?? false);
			const mineIdFromTile = latestTile.id?.startsWith('mine-') ? latestTile.id.replace('mine-', '') : null;
			const effectiveMineId = latestMineId ?? mineIdFromTile ?? undefined;
			const mine = effectiveMineId ? minesRef.current.find(m => m.id === effectiveMineId) : undefined;

			const ownerFactionId = ((mine?.faction_id ?? latestTile.faction_id) ?? null) as string | null;
			const isOurs = !!myFactionId && ownerFactionId === myFactionId;

			// Reset upgradeStatus when leaving immunity flow unless we explicitly open donation.
			setUpgradeStatus(null);
			setTileDonationAwaitingInit(false);
			setMineDonationAwaitingInit(false);
			setNotification(null);

			// MINE: if ours -> open the same modal flow as on click (mine_info / donation if upgrade event exists).
			// If not ours -> keep existing behaviour (capture is OK).
			if (isMine && effectiveMineId) {
				if (isOurs) {
					const upgradeEvent = eventsRef.current.find(e => e.tile_id === effectiveMineId && e.type === 'MINE_UPGRADE');
					if (upgradeEvent) {
						(async () => {
							try {
								const status = await getMineUpgradeStatus(effectiveMineId);
								if (!status) {
									const latestMine = minesRef.current.find(m => m.id === effectiveMineId);
									if (latestMine) {
										openPendingMineDonation(latestTile, latestMine);
									} else {
										setSelected({ tile: latestTile, mineId: effectiveMineId });
										setModalType('mine_info');
									}
									return;
								}
								setUpgradeStatus(status as any);
								setMineDonationAwaitingInit(false);
								setSelected({ tile: latestTile, mineId: effectiveMineId });
								setModalType('donation');
							} catch (err) {
								console.error('❌ Failed to fetch mine upgrade status for post-immunity donation modal:', err);
								const latestMine = minesRef.current.find(m => m.id === effectiveMineId);
								if (latestMine) {
									openPendingMineDonation(latestTile, latestMine);
								} else {
									setSelected({ tile: latestTile, mineId: effectiveMineId });
									setModalType('mine_info');
								}
							}
						})();
						return;
					}
					setSelected({ tile: latestTile, mineId: effectiveMineId });
					const latestMine = minesRef.current.find(m => m.id === effectiveMineId);
					if (latestMine) {
						openPendingMineDonation(latestTile, latestMine);
					} else {
						setModalType('mine_info');
					}
					return;
				}

				setSelected({ tile: latestTile, mineId: effectiveMineId });
				setModalType('capture');
				return;
			}

			// TILE: If ours -> open "our" modal flow; else -> open attack modal.
			if (isOurs) {

				const upgradeEvent = eventsRef.current.find(e => e.tile_id === latestTile.id && e.type === 'TILE_UPGRADE');
					if (upgradeEvent) {
						(async () => {
							try {
								const status = await getTileUpgradeStatus(latestTile.id);
								if (!status) {
									openPendingTileDonation(latestTile);
									return;
								}
								setUpgradeStatus(status);
								setTileDonationAwaitingInit(false);
								setSelected({ tile: latestTile, mineId: undefined });
								setModalType('donation');
							} catch (err) {
								console.error('❌ Failed to fetch tile upgrade status for post-immunity donation modal:', err);
								openPendingTileDonation(latestTile);
							}
						})();
						return;
					}

				openPendingTileDonation(latestTile);
				return;
			}

			setSelected({ tile: latestTile, mineId: undefined });
			setModalType('capture');
		}, timeoutMs);

		return () => window.clearTimeout(id);
	}, [modalType, resolveSelectedActual]);
	
	// Флаг для отслеживания первой отрисовки (чтобы вызвать onRenderComplete только один раз)
	const initialRenderCompleteRef = useRef(false);
	const processingIntervalRef = useRef<number | null>(null);
	const renderingIntervalRef = useRef<number | null>(null);
	
	if (combatStatus) {
		// TODO: Pass combatStatus to modal windows when they are ready to use it
		// This is a temporary placeholder to avoid TypeScript unused variable error
	}
	const menuRef = useRef<HTMLDivElement | null>(null);
	
	// DEBUG: Track what causes re-renders (runs on EVERY render)
	if (renderCount > 5 && renderCount % 10 === 0) {
		console.warn(`🔄 [DEBUG] Render #${renderCount}: tiles=${tiles.length}, status=${status}, modalType=${modalType}, currentScreen=${currentScreen}`);
	}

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
		const jwt = localStorage.getItem('auth_token') || localStorage.getItem('jwt') || tokenManager.getCurrentToken().token;
		const uid = extractUserIdFromJwt(jwt);
		if (uid) setCurrentUserId(uid);
	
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
	}, [extractUserIdFromJwt]);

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

// Закрываем все модалки клеток при смене экрана
useEffect(() => {
	if (currentScreen !== 'MAP') {
		// Закрываем модалки клеток при переходе на другой экран
		setModalType('basic');
		setSelected({ tile: null });
		console.log('🚪 [Screen Change] Closed tile modals due to screen change:', currentScreen);
	}
}, [currentScreen]);

// Декремент таймеров каждую секунду и очистка истекших событий
useEffect(() => {
	const interval = setInterval(() => {
		setEvents(prevEvents => {
			// Быстрый путь: если нет событий, ничего не делаем
			if (prevEvents.length === 0) return prevEvents;
			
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
	console.log('🔥 [DEBUG] useEffect for data loading STARTED');
	const abort = new AbortController();
	const _startTime = performance.now();
	// console.log('⏱️ [PERF] Map loading started');

		// Профиль нужен на всех экранах, не только на карте
		loadUserProfile(abort.signal);

		// Грузим карту только когда реально открыт экран MAP
		if (currentScreen !== 'MAP') {
			return () => {
				abort.abort();
			};
		}

		// If map already reached "ready" for the current reload key, don't restart loading
		// just because the user switched screens and came back to MAP.
		// Use mapReloadKeyRef for consistency (avoid stale closure on iOS).
		const currentKey = mapReloadKeyRef.current;
		if (lastReadyMapReloadKeyRef.current === currentKey) {
			console.log('⏭️ [MapScreen] Map already ready for current key, skipping reload');
			return () => {
				abort.abort();
			};
		}

		// IMPORTANT: when reloading map (e.g. user/token switched), allow onRenderComplete to flip us back to ready
		initialRenderCompleteRef.current = false;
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
		// Иначе используем Fog of War API
		console.log('🌫️ [DEBUG] MOCK_MODE:', MOCK_MODE);
		const dataPromise = MOCK_MODE 
			? Promise.resolve(getMockMapData())
			: fetchAllGameDataWithFogOfWar(abort.signal);
		console.log('🌫️ [DEBUG] Data promise created');
		
		dataPromise
			.then((result: Awaited<ReturnType<typeof fetchAllGameDataWithFogOfWar>>) => {
				console.log('🌫️ [DEBUG] Data promise resolved:', {
					tiles: result.tiles?.length,
					mines: result.mines?.length,
					visibleTileIds: result.visibleTileIds?.size,
					clientFactionId: result.clientFactionId,
				});
				// Если пришла "пустая карта" — считаем, что доступа к карте нет: кидаем в фракции + уведомление
				if (!MOCK_MODE && (result.tiles?.length ?? 0) === 0 && (result.mines?.length ?? 0) === 0) {
					clearInterval(progressInterval);
					if (processingIntervalRef.current) {
						clearInterval(processingIntervalRef.current);
						processingIntervalRef.current = null;
					}
					if (renderingIntervalRef.current) {
						clearInterval(renderingIntervalRef.current);
						renderingIntervalRef.current = null;
					}
					// Уведомление показываем только если пользователь явно кликал вкладку MAP
					if (consumeMapOpenRequest()) {
						setFlashNotification({ text: 'Сначала вступите во фракцию', palette: 'red' });
					}
					setActiveMenuItem('FACTION');
					setCurrentScreen('FACTION');
					return;
				}
				const mapData = { tiles: result.tiles, mines: result.mines };
				const { eventsData, factionsData, visibleTileIds: newVisibleTileIds, clientFactionId: newClientFactionId } = result;
				if (abort.signal.aborted) return;
				
				// Останавливаем анимацию прогресса загрузки
			clearInterval(progressInterval);
			
			const _fetchTime = performance.now();
			// console.log(`⏱️ [PERF] Data fetched in ${((fetchTime - startTime) / 1000).toFixed(2)}s`);
				
				// Устанавливаем прогресс 50% - данные загружены
				setLoaded(50);
			
			// Плавная анимация от 50% до 95% пока идет обработка данных и рендеринг
			let processingProgress = 50;
			processingIntervalRef.current = setInterval(() => {
				if (processingProgress < 95) {
					processingProgress += 0.5; // Медленная анимация
					setLoaded(Math.floor(Math.min(95, processingProgress)));
				} else {
					if (processingIntervalRef.current) {
						clearInterval(processingIntervalRef.current);
						processingIntervalRef.current = null;
					}
				}
			}, 100) as any as number; // Обновление каждые 100мс
			
		// Восстанавливаем tileDamage из событий
		// ВАЖНО: НЕ обновляем tile.hp и mine.hp - они должны содержать максимальное HP из данных карты
		// Текущее HP хранится только в tileDamage
		const _processingStart = performance.now();
		const newTileDamage: Record<string, number> = {};
			const battleEvents = new Map<string, ApiEvent>();
			
			// Получаем server_time для вычисления time_remaining
			const serverTime = eventsData.server_time || Math.floor(Date.now() / 1000);
			
			eventsData.events?.forEach((event: ApiEvent) => {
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
			const eventsWithTimeRemaining = (eventsData.events || []).map((event: ApiEvent) => ({
				...event,
				time_remaining: Math.max(0, event.end_time - serverTime)
			}));
			
			// Фильтруем истекшие события (time_remaining <= 0)
			const validEvents = eventsWithTimeRemaining.filter((event: ApiEvent & { time_remaining: number }) => {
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
			
			console.log('🌫️ [DEBUG] Setting state - tiles:', updatedTiles.length);
			console.log('🌫️ [DEBUG] Setting state - mines:', updatedMines.length);
			console.log('🌫️ [DEBUG] Setting state - events:', validEvents.length);
			console.log('🌫️ [DEBUG] Setting state - factions:', (factionsData.factions || []).length);
			console.log('🌫️ [DEBUG] Setting state - visibleTileIds:', newVisibleTileIds?.size || 0);
			console.log('🌫️ [DEBUG] Setting state - clientFactionId:', newClientFactionId);
			
			setTiles(updatedTiles);
			setMines(updatedMines);
			setEvents(validEvents);
			setFactions(factionsData.factions || []);
		setTileDamage(newTileDamage);
		
		// FOG OF WAR: Update visible tiles and client faction
		if (newVisibleTileIds) {
			setVisibleTileIds(newVisibleTileIds);
		}
		if (newClientFactionId) {
			setClientFactionId(newClientFactionId);
		}
		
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
		const tilesWithFactions = updatedTiles.filter((t: ApiTile) => t.faction_id);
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
							is_attackable: false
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
							is_attackable: true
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
							is_attackable: true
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
							is_attackable: true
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
		factionsData.factions.forEach((faction: FactionListItem) => {
			if (faction.capital_tile_id) {
				const _capitalTile = mapData.tiles.find((t: ApiTile) => t.id === faction.capital_tile_id);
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
		
		// Останавливаем анимацию обработки и устанавливаем прогресс на 95% - данные обработаны, ждём отрисовки
		if (processingIntervalRef.current) {
			clearInterval(processingIntervalRef.current);
			processingIntervalRef.current = null;
		}
		setLoaded(95);
	
	// Очень медленная анимация 95% → 99% пока идёт рендеринг (чтобы не казалось что зависло)
	let renderingProgress = 95;
	renderingIntervalRef.current = setInterval(() => {
		if (renderingProgress < 99) {
			renderingProgress += 0.1; // Очень медленно (0.1% каждые 200мс = ~8 секунд до 99%)
			setLoaded(Math.floor(Math.min(99, renderingProgress)));
		} else {
			// Останавливаем на 99%, ждём handleRenderComplete для 100%
			if (renderingIntervalRef.current) {
				clearInterval(renderingIntervalRef.current);
				renderingIntervalRef.current = null;
			}
		}
	}, 200) as any as number; // Обновление каждые 200мс (медленнее чем раньше)
		
		// НЕ переключаем статус на ready здесь - ждем onRenderComplete callback из HexGridCanvas
		// 100% будет установлен в handleRenderComplete после отрисовки карты
		console.log('📊 [MapScreen] Data loaded, waiting for render completion...');
		})
	.catch((err: unknown) => {
			console.error('❌ [DEBUG] Data loading FAILED:', err);
			clearInterval(progressInterval);
			if (processingIntervalRef.current) {
				clearInterval(processingIntervalRef.current);
				processingIntervalRef.current = null;
			}
			if (renderingIntervalRef.current) {
				clearInterval(renderingIntervalRef.current);
				renderingIntervalRef.current = null;
			}
			if (abort.signal.aborted) {
					console.log('ℹ️ [DEBUG] Data loading aborted');
					return;
				}
				if ((err as any)?.name === 'AbortError') {
					console.log('ℹ️ [DEBUG] AbortError caught');
					return;
				}
				console.error('💥 [DEBUG] Setting error state:', err instanceof Error ? err.message : String(err));
				setError(err instanceof Error ? err.message : String(err));
				setStatus('error');
			});

	return () => {
		console.log('🧹 [DEBUG] useEffect cleanup called - aborting requests');
		clearInterval(progressInterval);
		if (processingIntervalRef.current) {
			clearInterval(processingIntervalRef.current);
			processingIntervalRef.current = null;
		}
		if (renderingIntervalRef.current) {
			clearInterval(renderingIntervalRef.current);
			renderingIntervalRef.current = null;
		}
		abort.abort();
	};
	}, [mapReloadKey, currentScreen]);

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
			// FOG OF WAR: Ignore events for mines outside visible area
			if (visibleTileIds.size > 0 && !visibleTileIds.has(data.mine_id)) {
				return; // Skip event for non-visible mine
			}

			// Если идет бой, где мы ни defending ни attacking — блокируем вмешательство третьей стороны.
			// (Наши бои/защита обрабатываются отдельной логикой модалок, но атаковать "в третий заход" все равно нельзя.)
			const myFactionId = clientFactionIdRef.current;
			const isThirdPartyBattle =
				!!myFactionId &&
				data.attacking_faction_id !== myFactionId &&
				data.defending_faction_id !== myFactionId;
			if (isThirdPartyBattle) {
				setMines(prevMines =>
					prevMines.map(m =>
						m.id === data.mine_id
							? { ...m, is_attackable: false }
							: m
					)
				);
			}
			
			// Fallback: если сервер не отправил current_hp, вычисляем его
			const currentHp = data.current_hp !== undefined 
				? data.current_hp 
				: data.full_hp - data.dealed_damage;
			
			// Create pseudo-tile ID for mine events
			const pseudoTileId = `mine-${data.mine_id}`;
			
			// Вычисляем time_remaining = end_time - server_time
			const serverTime = data.server_time || Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			
			// Create battle event using data from server
			const newEvent: ApiEvent = {
				tile_id: pseudoTileId, // Use pseudo-tile ID for compatibility
				x: data.x,
				y: data.y,
				type: 'BATTLE',
				initiator_faction_id: data.attacking_faction_id,
				defending_faction_id: data.defending_faction_id ?? null,
				end_time: data.end_time, // Unix timestamp в секундах
				goal: data.full_hp,
				progress: data.dealed_damage, // Initial damage from first hit
				time_remaining: timeRemaining,
				total_damage: data.dealed_damage,
				defense_contributed: 0,
			};
				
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
							
							const prevTotalDamage = Number(e.total_damage ?? e.progress ?? 0);
							// total_damage (summary) двигаем к текущему нанесённому урону (если раньше не было summary)
							return { ...e, progress: damageDealt, total_damage: Math.max(prevTotalDamage, damageDealt) };
						}
						return e;
					})
				);
			},
			onMineDefended: (data) => {
				// console.log('🎮 [MapScreen] Handling MINE_DEFENDED', data);
				// console.log(`  - Updating mine ${data.mine_id} HP to ${data.current_hp} (healed ${data.heal_amount})`);
			// ВАЖНО: НЕ обновляем mine.hp (это максимальное HP из карты).
			// Текущее HP для отрисовки берём из tileDamage и из BATTLE-события.
			const pseudoTileId = `mine-${data.mine_id}`;
			setTileDamage(prev => ({ ...prev, [pseudoTileId]: data.current_hp }));
			setEvents(prevEvents =>
				prevEvents.map(e => {
					if (e.tile_id === pseudoTileId && e.type === 'BATTLE') {
						const damageDealt = e.goal - data.current_hp;
						const healAmount = Number((data as any).heal_amount ?? 0);
						const prevDefense = Number(e.defense_contributed ?? 0);
						// Если сервер прислал тайминг — обновляем time_remaining (чтобы таймер в модалке не врал)
						const endTime = (data as any).end_time;
						const serverTime = (data as any).server_time;
						const timeRemaining =
							typeof endTime === 'number'
								? Math.max(0, endTime - (typeof serverTime === 'number' ? serverTime : Math.floor(Date.now() / 1000)))
								: e.time_remaining;
						return {
							...e,
							progress: damageDealt,
							time_remaining: timeRemaining,
							defense_contributed: prevDefense + healAmount,
						};
					}
					return e;
				})
			);
			},
			onMineCaptured: (data, message) => {
				console.log('🎮 [MapScreen] Handling MINE_CAPTURED', data);
				
				// Используем faction_id из data, так как в message он может быть null
				const winnerFactionId = data.faction_id || message.faction_id;
				console.log(`  - Winner faction: ${winnerFactionId} (from data: ${data.faction_id}, from message: ${message.faction_id})`);
				
				// Сохраняем результат боя для отображения модалки
				const myFactionId = clientFactionIdRef.current;
				const prevMine = minesRef.current.find(m => m.id === data.mine_id);
				const prevOwner = prevMine?.faction_id;
				if (myFactionId) {
					const mineMineData = prevMine ? { zone: prevMine.zone, level: prevMine.level, texture: 0 } : undefined;
					if (winnerFactionId === myFactionId) {
						queueBattleResult(`mine:${data.mine_id}`, { kind: 'capture_victory', mineData: mineMineData });
					} else if (prevOwner === myFactionId) {
						queueBattleResult(`mine:${data.mine_id}`, { kind: 'defend_defeat', mineData: mineMineData });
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
			
			// Сохраняем результат боя для отображения модалки
			const myFactionId = clientFactionIdRef.current;
			const prevMine = minesRef.current.find(m => m.id === data.mine_id);
			const prevOwner = prevMine?.faction_id;
			if (myFactionId) {
				const mineMineData = prevMine ? { zone: prevMine.zone, level: prevMine.level, texture: 0 } : undefined;
				if (message.faction_id === myFactionId) {
					// Атакующая сторона проиграла
					queueBattleResult(`mine:${data.mine_id}`, { kind: 'capture_defeat', mineData: mineMineData });
				} else if (prevOwner === myFactionId) {
					// Защищающаяся сторона выиграла
					queueBattleResult(`mine:${data.mine_id}`, { kind: 'defend_victory', mineData: mineMineData });
				}
			}
			
			// ВАЖНО: не открываем defeat/result модалки автоматически по WS.
			// Иммунные defeat/victory модалки должны открываться ТОЛЬКО по клику на тайл/шахту.
			// Здесь сохраняем summary из WS, чтобы при клике цифры были корректные.
			if (myFactionId && message?.faction_id === myFactionId) {
				const mine = minesRef.current.find(m => m.id === data.mine_id);
				if (mine) {
					// Нормализация: base = total - bonus (иначе UI (value1/value2) будет двойной суммой)
					const bonusDamage = Number((data as any).bonus_damage ?? 0);
					const bonusHeal = Number((data as any).bonus_heal ?? 0);
					const totalDamage = Number((data as any).total_damage ?? 0);
					const totalDefense = Number((data as any).defense_contributed ?? 0);

					setMines(prevMines =>
						prevMines.map(m =>
							m.id === mine.id
								? {
										...m,
										// summary для result-модалки (используется при клике на immune шахту)
										damage_total: totalDamage,
										defense_contributed: totalDefense,
										bonus_damage: bonusDamage,
										bonus_heal: bonusHeal,
									}
								: m
						)
					);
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
			// FOG OF WAR: Ignore events for mines outside visible area
			if (visibleTileIds.size > 0 && !visibleTileIds.has(data.mine_id)) {
				return; // Skip event for non-visible mine
			}
			
			// Вычисляем time_remaining (для UPGRADE событий server_time может отсутствовать)
			const serverTime = Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			
		// Create upgrade event with real data from WebSocket
		const newEvent: ApiEvent = {
			tile_id: data.mine_id, // Для шахт используем mine_id
			x: data.x,
			y: data.y,
			type: 'MINE_UPGRADE',
			initiator_faction_id: message.faction_id,
			end_time: data.end_time,
			goal: data.gold_cost,
			progress: data.gold_collected,
			gold_collected: data.gold_collected,
			gold_cost: data.gold_cost,
			time_remaining: timeRemaining,
			next_level_hp: (data as any).next_level_hp ?? null,
			next_earnings_per_minute: (data as any).next_earnings_per_minute ?? null,
			build_duration: (data as any).build_duration ?? null,
		};
			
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
				setNotification({ text: t('notifications/map/mine_gold_collected'), palette: 'green' });
			}

			// ВАЖНО: после FUNDED апгрейд НЕ заканчивается — начинается/идёт стадия строительства.
			// Поэтому сохраняем/обновляем event, чтобы "буст" на карте оставался,
			// а по клику открывался Donation (логика клика завязана на наличии MINE_UPGRADE event).
			const now = Math.floor(Date.now() / 1000);
			const endTime = Number((data as any).end_time ?? 0);
			const timeRemaining = endTime ? Math.max(0, endTime - now) : 0;

			setEvents(prevEvents => {
				const idx = prevEvents.findIndex(e => e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE');
			const prev = idx >= 0 ? prevEvents[idx] : null;
			const goal = Number(prev?.goal ?? prev?.gold_cost ?? 1);
			const next: ApiEvent = {
				...(prev ?? ({} as any)),
				tile_id: data.mine_id,
				x: (data as any).x ?? prev?.x,
				y: (data as any).y ?? prev?.y,
				type: 'MINE_UPGRADE',
				initiator_faction_id: message.faction_id ?? prev?.initiator_faction_id ?? '',
				end_time: endTime || (prev?.end_time as any),
				time_remaining: endTime ? timeRemaining : (prev?.time_remaining ?? 0),
				// Прогресс доната полностью собран
				goal,
				progress: goal,
				gold_collected: goal,
				gold_cost: goal,
				// Новые поля могут прийти в FUNDED — сохраняем, но не затираем, если их нет
				build_duration: (data as any).build_duration ?? prev?.build_duration ?? null,
				next_level_hp: (data as any).next_level_hp ?? prev?.next_level_hp ?? null,
				next_earnings_per_minute:
					(data as any).next_earnings_per_minute ?? prev?.next_earnings_per_minute ?? null,
			};

				if (idx >= 0) {
					const copy = [...prevEvents];
					copy[idx] = next;
					return copy;
				}
				return [...prevEvents, next];
			});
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
			// Модалки сценария улучшения закрываем только при явном переходе (setModalType), не по WS.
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
		// Remove upgrade UI while paused (timer must not keep ticking locally)
		setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE')));
	},
	onMineUpgradeResumed: (data, message) => {
		// Re-create or refresh upgrade event so map icon + timer resume.
		const endTime = (data as any).end_time;
		if (!endTime) return;
		const serverTime = Number((data as any).server_time ?? Math.floor(Date.now() / 1000));
		const timeRemaining = Math.max(0, Number(endTime) - serverTime);
		const goal = Number((data as any).goal ?? (data as any).gold_cost ?? 0);
		const progress = Number((data as any).progress ?? (data as any).gold_collected ?? 0);

		setEvents(prevEvents => {
			const idx = prevEvents.findIndex(e => e.tile_id === data.mine_id && e.type === 'MINE_UPGRADE');
			const next: ApiEvent = {
				...(idx >= 0 ? prevEvents[idx] : ({} as any)),
				tile_id: data.mine_id,
				x: (data as any).x ?? (idx >= 0 ? (prevEvents[idx] as any).x : undefined),
				y: (data as any).y ?? (idx >= 0 ? (prevEvents[idx] as any).y : undefined),
				type: 'MINE_UPGRADE',
				initiator_faction_id: message.faction_id,
				end_time: Number(endTime),
				goal,
				progress,
				time_remaining: timeRemaining,
				next_level_hp: (data as any).next_level_hp ?? (idx >= 0 ? (prevEvents[idx] as any).next_level_hp : null),
				next_earnings_per_minute: (data as any).next_earnings_per_minute ?? (idx >= 0 ? (prevEvents[idx] as any).next_earnings_per_minute : null),
				build_duration: (data as any).build_duration ?? (idx >= 0 ? (prevEvents[idx] as any).build_duration : null),
			};
			if (idx >= 0) {
				const copy = [...prevEvents];
				copy[idx] = next;
				return copy;
			}
			return [...prevEvents, next];
		});
	},
		// Tile handlers (for regular tiles)
		onTileCaptureInitiated: (data) => {
			// FOG OF WAR: Ignore events for tiles outside visible area
			if (visibleTileIds.size > 0 && !visibleTileIds.has(data.tile_id)) {
				return; // Skip event for non-visible tile
			}

			// Если идет бой, где мы ни defending ни attacking — блокируем вмешательство третьей стороны.
			// (если мы ее видим — мы здесь, так как прошли FOW-check выше).
			const myFactionId = clientFactionIdRef.current;
			const isThirdPartyBattle =
				!!myFactionId &&
				data.attacking_faction_id !== myFactionId &&
				data.defending_faction_id !== myFactionId;
			if (isThirdPartyBattle) {
				setTiles(prevTiles =>
					prevTiles.map(t =>
						t.id === data.tile_id
							? { ...t, is_attackable: false }
							: t
					)
				);
			}
			
			// Fallback: если сервер не отправил current_hp, вычисляем его
			const currentHp = data.current_hp !== undefined 
				? data.current_hp 
				: data.full_hp - data.dealed_damage;
			
			// Вычисляем time_remaining = end_time - server_time
			const serverTime = data.server_time || Math.floor(Date.now() / 1000);
			const timeRemaining = Math.max(0, data.end_time - serverTime);
			
			// Create battle event using data from server
			const newEvent: ApiEvent = {
				tile_id: data.tile_id,
				x: data.x,
				y: data.y,
				type: 'BATTLE',
				initiator_faction_id: data.attacking_faction_id,
				defending_faction_id: data.defending_faction_id ?? null,
				end_time: data.end_time, // Unix timestamp в секундах
				goal: data.full_hp,
				progress: data.dealed_damage, // Initial damage from first hit
				time_remaining: timeRemaining,
				total_damage: data.dealed_damage,
				defense_contributed: 0,
			};
			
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
							
							const prevTotalDamage = Number(e.total_damage ?? e.progress ?? 0);
							return { ...e, progress: damageDealt, total_damage: Math.max(prevTotalDamage, damageDealt) };
						}
						return e;
					})
				);
			},
		onTileDefended: (data) => {
			// console.log('🎮 [MapScreen] Handling TILE_DEFENDED', data);
			// console.log(`  - Updating tile ${data.tile_id} HP to ${data.current_hp} (healed ${data.heal_amount})`);
			// console.log(`  - Attackers: [${data.attacking_faction_ids.join(', ')}]`);
			// console.log(`  - Defender: ${data.defending_faction_id}`);
			// ВАЖНО: НЕ обновляем tile.hp (это максимальное HP из карты).
			// Текущее HP для отрисовки берём из tileDamage и из BATTLE-события.
			setTileDamage(prev => ({ ...prev, [data.tile_id]: data.current_hp }));
			setEvents(prevEvents =>
				prevEvents.map(e => {
					if (e.tile_id === data.tile_id && e.type === 'BATTLE') {
						const damageDealt = e.goal - data.current_hp;
						const healAmount = Number((data as any).heal_amount ?? 0);
						const prevDefense = Number(e.defense_contributed ?? 0);
						const endTime = (data as any).end_time;
						const serverTime = (data as any).server_time;
						const timeRemaining =
							typeof endTime === 'number'
								? Math.max(0, endTime - (typeof serverTime === 'number' ? serverTime : Math.floor(Date.now() / 1000)))
								: e.time_remaining;
						return {
							...e,
							progress: damageDealt,
							time_remaining: timeRemaining,
							defense_contributed: prevDefense + healAmount,
						};
					}
					return e;
				})
			);
		},
		onTileCaptured: (data, message) => {
			console.log('🎮 [MapScreen] Handling TILE_CAPTURED', data);
			const timestamp = Date.now();
			console.log(`⏰ [CAPTURE] Timestamp: ${timestamp}`);
			// Prepare battle result modal payload (show it later when immunity is activated)
			const myFactionId = clientFactionIdRef.current;
			const prevTile = tilesRef.current.find(t => t.id === data.tile_id);
			const prevOwner = prevTile?.faction_id ?? null;
			const winnerFactionId = data.faction_id || message.faction_id;
			console.log(`  - Winner faction: ${winnerFactionId} (from data: ${data.faction_id}, from message: ${message.faction_id})`);
			console.log(`  - Previous owner: ${prevOwner}`);
			
			if (myFactionId) {
				const tileTileData = prevTile ? { zone: prevTile.zone, level: prevTile.level, texture: prevTile.texture } : undefined;
				if (winnerFactionId === myFactionId) {
					queueBattleResult(`tile:${data.tile_id}`, { kind: 'capture_victory', tileData: tileTileData });
				} else if (prevOwner === myFactionId) {
					queueBattleResult(`tile:${data.tile_id}`, { kind: 'defend_defeat', tileData: tileTileData });
				}
			}
			
			// Remove battle event
			setEvents(prevEvents => prevEvents.filter(e => e.tile_id !== data.tile_id));
			
			// Remove tileDamage entry to clear HP bar
			setTileDamage(prev => {
				const newDamage = { ...prev };
				delete newDamage[data.tile_id];
				return newDamage;
			});

			// Если захваченная клетка была столицей — убираем capital_tile_id у проигравшей фракции,
			// чтобы клетка отображалась как обычная (с тем же уровнем). Шахты при этом остаются шахтами.
			setFactions(prevFactions => {
				const losingFaction = prevFactions.find(f => f.capital_tile_id === data.tile_id);
				if (losingFaction) {
					console.log(`🏛️ [CAPTURE] Tile ${data.tile_id} was capital of faction ${losingFaction.name} — resetting to regular tile`);
					return prevFactions.map(f =>
						f.capital_tile_id === data.tile_id
							? { ...f, capital_tile_id: null }
							: f
					);
				}
				return prevFactions;
			});
			
		// Update tile's faction_id to winner faction and restore HP to max
		setTiles(prevTiles => {
				const updatedTiles = prevTiles.map(t => {
					if (t.id === data.tile_id) {
						// Находим оригинальный тайл для получения максимального HP
						const originalTile = prevTiles.find(orig => orig.id === data.tile_id);
						const maxHp = originalTile?.hp || t.hp; // Используем текущее HP как максимальное, если не найдено
						console.log(`🏰 [CAPTURE] Updated tile ${data.tile_id}: faction_id changed from ${t.faction_id} to ${winnerFactionId}`);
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
				
				// Сохраняем результат боя для отображения модалки
				const myFactionId = clientFactionIdRef.current;
				const prevTile = tilesRef.current.find(t => t.id === data.tile_id);
				const prevOwner = prevTile?.faction_id;
				if (myFactionId) {
					const tileTileData = prevTile ? { zone: prevTile.zone, level: prevTile.level, texture: prevTile.texture } : undefined;
					if (message.faction_id === myFactionId) {
						// Атакующая сторона проиграла
						queueBattleResult(`tile:${data.tile_id}`, { kind: 'capture_defeat', tileData: tileTileData });
					} else if (prevOwner === myFactionId) {
						// Защищающаяся сторона выиграла
						queueBattleResult(`tile:${data.tile_id}`, { kind: 'defend_victory', tileData: tileTileData });
					}
				}
				
				// ВАЖНО: не открываем defeat/result модалки автоматически по WS.
				// Иммунные defeat/victory модалки должны открываться ТОЛЬКО по клику на тайл/шахту.
				// Здесь сохраняем summary из WS, чтобы при клике цифры были корректные.
				if (myFactionId && message?.faction_id === myFactionId) {
					const tile = tilesRef.current.find(t => t.id === data.tile_id);
					if (tile) {
						const bonusDamage = Number((data as any).bonus_damage ?? 0);
						const bonusHeal = Number((data as any).bonus_heal ?? 0);
						const totalDamage = Number((data as any).total_damage ?? 0);
						const totalDefense = Number((data as any).defense_contributed ?? 0);

						setTiles(prevTiles =>
							prevTiles.map(t =>
								t.id === tile.id
									? {
											...t,
											damage_total: totalDamage,
											defense_contributed: totalDefense,
											bonus_damage: bonusDamage,
											bonus_heal: bonusHeal,
										}
									: t
							)
						);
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
				
				// В некоторых сценариях бэкенд может прислать неполный payload (например, без корректного new_balance).
				// Если без проверки записать это в profile, UI (через `|| 0`) покажет ноль до полного рефетча.
				setUserProfile(prevProfile => {
					if (!prevProfile) return null;

					const nextBalanceRaw = (data as any)?.new_balance;
					if (typeof nextBalanceRaw === 'number' && Number.isFinite(nextBalanceRaw)) {
						return { ...prevProfile, gold_balance: nextBalanceRaw };
					}

					// Fallback: применяем дельту, если она пришла валидной.
					const delta = (data as any)?.gold_earned;
					if (typeof delta === 'number' && Number.isFinite(delta)) {
						return { ...prevProfile, gold_balance: prevProfile.gold_balance + delta };
					}

					console.warn('⚠️ [MapScreen] BALANCE_UPDATED payload is invalid, keeping previous balance:', data);
					return prevProfile;
				});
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
		end_time: data.end_time,
		goal: data.gold_cost,
		progress: data.gold_collected,
		gold_collected: data.gold_collected,
		gold_cost: data.gold_cost,
		time_remaining: timeRemaining,
		next_level_hp: (data as any).next_level_hp ?? null,
		build_duration: (data as any).build_duration ?? null,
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
					goal: data.gold_cost,
					gold_collected: data.gold_collected,
					gold_cost: data.gold_cost,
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
			onTileUpgradeFunded: (data, message) => {
				// ВАЖНО: после FUNDED апгрейд НЕ заканчивается — начинается/идёт стадия строительства.
				// Поэтому сохраняем/обновляем event, чтобы "буст" на карте оставался,
				// а по клику открывался Donation (логика клика завязана на наличии TILE_UPGRADE event).
				const now = Math.floor(Date.now() / 1000);
				const endTime = Number((data as any).end_time ?? 0);
				const timeRemaining = endTime ? Math.max(0, endTime - now) : 0;

				setEvents(prevEvents => {
					const idx = prevEvents.findIndex(e => e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE');
					const prev = idx >= 0 ? prevEvents[idx] : null;
				const goal = Number(prev?.goal ?? prev?.gold_cost ?? 1);
				const next: ApiEvent = {
					...(prev ?? ({} as any)),
					tile_id: data.tile_id,
					x: (data as any).x ?? prev?.x,
					y: (data as any).y ?? prev?.y,
					type: 'TILE_UPGRADE',
					initiator_faction_id: (message as any)?.faction_id ?? prev?.initiator_faction_id ?? '',
					end_time: endTime || (prev?.end_time as any),
					time_remaining: endTime ? timeRemaining : (prev?.time_remaining ?? 0),
					// Прогресс доната полностью собран
					goal,
					progress: goal,
					gold_collected: goal,
					gold_cost: goal,
					// Новые поля могут прийти в FUNDED — сохраняем, но не затираем, если их нет
					build_duration: (data as any).build_duration ?? prev?.build_duration ?? null,
					next_level_hp: (data as any).next_level_hp ?? prev?.next_level_hp ?? null,
				};

					if (idx >= 0) {
						const copy = [...prevEvents];
						copy[idx] = next;
						return copy;
					}
					return [...prevEvents, next];
				});
			},
		onTileUpgradeFinish: (data) => {
			// console.log('🎮 [MapScreen] Handling TILE_UPGRADE_FINISH', data);
		// console.log(`  - Tile ${data.tile_id} upgraded to level ${data.target_level}`);
		// console.log(`  - Position: (${data.x}, ${data.y})`);
		// console.log(`  - Faction: ${data.faction_id}`);

			// Remove upgrade event
			setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')));

			// Update tile level (остальное — из details, иначе Contribute/TileInfo держат старый gold_to_next_level и hp)
			setTiles(prevTiles =>
				prevTiles.map(t =>
					t.id === data.tile_id
						? { ...t, level: data.target_level }
						: t
				)
			);

			setSelected(prevSelected => {
				if (!prevSelected.tile || prevSelected.mineId || prevSelected.tile.id !== data.tile_id) {
					return prevSelected;
				}
				return {
					...prevSelected,
					tile: { ...prevSelected.tile, level: data.target_level },
				};
			});

			if (!MOCK_MODE) {
				fetchTileDetails(data.tile_id)
					.then((details) => {
						const tileId = data.tile_id;
						const lvl = (details as any).level ?? data.target_level;
						const dGold = (details as any).gold_to_next_level;
						const mergedGold =
							dGold !== undefined && dGold !== null
								? dGold
								: getTileUpgradeGoldCostForLevel(lvl);
						setTiles(prevTiles =>
							prevTiles.map(t =>
								t.id === tileId
									? {
											...t,
											...details,
											level: lvl,
											gold_to_next_level: mergedGold,
											bonus_damage: (details as any).bonus_damage ?? (t as any).bonus_damage ?? null,
											bonus_heal: (details as any).bonus_heal ?? (t as any).bonus_heal ?? null,
											defeated_faction_id:
												(details as any).defeated_faction_id ?? (t as any).defeated_faction_id ?? null,
										}
									: t
							)
						);
						setSelected(prevSelected => {
							if (!prevSelected.tile || prevSelected.mineId || prevSelected.tile.id !== tileId) {
								return prevSelected;
							}
							return {
								...prevSelected,
								tile: {
									...prevSelected.tile,
									...details,
									level: lvl,
									gold_to_next_level: mergedGold,
									bonus_damage:
										(details as any).bonus_damage ?? (prevSelected.tile as any).bonus_damage ?? null,
									bonus_heal: (details as any).bonus_heal ?? (prevSelected.tile as any).bonus_heal ?? null,
									defeated_faction_id:
										(details as any).defeated_faction_id ??
										(prevSelected.tile as any).defeated_faction_id ??
										null,
								},
							};
						});
					})
					.catch((err) => {
						console.error('❌ [MapScreen] fetchTileDetails after TILE_UPGRADE_FINISH failed:', err);
					});
			}
			// Модалки сценария улучшения закрываем только при явном переходе (setModalType), не по WS.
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
		// Remove upgrade UI while paused (timer must not keep ticking locally)
		setEvents(prevEvents => prevEvents.filter(e => !(e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE')));
	},
	onTileUpgradeResumed: (data, message) => {
		// Re-create or refresh upgrade event so map icon + timer resume.
		const endTime = (data as any).end_time;
		if (!endTime) return;
		const serverTime = Number((data as any).server_time ?? Math.floor(Date.now() / 1000));
		const timeRemaining = Math.max(0, Number(endTime) - serverTime);
	const goal = Number((data as any).goal ?? (data as any).gold_cost ?? 0);
	const progress = Number((data as any).progress ?? (data as any).gold_collected ?? 0);
	const goldCollected = Number((data as any).gold_collected ?? progress);
	const goldCost = Number((data as any).gold_cost ?? goal);

	setEvents(prevEvents => {
		const idx = prevEvents.findIndex(e => e.tile_id === data.tile_id && e.type === 'TILE_UPGRADE');
		const next: ApiEvent = {
			...(idx >= 0 ? prevEvents[idx] : ({} as any)),
			tile_id: data.tile_id,
			x: (data as any).x ?? (idx >= 0 ? (prevEvents[idx] as any).x : undefined),
			y: (data as any).y ?? (idx >= 0 ? (prevEvents[idx] as any).y : undefined),
			type: 'TILE_UPGRADE',
			initiator_faction_id: message.faction_id,
			end_time: Number(endTime),
			goal,
			progress,
			gold_collected: goldCollected,
			gold_cost: goldCost,
			time_remaining: timeRemaining,
			next_level_hp: (data as any).next_level_hp ?? (idx >= 0 ? (prevEvents[idx] as any).next_level_hp : null),
			build_duration: (data as any).build_duration ?? (idx >= 0 ? (prevEvents[idx] as any).build_duration : null),
		};
			if (idx >= 0) {
				const copy = [...prevEvents];
				copy[idx] = next;
				return copy;
			}
			return [...prevEvents, next];
		});
	},
	onTileImmunityActivated: (data: any) => {
		const timestamp = Date.now();
		console.log('🛡️✅ [MapScreen] Handling TILE_IMMUNITY_ACTIVATED', data);
		console.log(`⏰ [IMMUNITY] Timestamp: ${timestamp}`);
		if (!data.tile_id) {
			console.warn('⚠️ TILE_IMMUNITY_ACTIVATED notification without tile_id');
			return;
		}
		const currentTile = tilesRef.current.find(t => t.id === data.tile_id);
		console.log(`🏰 [IMMUNITY] Current tile faction_id: ${currentTile?.faction_id}, winner: ${data.winning_faction_id ?? data.owner_faction_id}`);
			
			// Update tile state - set immunity
			setTiles(prevTiles => {
				// Public outcome (third party):
				// IMPORTANT: do NOT rely on prevTiles owner, because faction_id may have already been updated by TILE_CAPTURED.
				// Use server-provided defending_faction_id + owner_faction_id to classify.
				const key = `tile:${data.tile_id}`;
				const newOwnerFactionId = (data.owner_faction_id ?? data.winning_faction_id ?? null) as string | null;
				const defendingFactionId = (data.defending_faction_id ?? null) as string | null;
				// Highest priority: explicit owner-vs-defender comparison
				if (newOwnerFactionId && defendingFactionId && newOwnerFactionId === defendingFactionId) {
					// Owner did not change => defended
					immunityPublicOutcomeByKeyRef.current[key] = 'defended';
				} else if (data.winning_faction_id == null && defendingFactionId) {
					// Backend may omit winner on successful defense; treat as defended for public/third-party UI.
					immunityPublicOutcomeByKeyRef.current[key] = 'defended';
				} else if (data.defeated_faction_id == null) {
					// Neutral capture (no losing defender) or backend did not provide defeated_faction_id
					immunityPublicOutcomeByKeyRef.current[key] = 'captured';
				} else {
					// Default for non-neutral immunity activations is capture
					immunityPublicOutcomeByKeyRef.current[key] = 'captured';
				}

			const updatedTiles = prevTiles.map(t =>
				t.id === data.tile_id
					? {
							...t,
							is_immune: true,
					immunity_expires_at: normalizeUnixSeconds(data.immunity_expires_at),
							// ВАЖНО: всегда обновляем/сбрасываем defending_faction_id, иначе он может "прилипнуть"
							// от предыдущего боя/клика и UI начнет показывать defend_* для захвата нейтралки.
							defending_faction_id: data.defending_faction_id ?? null,
							// Server sends these fields in *_IMMUNITY_ACTIVATED — save them so UI can show trophy/skull/shield without click.
							// Important: don't use fallback to old tile values — otherwise icons (trophy/skull) may "stick" from previous battle.
							winning_faction_id: data.winning_faction_id ?? data.owner_faction_id ?? null,
							defeated_faction_id: data.defeated_faction_id ?? null,
						}
					: t
			);
				console.log(`✅ [MapScreen] Updated tile ${data.tile_id} immunity: true, expires at ${new Date(data.immunity_expires_at * 1000).toLocaleString()}`);
				return updatedTiles;
			});
			
		// Update selected.tile if modal is open for this tile
		setSelected(prevSelected => {
			if (prevSelected.tile && prevSelected.tile.id === data.tile_id) {
				return {
					...prevSelected,
					tile: {
						...prevSelected.tile,
						is_immune: true,
						immunity_expires_at: normalizeUnixSeconds(data.immunity_expires_at),
						defending_faction_id: data.defending_faction_id ?? null,
						winning_faction_id: data.winning_faction_id ?? data.owner_faction_id ?? null,
						defeated_faction_id: data.defeated_faction_id ?? null,
					}
				};
			}
			return prevSelected;
		});
		
		// IMPORTANT: Immediately fetch tile details from API to get battle summary (damage_total, bonus_*, etc.)
		// This ensures the immunity modal shows correct data, avoiding race conditions with refs.
		console.log('🔄 [TILE API] Fetching tile details after immunity activation:', data.tile_id);
		fetchTileDetails(data.tile_id).then(details => {
			console.log('✅ [TILE API] Tile details fetched:', {
				tile_id: data.tile_id,
				damage_total: details.damage_total,
				defense_contributed: details.defense_contributed,
				bonus_damage: (details as any).bonus_damage,
				bonus_heal: (details as any).bonus_heal,
				immunity_expires_at: (details as any).immunity_expires_at,
			});
			
			// Update tiles state with fresh API data
			setTiles(prevTiles =>
				prevTiles.map(t =>
					t.id === data.tile_id
						? {
								...t,
								...details,
								is_immune: (details as any).is_immune ?? true,
								immunity_expires_at: normalizeUnixSeconds((details as any).immunity_expires_at) ?? t.immunity_expires_at,
								damage_total: details.damage_total ?? (t as any).damage_total ?? null,
								defense_contributed: details.defense_contributed ?? (t as any).defense_contributed ?? null,
								bonus_damage: (details as any).bonus_damage ?? (t as any).bonus_damage ?? null,
								bonus_heal: (details as any).bonus_heal ?? (t as any).bonus_heal ?? null,
								current_hp: details.current_hp ?? (t as any).current_hp ?? null,
							}
						: t
				)
			);
			
			// Update selected.tile if modal is open for this tile
			setSelected(prevSelected => {
				if (prevSelected.tile && prevSelected.tile.id === data.tile_id) {
					return {
						...prevSelected,
						tile: {
							...prevSelected.tile,
							...details,
							is_immune: (details as any).is_immune ?? true,
							immunity_expires_at: normalizeUnixSeconds((details as any).immunity_expires_at) ?? (prevSelected.tile as any).immunity_expires_at,
							damage_total: details.damage_total ?? (prevSelected.tile as any).damage_total ?? null,
							defense_contributed: details.defense_contributed ?? (prevSelected.tile as any).defense_contributed ?? null,
							bonus_damage: (details as any).bonus_damage ?? (prevSelected.tile as any).bonus_damage ?? null,
							bonus_heal: (details as any).bonus_heal ?? (prevSelected.tile as any).bonus_heal ?? null,
							current_hp: details.current_hp ?? (prevSelected.tile as any).current_hp ?? null,
						}
					};
				}
				return prevSelected;
			});
		}).catch(err => {
			console.error('❌ [TILE API] Failed to fetch tile details:', err);
		});
		
		// Обновляем туман войны сразу после активации иммунитета (захвата клетки)
		// чтобы показать видимость в радиусе 2 ячеек от новой клетки
		if (!MOCK_MODE) {
			console.log('🌫️ [FOG UPDATE] Starting fog of war update after tile immunity activation');
			fetchFogOfWarMap().then(fogData => {
				console.log('🌫️ [FOG UPDATE] Received fog data:', {
					my_faction_tiles: fogData.my_faction?.tiles?.length || 0,
					my_faction_mines: fogData.my_faction?.mines?.length || 0,
					visible_enemy_factions: fogData.visible_enemy_factions?.length || 0,
					neutral_tiles: fogData.neutral_tiles?.length || 0,
					neutral_mines: fogData.neutral_mines?.length || 0,
				});
				
				const newVisibleTileIds = new Set<string>();
				
				// Добавить тайлы и шахты моей фракции
				if (fogData.my_faction) {
					if (fogData.my_faction.tiles) {
						fogData.my_faction.tiles.forEach((tile: ApiTile) => newVisibleTileIds.add(tile.id));
					}
					if (fogData.my_faction.mines) {
						fogData.my_faction.mines.forEach((mine: ApiMine) => newVisibleTileIds.add(mine.id));
					}
				}
				
				// Добавить видимые тайлы и шахты вражеских фракций
				if (fogData.visible_enemy_factions) {
					fogData.visible_enemy_factions.forEach(faction => {
						getFogFactionTiles(faction).forEach((tile: ApiTile) => newVisibleTileIds.add(tile.id));
						getFogFactionMines(faction).forEach((mine: ApiMine) => newVisibleTileIds.add(mine.id));
					});
				}
				
				// Добавить нейтральные тайлы
				if (fogData.neutral_tiles) {
					fogData.neutral_tiles.forEach(tile => newVisibleTileIds.add(tile.id));
				}
				
				// Добавить нейтральные шахты
				if (fogData.neutral_mines) {
					fogData.neutral_mines.forEach(mine => newVisibleTileIds.add(mine.id));
				}
				
			console.log(`🌫️ [FOG UPDATE] Created new visible set with ${newVisibleTileIds.size} tiles`);
			
			// Обновляем массив tiles/mines данными из fogData:
			// важно НЕ только добавлять новые, но и обновлять существующие (например, damage_total во время иммунитета).
			setTiles(prevTiles => {
				const nowSec = Math.floor(Date.now() / 1000);
				const incomingTiles: ApiTile[] = [];
				// Нормализуем faction_id, т.к. fog-of-war эндпоинт может не прислать его явно.
				if (fogData.my_faction?.tiles) {
					incomingTiles.push(...fogData.my_faction.tiles.map(t => ({ ...t, faction_id: fogData.my_faction!.id })));
				}
				if (fogData.visible_enemy_factions) {
					fogData.visible_enemy_factions.forEach(faction => {
						getFogFactionTiles(faction).forEach(tile => incomingTiles.push({ ...tile, faction_id: faction.id }));
					});
				}
				if (fogData.neutral_tiles) {
					incomingTiles.push(...fogData.neutral_tiles.map(t => ({ ...t, faction_id: null })));
				}

				const incomingById = new Map(incomingTiles.map(t => [t.id, t]));
				const existingIds = new Set(prevTiles.map(t => t.id));

				const updated = prevTiles.map(t => {
					const incoming = incomingById.get(t.id);
					if (!incoming) return t;

					// ВАЖНО: fog-of-war эндпоинт может прислать "урезанные" тайлы без полей иммунитета.
					// Если мы только что получили *_IMMUNITY_ACTIVATED по WS, нельзя затирать is_immune/immunity_expires_at,
					// иначе значок (череп/щит/кубок) мигнет и исчезнет. Снимаем иммунитет либо по WS *_IMMUNITY_EXPIRED,
					// либо когда локальный expires_at уже прошел.
					const prevExpires = (t as any).immunity_expires_at as number | null | undefined;
					const prevImmuneActive =
						(t as any).is_immune === true && (prevExpires == null || prevExpires > nowSec);

					const incomingIsImmune = (incoming as any).is_immune as boolean | undefined;
					const incomingExpires = (incoming as any).immunity_expires_at as number | null | undefined;

					const keepLocalImmunity = prevImmuneActive && incomingIsImmune !== true;

					return {
						...t,
						...incoming,
						is_immune: keepLocalImmunity ? true : (incomingIsImmune ?? (t as any).is_immune),
						immunity_expires_at: keepLocalImmunity ? (prevExpires ?? null) : (incomingExpires ?? prevExpires ?? null),
						// Не даём "смыть" summary-поля, нужные для выбора иконки (trophy/skull/immune) во время иммунитета
						defending_faction_id:
							(incoming as any).defending_faction_id ?? (t as any).defending_faction_id ?? null,
						winning_faction_id: (incoming as any).winning_faction_id ?? (t as any).winning_faction_id ?? null,
						defeated_faction_id: (incoming as any).defeated_faction_id ?? (t as any).defeated_faction_id ?? null,
					} as any;
				});
				const added = incomingTiles.filter(t => !existingIds.has(t.id));
				console.log(`🌫️ [FOG UPDATE] Tiles: updated=${incomingById.size}, added=${added.length}`);
				return added.length > 0 ? [...updated, ...added] : updated;
			});

			setMines(prevMines => {
				const nowSec = Math.floor(Date.now() / 1000);
				const incomingMines: ApiMine[] = [];
				// Нормализуем faction_id, иначе можно потерять владельца шахты и UI не даст защищать.
				if (fogData.my_faction?.mines) {
					incomingMines.push(...fogData.my_faction.mines.map(m => ({ ...m, faction_id: fogData.my_faction!.id })));
				}
				if (fogData.visible_enemy_factions) {
					fogData.visible_enemy_factions.forEach(faction => {
						getFogFactionMines(faction).forEach(mine => incomingMines.push({ ...mine, faction_id: faction.id }));
					});
				}
				if (fogData.neutral_mines) {
					incomingMines.push(...fogData.neutral_mines.map(m => ({ ...m, faction_id: null })));
				}

				const incomingById = new Map(incomingMines.map(m => [m.id, m]));
				const existingIds = new Set(prevMines.map(m => m.id));

				// Сохраняем локально вычисленный is_attackable (в fog-of-war мы его считаем сами).
				const updated = prevMines.map(m => {
					const incoming = incomingById.get(m.id);
					if (!incoming) return m;

					const prevExpires = (m as any).immunity_expires_at as number | null | undefined;
					const prevImmuneActive =
						(m as any).is_immune === true && (prevExpires == null || prevExpires > nowSec);

					const incomingIsImmune = (incoming as any).is_immune as boolean | undefined;
					const incomingExpires = (incoming as any).immunity_expires_at as number | null | undefined;

					const keepLocalImmunity = prevImmuneActive && incomingIsImmune !== true;

					return {
						...m,
						...incoming,
						is_attackable: (m as any).is_attackable,
						is_immune: keepLocalImmunity ? true : (incomingIsImmune ?? (m as any).is_immune),
						immunity_expires_at: keepLocalImmunity ? (prevExpires ?? null) : (incomingExpires ?? prevExpires ?? null),
						defending_faction_id:
							(incoming as any).defending_faction_id ?? (m as any).defending_faction_id ?? null,
						winning_faction_id: (incoming as any).winning_faction_id ?? (m as any).winning_faction_id ?? null,
						defeated_faction_id: (incoming as any).defeated_faction_id ?? (m as any).defeated_faction_id ?? null,
						// Боевой summary может быть урезан в fog-of-war — сохраняем, чтобы UI не мигал нулями
						damage_total: (incoming as any).damage_total ?? (m as any).damage_total ?? null,
						defense_contributed: (incoming as any).defense_contributed ?? (m as any).defense_contributed ?? null,
						bonus_damage: (incoming as any).bonus_damage ?? (m as any).bonus_damage ?? null,
						bonus_heal: (incoming as any).bonus_heal ?? (m as any).bonus_heal ?? null,
						current_hp: (incoming as any).current_hp ?? (m as any).current_hp ?? null,
					} as any;
				});
				const added = incomingMines.filter(m => !existingIds.has(m.id));
				console.log(`🌫️ [FOG UPDATE] Mines: updated=${incomingById.size}, added=${added.length}`);
				return added.length > 0 ? [...updated, ...added] : updated;
			});
			
			console.log(`🌫️ [FOG UPDATE] Calling setVisibleTileIds to trigger re-render`);
			setVisibleTileIds(newVisibleTileIds);
			console.log(`✅ [FOG UPDATE] setVisibleTileIds called successfully`);
			}).catch(error => {
				console.error('❌ [FOG UPDATE] Failed to refresh fog of war after tile capture:', error);
			});
		} else {
			console.log('🌫️ [FOG UPDATE] Skipped - MOCK_MODE is enabled');
		}
	},
	onMineImmunityActivated: (data: any) => {
		console.log('🛡️✅ [MapScreen] Handling MINE_IMMUNITY_ACTIVATED', data);
		if (!data.mine_id) {
			console.warn('⚠️ MINE_IMMUNITY_ACTIVATED notification without mine_id');
			return;
		}
		
		// Update mine state - set immunity
		setMines(prevMines => {
			const key = `mine:${data.mine_id}`;
			const newOwnerFactionId = (data.owner_faction_id ?? data.winning_faction_id ?? null) as string | null;
			const defendingFactionId = (data.defending_faction_id ?? null) as string | null;
			// Highest priority: explicit owner-vs-defender comparison
			if (newOwnerFactionId && defendingFactionId && newOwnerFactionId === defendingFactionId) {
				immunityPublicOutcomeByKeyRef.current[key] = 'defended';
			} else if (data.winning_faction_id == null && defendingFactionId) {
				// Backend may omit winner on successful defense; treat as defended for public/third-party UI.
				immunityPublicOutcomeByKeyRef.current[key] = 'defended';
			} else if (data.defeated_faction_id == null) {
				immunityPublicOutcomeByKeyRef.current[key] = 'captured';
			} else {
				immunityPublicOutcomeByKeyRef.current[key] = 'captured';
			}

			const updatedMines = prevMines.map(m =>
				m.id === data.mine_id
					? {
							...m,
							is_immune: true,
							immunity_expires_at: normalizeUnixSeconds(data.immunity_expires_at),
							defending_faction_id: data.defending_faction_id ?? null,
							winning_faction_id: data.winning_faction_id ?? data.owner_faction_id ?? null,
							defeated_faction_id: data.defeated_faction_id ?? null,
							// Боевой summary для result-модалок (чтобы урон/бафы не были 0 сразу после боя)
							damage_total: data.damage_total ?? (m as any).damage_total ?? null,
							defense_contributed: data.defense_contributed ?? (m as any).defense_contributed ?? null,
							bonus_damage: data.bonus_damage ?? (m as any).bonus_damage ?? null,
							bonus_heal: data.bonus_heal ?? (m as any).bonus_heal ?? null,
							current_hp: data.current_hp ?? (m as any).current_hp ?? null,
						}
					: m
			);
			const ts = normalizeUnixSeconds(data.immunity_expires_at);
			console.log(`✅ [MapScreen] Updated mine ${data.mine_id} immunity: true, expires at ${ts ? new Date(ts * 1000).toLocaleString() : 'null'}`);
			return updatedMines;
		});
		
		// IMPORTANT: Immediately fetch mine details from API to get battle summary (damage_total, bonus_*, etc.)
		// This ensures the immunity modal shows correct data, avoiding race conditions with refs.
		console.log('🔄 [MINE API] Fetching mine details after immunity activation:', data.mine_id);
		fetchMineDetails(data.mine_id).then(details => {
			console.log('✅ [MINE API] Mine details fetched:', {
				mine_id: data.mine_id,
				damage_total: (details as any).damage_total,
				defense_contributed: (details as any).defense_contributed,
				bonus_damage: (details as any).bonus_damage,
				bonus_heal: (details as any).bonus_heal,
				immunity_expires_at: (details as any).immunity_expires_at,
			});
			
			// Update mines state with fresh API data
			setMines(prevMines =>
				prevMines.map(m =>
					m.id === data.mine_id
						? {
								...m,
								...details,
								is_immune: (details as any).is_immune ?? true,
								immunity_expires_at: normalizeUnixSeconds((details as any).immunity_expires_at) ?? m.immunity_expires_at,
								damage_total: (details as any).damage_total ?? (details as any).total_damage ?? (m as any).damage_total ?? null,
								defense_contributed: (details as any).defense_contributed ?? (m as any).defense_contributed ?? null,
								bonus_damage: (details as any).bonus_damage ?? (m as any).bonus_damage ?? null,
								bonus_heal: (details as any).bonus_heal ?? (m as any).bonus_heal ?? null,
								current_hp: (details as any).current_hp ?? (m as any).current_hp ?? null,
							}
						: m
				)
			);
			
			// Update selected.tile if modal is open for this mine
			setSelected(prevSelected => {
				const pseudoTileId = `mine-${data.mine_id}`;
				const matches =
					(prevSelected.mineId && prevSelected.mineId === data.mine_id) ||
					(prevSelected.tile && prevSelected.tile.id === pseudoTileId);
				if (!matches || !prevSelected.tile) return prevSelected;
				
				const normalizedExpires = normalizeUnixSeconds((details as any).immunity_expires_at);
				return {
					...prevSelected,
					mineId: data.mine_id,
					tile: {
						...prevSelected.tile,
						id: pseudoTileId,
						x: details.x,
						y: details.y,
						zone: details.zone,
						level: (details as any).level ?? (prevSelected.tile as any).level ?? 1,
						hp: details.hp,
						defense: details.defense,
						faction_id: details.faction_id,
						is_attackable: (details as any).is_attackable ?? (prevSelected.tile as any).is_attackable,
						is_immune: (details as any).is_immune ?? true,
						immunity_expires_at: normalizedExpires ?? (prevSelected.tile as any).immunity_expires_at,
						defending_faction_id: (details as any).defending_faction_id ?? (prevSelected.tile as any).defending_faction_id ?? null,
						winning_faction_id: (details as any).winning_faction_id ?? (prevSelected.tile as any).winning_faction_id ?? null,
						defeated_faction_id: (details as any).defeated_faction_id ?? (prevSelected.tile as any).defeated_faction_id ?? null,
						damage_total:
							(details as any).damage_total ??
							(details as any).total_damage ??
							(prevSelected.tile as any).damage_total ??
							null,
						defense_contributed: (details as any).defense_contributed ?? (prevSelected.tile as any).defense_contributed ?? null,
						bonus_damage: (details as any).bonus_damage ?? (prevSelected.tile as any).bonus_damage ?? null,
						bonus_heal: (details as any).bonus_heal ?? (prevSelected.tile as any).bonus_heal ?? null,
						current_hp: (details as any).current_hp ?? (prevSelected.tile as any).current_hp ?? null,
					} as any,
				};
			});
		}).catch(err => {
			console.error('❌ [MINE API] Failed to fetch mine details:', err);
		});
		
		// Обновляем туман войны сразу после активации иммунитета шахты (захвата шахты)
		// чтобы показать видимость в радиусе 2 ячеек от новой шахты
		if (!MOCK_MODE) {
			console.log('🌫️ [FOG UPDATE] Starting fog of war update after mine immunity activation');
			fetchFogOfWarMap().then(fogData => {
				console.log('🌫️ [FOG UPDATE] Received fog data:', {
					my_faction_tiles: fogData.my_faction?.tiles?.length || 0,
					my_faction_mines: fogData.my_faction?.mines?.length || 0,
					visible_enemy_factions: fogData.visible_enemy_factions?.length || 0,
					neutral_tiles: fogData.neutral_tiles?.length || 0,
					neutral_mines: fogData.neutral_mines?.length || 0,
				});
				
				const newVisibleTileIds = new Set<string>();
				
				// Добавить тайлы и шахты моей фракции
				if (fogData.my_faction) {
					if (fogData.my_faction.tiles) {
						fogData.my_faction.tiles.forEach((tile: ApiTile) => newVisibleTileIds.add(tile.id));
					}
					if (fogData.my_faction.mines) {
						fogData.my_faction.mines.forEach((mine: ApiMine) => newVisibleTileIds.add(mine.id));
					}
				}
				
				// Добавить видимые тайлы и шахты вражеских фракций
				if (fogData.visible_enemy_factions) {
					fogData.visible_enemy_factions.forEach(faction => {
						getFogFactionTiles(faction).forEach((tile: ApiTile) => newVisibleTileIds.add(tile.id));
						getFogFactionMines(faction).forEach((mine: ApiMine) => newVisibleTileIds.add(mine.id));
					});
				}
				
				// Добавить нейтральные тайлы
				if (fogData.neutral_tiles) {
					fogData.neutral_tiles.forEach(tile => newVisibleTileIds.add(tile.id));
				}
				
				// Добавить нейтральные шахты
				if (fogData.neutral_mines) {
					fogData.neutral_mines.forEach(mine => newVisibleTileIds.add(mine.id));
				}
				
			console.log(`🌫️ [FOG UPDATE] Created new visible set with ${newVisibleTileIds.size} tiles`);
			
			// Обновляем массив tiles/mines данными из fogData:
			// важно НЕ только добавлять новые, но и обновлять существующие (например, damage_total во время иммунитета).
			setTiles(prevTiles => {
				const nowSec = Math.floor(Date.now() / 1000);
				const incomingTiles: ApiTile[] = [];
				// Нормализуем faction_id, т.к. fog-of-war эндпоинт может не прислать его явно.
				if (fogData.my_faction?.tiles) {
					incomingTiles.push(...fogData.my_faction.tiles.map(t => ({ ...t, faction_id: fogData.my_faction!.id })));
				}
				if (fogData.visible_enemy_factions) {
					fogData.visible_enemy_factions.forEach(faction => {
						getFogFactionTiles(faction).forEach(tile => incomingTiles.push({ ...tile, faction_id: faction.id }));
					});
				}
				if (fogData.neutral_tiles) incomingTiles.push(...fogData.neutral_tiles.map(t => ({ ...t, faction_id: null })));

				const incomingById = new Map(incomingTiles.map(t => [t.id, t]));
				const existingIds = new Set(prevTiles.map(t => t.id));

				const updated = prevTiles.map(t => {
					const incoming = incomingById.get(t.id);
					if (!incoming) return t;

					const prevExpires = (t as any).immunity_expires_at as number | null | undefined;
					const prevImmuneActive =
						(t as any).is_immune === true && (prevExpires == null || prevExpires > nowSec);

					const incomingIsImmune = (incoming as any).is_immune as boolean | undefined;
					const incomingExpires = (incoming as any).immunity_expires_at as number | null | undefined;

					const keepLocalImmunity = prevImmuneActive && incomingIsImmune !== true;

					return {
						...t,
						...incoming,
						is_immune: keepLocalImmunity ? true : (incomingIsImmune ?? (t as any).is_immune),
						immunity_expires_at: keepLocalImmunity ? (prevExpires ?? null) : (incomingExpires ?? prevExpires ?? null),
						defending_faction_id:
							(incoming as any).defending_faction_id ?? (t as any).defending_faction_id ?? null,
						winning_faction_id: (incoming as any).winning_faction_id ?? (t as any).winning_faction_id ?? null,
						defeated_faction_id: (incoming as any).defeated_faction_id ?? (t as any).defeated_faction_id ?? null,
					} as any;
				});
				const added = incomingTiles.filter(t => !existingIds.has(t.id));
				console.log(`🌫️ [FOG UPDATE] Tiles: updated=${incomingById.size}, added=${added.length}`);
				return added.length > 0 ? [...updated, ...added] : updated;
			});

			setMines(prevMines => {
				const nowSec = Math.floor(Date.now() / 1000);
				const incomingMines: ApiMine[] = [];
				// Нормализуем faction_id, иначе можно потерять владельца шахты и UI/границы “сотрутся”.
				if (fogData.my_faction?.mines) {
					incomingMines.push(...fogData.my_faction.mines.map(m => ({ ...m, faction_id: fogData.my_faction!.id })));
				}
				if (fogData.visible_enemy_factions) {
					fogData.visible_enemy_factions.forEach(faction => {
						getFogFactionMines(faction).forEach(mine => incomingMines.push({ ...mine, faction_id: faction.id }));
					});
				}
				if (fogData.neutral_mines) incomingMines.push(...fogData.neutral_mines.map(m => ({ ...m, faction_id: null })));

				const incomingById = new Map(incomingMines.map(m => [m.id, m]));
				const existingIds = new Set(prevMines.map(m => m.id));

				// Сохраняем локально вычисленный is_attackable (в fog-of-war мы его считаем сами).
				const updated = prevMines.map(m => {
					const incoming = incomingById.get(m.id);
					if (!incoming) return m;

					const prevExpires = (m as any).immunity_expires_at as number | null | undefined;
					const prevImmuneActive =
						(m as any).is_immune === true && (prevExpires == null || prevExpires > nowSec);

					const incomingIsImmune = (incoming as any).is_immune as boolean | undefined;
					const incomingExpires = (incoming as any).immunity_expires_at as number | null | undefined;

					const keepLocalImmunity = prevImmuneActive && incomingIsImmune !== true;

					return {
						...m,
						...incoming,
						is_attackable: (m as any).is_attackable,
						is_immune: keepLocalImmunity ? true : (incomingIsImmune ?? (m as any).is_immune),
						immunity_expires_at: keepLocalImmunity ? (prevExpires ?? null) : (incomingExpires ?? prevExpires ?? null),
						defending_faction_id:
							(incoming as any).defending_faction_id ?? (m as any).defending_faction_id ?? null,
						winning_faction_id: (incoming as any).winning_faction_id ?? (m as any).winning_faction_id ?? null,
						defeated_faction_id: (incoming as any).defeated_faction_id ?? (m as any).defeated_faction_id ?? null,
						damage_total: (incoming as any).damage_total ?? (m as any).damage_total ?? null,
						defense_contributed: (incoming as any).defense_contributed ?? (m as any).defense_contributed ?? null,
						bonus_damage: (incoming as any).bonus_damage ?? (m as any).bonus_damage ?? null,
						bonus_heal: (incoming as any).bonus_heal ?? (m as any).bonus_heal ?? null,
						current_hp: (incoming as any).current_hp ?? (m as any).current_hp ?? null,
					} as any;
				});
				const added = incomingMines.filter(m => !existingIds.has(m.id));
				console.log(`🌫️ [FOG UPDATE] Mines: updated=${incomingById.size}, added=${added.length}`);
				return added.length > 0 ? [...updated, ...added] : updated;
			});
			
			console.log(`🌫️ [FOG UPDATE] Calling setVisibleTileIds to trigger re-render`);
			setVisibleTileIds(newVisibleTileIds);
			console.log(`✅ [FOG UPDATE] setVisibleTileIds called successfully`);
			}).catch(error => {
				console.error('❌ [FOG UPDATE] Failed to refresh fog of war after mine capture:', error);
			});
		} else {
			console.log('🌫️ [FOG UPDATE] Skipped - MOCK_MODE is enabled');
		}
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
			
			// Обновить состояние клетки - убрать иммунитет
			// ВАЖНО: НЕ очищаем winning_faction_id, defeated_faction_id и другие поля битвы!
			// Они нужны чтобы правильно отображать клетку после иммунитета (иначе обводка пропадет)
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
			
			// Обновить состояние шахты - убрать иммунитет
			// ВАЖНО: НЕ очищаем winning_faction_id, defeated_faction_id и другие поля битвы!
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
		}
		});
		
		// Connect
		ws.connect();
		
		return () => {
			// console.log('🔌 Cleaning up WebSocket connection');
			// Don't disconnect on unmount, keep connection alive for app lifetime
		};
	}, []);

	// Периодическое обновление Fog of War для предотвращения "серых облаков"
	useEffect(() => {
		const FOG_REFRESH_INTERVAL = 30000; // 30 секунд
		
		const refreshFogOfWar = async () => {
			try {
				const fogData = await fetchFogOfWarMap();
				
				// Построить Set видимых тайлов из fog of war response
				const newVisibleTileIds = new Set<string>();
				
			// Добавить тайлы и шахты моей фракции
			let myTilesCount = 0;
			let myMinesCount = 0;
			if (fogData.my_faction) {
				if (fogData.my_faction.tiles) {
					fogData.my_faction.tiles.forEach((tile: ApiTile) => {
						newVisibleTileIds.add(tile.id);
						myTilesCount++;
					});
				}
				if (fogData.my_faction.mines) {
					fogData.my_faction.mines.forEach((mine: ApiMine) => {
						newVisibleTileIds.add(mine.id);
						myMinesCount++;
					});
					console.log('⛏️ [FOG REFRESH] Added my faction mines to visible:', myMinesCount);
				} else {
					console.warn('⚠️ [FOG REFRESH] No mines in my_faction!');
				}
			}
			
			// Добавить видимые тайлы и шахты вражеских фракций
			if (fogData.visible_enemy_factions) {
				fogData.visible_enemy_factions.forEach(faction => {
					getFogFactionTiles(faction).forEach((tile: ApiTile) => newVisibleTileIds.add(tile.id));
					getFogFactionMines(faction).forEach((mine: ApiMine) => newVisibleTileIds.add(mine.id));
				});
			}
			
			// Добавить нейтральные тайлы
			let neutralTilesCount = 0;
			if (fogData.neutral_tiles) {
				fogData.neutral_tiles.forEach(tile => {
					newVisibleTileIds.add(tile.id);
					neutralTilesCount++;
				});
			}
			
			// Добавить нейтральные шахты
			let neutralMinesCount = 0;
			if (fogData.neutral_mines) {
				fogData.neutral_mines.forEach(mine => {
					newVisibleTileIds.add(mine.id);
					neutralMinesCount++;
				});
			}
			
			console.log('🌫️ [FOG REFRESH] Updated visible:', {
				tiles: myTilesCount + neutralTilesCount,
				myMines: myMinesCount,
				neutralMines: neutralMinesCount,
				total: newVisibleTileIds.size
			});
			setVisibleTileIds(newVisibleTileIds);
			} catch (error) {
				console.error('❌ [FOG REFRESH] Failed to refresh fog of war:', error);
			}
		};
		
		const intervalId = setInterval(refreshFogOfWar, FOG_REFRESH_INTERVAL);
		
		return () => clearInterval(intervalId);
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

			// Закрываем модалки фракции при переходе с FACTION на другой экран
			if (
				prevItem === 'FACTION' &&
				newItem !== 'FACTION' &&
				(
					modalType === 'faction_list' ||
					modalType === 'faction_members_list' ||
					modalType === 'remove_player' ||
					modalType === 'promote_player'
				)
			) {
				setModalType('basic');
				setSelected({ tile: null, mineId: undefined });
			}

			// Закрываем другие модальные окна фракции при переключении
			if (
				newItem !== 'FACTION' &&
				(
					modalType === 'faction_list' ||
					modalType === 'faction_members_list' ||
					modalType === 'remove_player' ||
					modalType === 'promote_player'
				)
			) {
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
				setSelected({ tile: { id: 'pseudo', x: 0, y: 0, zone: 'NORTH', level: 1, hp: 100, defense: 0 } as ApiTile });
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

	// Listen for token changes and reload profile
	useEffect(() => {
		const unsubscribe = tokenManager.onTokenChange((newToken) => {
			// console.log(`🔄 Token changed to: ${newToken.name}, reloading profile...`);
			const abort = new AbortController();
			
			// IMPORTANT: при смене токена мы должны:
			// 1) мгновенно скрыть старую карту (иначе будет флеш предыдущего игрока),
			// 2) сбросить map-scoped state, чтобы HexGridCanvas не рендерил старые tiles/visibleTileIds,
			// 3) начать новый цикл загрузки/рендера.
			setStatus('loading');
			setLoaded(0);
			setTotal(100);
			initialRenderCompleteRef.current = false;
			// Останавливаем возможные прогресс-таймеры прошлого рендера
			if (processingIntervalRef.current) {
				clearInterval(processingIntervalRef.current);
				processingIntervalRef.current = null;
			}
			if (renderingIntervalRef.current) {
				clearInterval(renderingIntervalRef.current);
				renderingIntervalRef.current = null;
			}
			// Сбрасываем данные карты (чтобы не показывать "старую" карту даже на 1 кадр)
			setTiles([]);
			setMines([]);
			setEvents([]);
			setFactions([]);
			setVisibleTileIds(new Set());
			setSelected({ tile: null });
			setModalType('basic');
			// Очищаем кеши иммунитета и урона для предотвращения утечки памяти
			setImmunityOutcomeByKey({});
			setPendingReportKeys(new Set());
			setCaptureReportQueue([]);
			setShowCaptureReport(null);
			setTileDamage({});
			pendingBattleResultRef.current = {};
			immunityPublicOutcomeByKeyRef.current = {};

			// Сбрасываем текущую фракцию сразу, иначе карта может успеть отцентрироваться на СТАРОЙ столице.
			setClientFactionId(null);
			localStorage.removeItem('fraction_id');
			// Update current user id when token changes (needed for correct map redraw semantics)
			const nextUserId = extractUserIdFromJwt(newToken.token || (localStorage.getItem('auth_token') || localStorage.getItem('jwt')));
			if (nextUserId) setCurrentUserId(nextUserId);
			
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

			// Reload map-scoped data (Fog of War etc.) so the canvas re-renders for the new user
			setMapReloadKey(k => k + 1);
			
			return () => abort.abort();
		});

		return unsubscribe;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);


	// IMPORTANT (FOG OF WAR):
	// В режиме тумана войны бэк отдаёт НЕ всю карту, а только видимые тайлы.
	// Если вычислять cols/rows по `tiles`, то меняется ORIGIN_X/ORIGIN_Y в hex-трансформации,
	// из-за чего камера "улетает" в рандомные места при смене токена/фракции.
	// Размер карты фиксированный: 50x100 (см. FOG_OF_WAR_IMPLEMENTATION.md).
	const cols = 50;
	const rows = 100;
	const mapTileWidth = 62;
	const mapTileHeight = 41;

	const myCapitalHex = useMyCapitalHex(clientFactionId, factions, tiles);

	// Battle event helper functions
	const getBattleEventForTile = useCallback((tileId: string) => {
		// NOTE: Mine battles historically used two formats for tile_id:
		// - `mine-<mineId>` (preferred)
		// - `<mineId>` (legacy / some API responses)
		// To avoid missing active battles (and opening non-combat modals), we fallback for `mine-` IDs.
		// IMPORTANT: filter by type === 'BATTLE'. A tile can also have TILE_UPGRADE/MINE_UPGRADE events,
		// and if we accidentally take their `end_time`, battle timers (defending/captured) start showing upgrade timers.
		const direct = events.find(event => event.tile_id === tileId && event.type === 'BATTLE') || null;
		if (direct) return direct;
		if (tileId.startsWith('mine-')) {
			const mineId = tileId.slice('mine-'.length);
			return events.find(event => event.tile_id === mineId && event.type === 'BATTLE') || null;
		}
		return null;
	}, [events]);

	const getBattleInteractionType = useCallback((tile: ApiTile, event: ApiEvent | null) => {
		if (!event || !clientFactionId) return null;
		
		if (event.initiator_faction_id === clientFactionId) {
			return 'our_attack' as const;
		} else if (event.defending_faction_id === clientFactionId || tile.faction_id === clientFactionId) {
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
		try {
			// В моковом режиме используем моковый профиль
			if (MOCK_MODE) {
				// console.log('🎮 MOCK_MODE: Using mock user profile');
				const mockProfile = getMockUserProfile();
				setUserProfile(mockProfile);
				// console.log(`✅ Mock profile loaded: ${mockProfile.first_name} (${mockProfile.gold_balance} золота)`);
				return;
			}
			
			// console.log('👤 Loading user profile...');
			const profile = await fetchUserProfile(signal);
			setUserProfile(profile);
			// console.log(`✅ User profile loaded: ${profile.first_name} (${profile.gold_balance} золота)`);
		} catch (error) {
			if (signal?.aborted) return;
			// console.error('❌ Failed to load user profile:', error);
		}
	}, []);


	const handleTileClick = async (x: number, y: number) => {
		// Debug: всегда логируем координаты клика
		console.log(`[MAP CLICK] coords=(${x},${y})`);

		const clickedTile = tiles.find(t => t.x === x && t.y === y);
		if (clickedTile) {
			console.log(
				`[MAP CLICK] tile id=${clickedTile.id} zone=${clickedTile.zone} faction_id=${clickedTile.faction_id ?? 'null'} ocean=${clickedTile.is_ocean ? 'yes' : 'no'}`
			);
		}
		if (clickedTile?.is_ocean) {
			return;
		}
		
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
	
	// First, check if there's a mine at this position (mines have priority over tiles)
	const mine = mines.find(m => m.x === x && m.y === y);
	if (mine) {
		console.log(
			`[MAP CLICK] mine id=${mine.id} type=${mine.type} zone=${mine.zone} faction_id=${mine.faction_id ?? 'null'}`
		);
		// console.log(`🎯 Mine-only position clicked:`);
		// console.log(`  Mine ID: ${mine.id}`);
		// console.log(`  Coordinates: (${mine.x}, ${mine.y})`);
		// console.log(`  Zone: ${mine.zone}`);
		// console.log(`  Mine Type: ${mine.type}`);
		// console.log(`  Mine HP: ${mine.hp}`);
		// console.log(`  Mine Faction ID: ${mine.faction_id}`);
		// console.log(`  Client Faction ID: ${clientFactionId}`);
		
		// Create a pseudo-tile for mine-only positions
		// Carry over cooldowns from the underlying tile (same coords) so mine modals show seconds on the button.
		const underlyingTile = tiles.find(t => t.x === mine.x && t.y === mine.y) as any;
		const attackCd = Math.max(
			0,
			Number((mine as any).attack_cooldown_seconds ?? underlyingTile?.attack_cooldown_seconds ?? 0)
		);
		const defenseCd = Math.max(
			0,
			Number((mine as any).defense_cooldown_seconds ?? underlyingTile?.defense_cooldown_seconds ?? 0)
		);
		let pseudoTile: ApiTile = {
			id: `mine-${mine.id}`,
			x: mine.x,
			y: mine.y,
			zone: mine.zone,
			level: mine.level ?? 1,
			hp: mine.hp,
			defense: mine.defense,
			faction_id: mine.faction_id,
			texture: 0,
			is_attackable: mine.is_attackable,
			is_immune: mine.is_immune,
			immunity_expires_at: mine.immunity_expires_at,
			attack_cooldown_seconds: attackCd,
			defense_cooldown_seconds: defenseCd,
			// Доп. поля для иммунитет-результатов (приходят с бэка, в MapResponse /factions/my/detailed)
			current_hp: (mine as any).current_hp ?? undefined,
			defending_faction_id: (mine as any).defending_faction_id ?? undefined,
			winning_faction_id: (mine as any).winning_faction_id ?? undefined,
			defeated_faction_id: (mine as any).defeated_faction_id ?? undefined,
			damage_total: (mine as any).damage_total ?? undefined,
			defense_contributed: (mine as any).defense_contributed ?? undefined,
			bonus_damage: (mine as any).bonus_damage ?? undefined,
			bonus_heal: (mine as any).bonus_heal ?? undefined,
		};

		// ВАЖНО: Всегда запрашиваем детали шахты чтобы получить актуальный cooldown с сервера
		// Это нужно делать ДО всех проверок (immunity, battle и т.д.) чтобы cooldown был доступен везде
		try {
			const mineDetails = await fetchMineDetails(mine.id);
			const freshAttackCd = Math.max(0, Number((mineDetails as any).attack_cooldown_seconds ?? 0));
			const freshDefenseCd = Math.max(0, Number((mineDetails as any).defense_cooldown_seconds ?? 0));
			pseudoTile = {
				...pseudoTile,
				attack_cooldown_seconds: freshAttackCd,
				defense_cooldown_seconds: freshDefenseCd,
				is_attackable: mineDetails.is_attackable ?? pseudoTile.is_attackable,
				is_immune: mineDetails.is_immune ?? pseudoTile.is_immune,
				immunity_expires_at: mineDetails.immunity_expires_at ?? pseudoTile.immunity_expires_at,
			} as any;
			// ВАЖНО: Синхронизируем mines стейт с cooldown чтобы модалки (captured и т.д.) получали актуальные данные
			setMines(prev => prev.map(m => 
				m.id === mine.id 
					? { 
						...m, 
						attack_cooldown_seconds: freshAttackCd, 
						defense_cooldown_seconds: freshDefenseCd,
						is_attackable: mineDetails.is_attackable,
						is_immune: mineDetails.is_immune,
					} as any
					: m
			));
			console.log(`✅ Mine details fetched: attack_cooldown=${freshAttackCd}s, defense_cooldown=${freshDefenseCd}s`);
		} catch (error) {
			console.error('❌ Failed to fetch mine details for cooldown:', error);
			// Продолжаем с имеющимися данными
		}

		// Если шахта под иммунитетом — показываем result-модалку ПО КЛИКУ (victory/defeat).
		if (pseudoTile.is_immune) {
			const myFactionId = clientFactionId;

			// Always refresh mine snapshot before opening immunity modals (timer + summary).
			// This avoids 0 damage/bonus and stale immunity_expires_at immediately after transition.
			const freshMine = await refreshMineSnapshotForImmunity(mine.id, { preferNonZeroSummary: true });
			if (freshMine) {
				pseudoTile = {
					...pseudoTile,
					is_immune: (freshMine as any).is_immune ?? (pseudoTile as any).is_immune,
					immunity_expires_at: (freshMine as any).immunity_expires_at ?? (pseudoTile as any).immunity_expires_at,
					defending_faction_id: (freshMine as any).defending_faction_id ?? (pseudoTile as any).defending_faction_id,
					winning_faction_id: (freshMine as any).winning_faction_id ?? (pseudoTile as any).winning_faction_id,
					defeated_faction_id: (freshMine as any).defeated_faction_id ?? (pseudoTile as any).defeated_faction_id,
					damage_total:
						(freshMine as any).damage_total ??
						(freshMine as any).total_damage ??
						(pseudoTile as any).damage_total,
					defense_contributed: (freshMine as any).defense_contributed ?? (pseudoTile as any).defense_contributed,
					bonus_damage: (freshMine as any).bonus_damage ?? (pseudoTile as any).bonus_damage,
					bonus_heal: (freshMine as any).bonus_heal ?? (pseudoTile as any).bonus_heal,
					current_hp: (freshMine as any).current_hp ?? (pseudoTile as any).current_hp,
				} as any;
			}

			const defendingFactionId = (pseudoTile as any).defending_faction_id as string | undefined;
			const winningFactionId = (pseudoTile as any).winning_faction_id as string | undefined;
			const defeatedFactionId = (pseudoTile as any).defeated_faction_id as string | undefined;

			const isWinner = !!myFactionId && winningFactionId === myFactionId;
			const isLoser = !!myFactionId && defeatedFactionId === myFactionId;

			// Third party (or user without faction): show public immunity modal.
			if (!isWinner && !isLoser) {
				const key = `mine:${mine.id}`;
				const publicModal = getPublicImmunityModalType(key, pseudoTile);
				setSelected({ tile: pseudoTile, mineId: mine.id });
				setModalType(publicModal);
				return;
			}

			const pendingKey = `mine:${mine.id}`;
			const pendingModal = getMyOutcomeModalTypeFromPending(pendingKey);
			// Если defeated_faction_id == null — это захват нейтралки (нет проигравшего защитника),
			// значит мы точно НЕ "defender" и должны показывать capture_* модалки.
			const isNeutralCapture = defeatedFactionId == null;
			const isDefender = !isNeutralCapture && !!defendingFactionId && defendingFactionId === myFactionId;
			const nextModalType: ModalType =
				pendingModal ??
				(isWinner
					? (isDefender ? 'defend_victory' : 'capture_victory')
					: (isDefender ? 'defend_defeat' : 'capture_defeat'));

			setSelected({ tile: pseudoTile, mineId: mine.id });
			setModalType(nextModalType);
			return;
		}
		
		// Проверяем, есть ли активное событие BATTLE (атаки) на эту шахту
		let battleEvent = getBattleEventForTile(pseudoTile.id);
		if (battleEvent && battleEvent.type === 'BATTLE') {
			// Если это бой "третьей стороны" — принудительно блокируем кнопку атаки в модалке,
			// даже если в общем стейте is_attackable еще true (например, событие пришло из /events, а не из WS).
			const myFactionId = clientFactionId;
			const defenderId = battleEvent.defending_faction_id ?? mine.faction_id ?? null;
			const isThirdPartyBattle =
				!!myFactionId &&
				battleEvent.initiator_faction_id !== myFactionId &&
				defenderId !== myFactionId;
			if (isThirdPartyBattle) {
				pseudoTile = { ...pseudoTile, is_attackable: false };
			}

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

		// Fallback: если BATTLE-ивент не найден, но шахта наша — все равно проверяем /combat,
		// иначе во время защиты может открыться обычная модалка шахты (mine_info/upgrade).
		if (mine.faction_id === clientFactionId) {
			try {
				const status = await getMineCombatStatus(mine.id);
				if (status?.is_active) {
					console.log('  -> Active mine battle detected via /combat, opening DEFENDING modal.');
					setCombatStatus(status);
					const pseudoTileId = `mine-${mine.id}`;
					setTileDamage(prev => ({ ...prev, [pseudoTileId]: status.current_hp }));
					setSelected({ tile: pseudoTile, mineId: mine.id });
					setModalType('defending');
					return;
				}
			} catch (error) {
				// Не блокируем UX — просто продолжаем открывать обычные модалки
				console.error('❌ Failed to fetch combat status for own mine fallback:', error);
			}
		}
		
	// Check if mine belongs to client's faction
	console.log('🔍 [MINE DEBUG] Checking mine ownership:', {
		mine_faction_id: mine.faction_id,
		mine_faction_id_type: typeof mine.faction_id,
		clientFactionId,
		clientFactionId_type: typeof clientFactionId,
		are_equal: mine.faction_id === clientFactionId,
		are_equal_strict: mine.faction_id === clientFactionId,
		mine_id: mine.id,
		mine_coords: `(${mine.x}, ${mine.y})`,
		mine_type: mine.type,
		mine: mine,
	});
	if (mine.faction_id === clientFactionId) {
		console.log('  -> Own faction mine, checking for active MINE_UPGRADE event...');
		
		// Проверяем, есть ли активное событие MINE_UPGRADE для этой шахты
		// Событие приходит с tile_id равным mine.id (без префикса "mine-")
		const upgradeEvent = events.find(e => e.tile_id === mine.id && e.type === 'MINE_UPGRADE');
		
		if (upgradeEvent) {
			// console.log('  -> Active MINE_UPGRADE event found, fetching upgrade status...');
			
			// Запрашиваем актуальную информацию об улучшении шахты
			try {
				const status = await getMineUpgradeStatus(mine.id);
				if (!status) {
					openPendingMineDonation(pseudoTile, mine);
				} else {
					setUpgradeStatus(status as any); // Cast to any since Donation modal expects TileUpgradeStatus or MineUpgradeStatus
					setMineDonationAwaitingInit(false);
					setModalType('donation'); // Открываем модальное окно Donation с реальными данными
				}
			} catch (error) {
				console.error('❌ Failed to fetch mine upgrade status:', error);
				openPendingMineDonation(pseudoTile, mine);
			}
		} else {
			// console.log('  -> No active MINE_UPGRADE event, opening DONATION modal with placeholder data.');
			openPendingMineDonation(pseudoTile, mine);
		}
		setSelected({ tile: pseudoTile, mineId: mine.id });
		} else {
			// console.log('  -> Enemy faction mine (or neutral), opening CAPTURE modal with real data.');
			// Для всех показываем AbleToCapture с реальными данными
			// (cooldown уже получен выше через fetchMineDetails)
			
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
	
	// If no mine found, check if there's a tile at this position
	const tile = tiles.find(t => t.x === x && t.y === y);
	if (tile) {
		lastRealTileIdRef.current = tile.id;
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
								attack_cooldown_seconds: (tileDetails as any).attack_cooldown_seconds ?? null,
								defense_cooldown_seconds: (tileDetails as any).defense_cooldown_seconds ?? null,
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
			is_attackable: effectiveTile.is_attackable,
			is_immune: effectiveTile.is_immune,
			immunity_expires_at: effectiveTile.immunity_expires_at,
		});

		// Если клетка под иммунитетом — показываем result-модалку ПО КЛИКУ.
		// ВАЖНО: теперь summary может прийти прямо из `/api/game/map`, поэтому используем его как fallback,
		// даже если `fetchTileDetails` не удался.
		if (effectiveTile.is_immune) {
			// Требование: перед открытием модалки иммунитета обязательно дергаем tiles/{tile_id},
			// чтобы не показывать 0 damage / 0 bonus из урезанных данных карты.
			let tileForImmunityModal: ApiTile = effectiveTile;
			if (!tileDetails) {
				try {
					const details = await fetchTileDetails(tile.id);
					tileForImmunityModal = { ...effectiveTile, ...details };
					// синхроним общий стейт (минимально), чтобы дальше было консистентно
					setTiles(prev =>
						prev.map(t =>
							t.id === tile.id
								? {
										...t,
										...details,
										bonus_damage: (details as any).bonus_damage ?? (t as any).bonus_damage ?? null,
										bonus_heal: (details as any).bonus_heal ?? (t as any).bonus_heal ?? null,
										defeated_faction_id: (details as any).defeated_faction_id ?? (t as any).defeated_faction_id ?? null,
									}
								: t
						)
					);
				} catch (e) {
					// если упало — не блокируем UX, но модалка откроется с best-effort данными
				}
			}
			const myFactionId = clientFactionId;
			const defendingFactionId = (tileForImmunityModal as any).defending_faction_id;
			const winningFactionId = (tileForImmunityModal as any).winning_faction_id;
			const defeatedFactionId = (tileForImmunityModal as any).defeated_faction_id as string | undefined;

			const isWinner = !!myFactionId && winningFactionId === myFactionId;
			const isLoser = !!myFactionId && defeatedFactionId === myFactionId;

			// Third party (or user without faction): show public immunity modal.
			if (!isWinner && !isLoser) {
				const key = `tile:${tileForImmunityModal.id}`;
				const publicModal = getPublicImmunityModalType(key, tileForImmunityModal);
				setSelected({ tile: tileForImmunityModal, mineId: undefined });
				setModalType(publicModal);
				return;
			}

			// Our outcome: show victory/defeat modal.
			// If defeated_faction_id == null — this is neutral capture (no losing defender).
			const isNeutralCapture = defeatedFactionId == null;
			const isDefender = !isNeutralCapture && !!defendingFactionId && defendingFactionId === myFactionId;

			const pendingKey = `tile:${tileForImmunityModal.id}`;
			const pendingModal = getMyOutcomeModalTypeFromPending(pendingKey);
			const nextModalType: ModalType =
				pendingModal ??
				(isWinner
					? (isDefender ? 'defend_victory' : 'capture_victory')
					: (isDefender ? 'defend_defeat' : 'capture_defeat'));

			setSelected({ tile: tileForImmunityModal, mineId: undefined });
			setModalType(nextModalType);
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
			// Если это бой "третьей стороны" — принудительно блокируем кнопку атаки в модалке,
			// даже если в общем стейте is_attackable еще true (например, событие пришло из /events, а не из WS).
			const myFactionId = clientFactionId;
			const defenderId = battleEvent.defending_faction_id ?? tile.faction_id ?? null;
			const isThirdPartyBattle =
				!!myFactionId &&
				battleEvent.initiator_faction_id !== myFactionId &&
				defenderId !== myFactionId;
			const tileForBattleModal = isThirdPartyBattle ? { ...tile, is_attackable: false } : tile;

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
				setSelected({ tile: tileForBattleModal, mineId: undefined });
				setModalType('captured');
				return;
			}
			// Если нас атакуют (мы защищаемся)
			if (tile.faction_id === clientFactionId) {
				// console.log('  -> Active battle event found where we are defending, opening DEFENDING modal.');
				setSelected({ tile: tileForBattleModal, mineId: undefined });
				setModalType('defending');
				return;
			}
		}

		// Проверяем, является ли этот тайл столицей (любой фракции)
		const isCapital = factions.some(faction => faction.capital_tile_id === tile.id);
		// console.log(`  -> Checking if capital: ${isCapital}`);

		if (tile.faction_id === null) {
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
		} else if (isCapital && tile.faction_id === clientFactionId) {
			// console.log('  -> OWN CAPITAL tile, opening FACTION modal.');
			// Сохраняем ID фракции столицы для передачи в модал
			setSelected({ tile, mineId: undefined, capitalFactionId: tile.faction_id });
			setModalType('faction');
			return; // Выходим раньше, чтобы избежать перезаписи selected
		} else if (tile.faction_id === clientFactionId) {
			// console.log('  -> Own faction tile (not capital), checking for active TILE_UPGRADE event...');
			
			// Проверяем, есть ли активное событие TILE_UPGRADE для этого тайла
			const upgradeEvent = events.find(e => e.tile_id === tile.id && e.type === 'TILE_UPGRADE');
			
			if (upgradeEvent) {
				// console.log('  -> Active TILE_UPGRADE event found, fetching upgrade status...');
				
				// Запрашиваем актуальную информацию об улучшении
				try {
					const status = await getTileUpgradeStatus(tile.id);
					if (!status) {
						openPendingTileDonation(tile);
					} else {
						setUpgradeStatus(status);
						setTileDonationAwaitingInit(false);
						setModalType('donation'); // Открываем модальное окно Donation с реальными данными
					}
				} catch (error) {
					console.error('❌ Failed to fetch upgrade status:', error);
					setTileDonationAwaitingInit(false);
					setModalType('donation'); // Открываем модальное окно даже если запрос не удался
				}
			} else {
				// console.log('  -> No active TILE_UPGRADE event, opening DONATION modal with placeholder data.');
				openPendingTileDonation(tile);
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

		// В режиме active BATTLE + "третья сторона" передаем в модалку tile с is_attackable=false,
		// чтобы кнопка точно была заблокирована.
		const activeBattleEvent = getBattleEventForTile(tile.id);
		if (activeBattleEvent && activeBattleEvent.type === 'BATTLE') {
			const myFactionId = clientFactionId;
			const defenderId = activeBattleEvent.defending_faction_id ?? tile.faction_id ?? null;
			const isThirdPartyBattle =
				!!myFactionId &&
				activeBattleEvent.initiator_faction_id !== myFactionId &&
				defenderId !== myFactionId;
			setSelected({ tile: isThirdPartyBattle ? { ...tile, is_attackable: false } : tile, mineId: undefined });
		} else {
			setSelected({ tile, mineId: undefined });
		}
		return;
	}
		
	// console.log(`❌ No tile or mine found at coordinates (${x}, ${y})`);
};

	const [tileDamage, setTileDamage] = useState<Record<string, number>>({});
	const lastRealTileIdRef = useRef<string | null>(null);

	// Обрезка tileDamage при обновлении tiles/mines — только ключи для существующих объектов
	useEffect(() => {
		const validTileIds = new Set(tiles.map(t => t.id));
		const validMineIds = new Set(mines.map(m => m.id));
		setTileDamage(prev => {
			let changed = false;
			const next = { ...prev };
			for (const key of Object.keys(next)) {
				const isMine = key.startsWith('mine-');
				const id = isMine ? key.slice(5) : key;
				const isValid = isMine ? validMineIds.has(id) : validTileIds.has(id);
				if (!isValid) {
					delete next[key];
					changed = true;
				}
			}
			return changed ? next : prev;
		});
	}, [tiles, mines]);

	const refreshTileDetailsAndSync = useCallback(async (tileId: string) => {
		try {
			const details = await fetchTileDetails(tileId);
			// Синхроним состояние тайла в общем стейте (минимально)
			setTiles(prev =>
				prev.map(t =>
					t.id === tileId
						? {
								...t,
								is_attackable: details.is_attackable,
								is_immune: details.is_immune,
								immunity_expires_at: details.immunity_expires_at,
								hp: details.hp,
								attack_cooldown_seconds: (details as any).attack_cooldown_seconds ?? null,
								defense_cooldown_seconds: (details as any).defense_cooldown_seconds ?? null,
								// боевые summary-поля
								current_hp: details.current_hp,
								defending_faction_id: details.defending_faction_id ?? null,
								winning_faction_id: details.winning_faction_id ?? null,
								defeated_faction_id: (details as any).defeated_faction_id ?? null,
								damage_total: details.damage_total,
								defense_contributed: details.defense_contributed,
								bonus_damage: (details as any).bonus_damage ?? null,
								bonus_heal: (details as any).bonus_heal ?? null,
							}
						: t
				)
			);
		} catch {
			// не блокируем UX
		}
	}, []);

	const handleCapture = async (tile: ApiTile) => {
		try {
			const cd = Math.max(0, Number((tile as any).attack_cooldown_seconds ?? 0));
			if (cd > 0) {
				setNotification({ text: t('notifications/map/attack_cooldown', { seconds: cd }), palette: 'red' });
				return;
			}
			// console.log(`🎯 Handling capture for tile: ${tile.id}`);
			// console.log(`🔍 selected.mineId: ${selected.mineId}`);
			
			// Determine if we're attacking a mine or a tile
			const isMine = selected.mineId !== undefined;
			const targetId = isMine ? selected.mineId! : tile.id;
			
			// console.log(`⚔️ Attacking ${isMine ? 'MINE' : 'TILE'}: ${targetId}`);
			
			// Use appropriate attack function
			const response = isMine ? await attackMine(targetId) : await attackTile(targetId);

			// Сразу запускаем локальный КД на тайле (60с), чтобы таймер пошёл моментально,
			// затем синхроним точное значение через tile-details.
			const tileIdForCooldown = isMine ? lastRealTileIdRef.current : targetId;
			if (tileIdForCooldown) {
				setTiles(prev => prev.map(t => (t.id === tileIdForCooldown ? { ...t, attack_cooldown_seconds: 60 } : t)));
				void refreshTileDetailsAndSync(tileIdForCooldown);
			}
			// Для шахт также обновляем mines стейт с cooldown
			if (isMine) {
				setMines(prev => prev.map(m => (m.id === targetId ? { ...m, attack_cooldown_seconds: 60 } as any : m)));
			}
			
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
			
			// Показываем уведомление об успешной атаке (текст из локализации, урон из ответа бэка)
			const damageDealt = response.total_damage || 0;
			setNotification({
				text: t('notifications/map/attack_success').replace('{damage}', String(damageDealt)),
				palette: 'green'
			});
			
			// Обновляем selected.tile с cooldown чтобы модалка captured сразу показала таймер
			setSelected(prev => ({
				...prev,
				tile: prev.tile ? { ...prev.tile, attack_cooldown_seconds: 60 } as any : null
			}));
			
			// Переключаем модальное окно сразу - уведомление покажется в captured modal
			setModalType('captured');
		} catch (error: any) {
			console.error(`Failed to capture ${selected.mineId ? 'mine' : 'tile'}:`, error);
			
			// Показываем уведомление об ошибке
			// Остаёмся в том же модальном окне
			let errorText = t('notifications/map/attack_failed');
			if (error instanceof AlreadyInBattleError) {
				errorText = t('notifications/map/already_in_battle');
			}
			
			setNotification({
				text: errorText,
				palette: 'red'
			});
		}
	};

	const handleDefend = async (tile: ApiTile) => {
		try {
			const cd = Math.max(0, Number((tile as any).defense_cooldown_seconds ?? 0));
			if (cd > 0) {
				setNotification({ text: t('notifications/map/defense_cooldown', { seconds: cd }), palette: 'red' });
				return;
			}
			// console.log(`🛡️ Handling defend for tile: ${tile.id}`);
			// console.log(`🔍 selected.mineId: ${selected.mineId}`);
			
			// Determine if we're defending a mine or a tile
			const isMine = selected.mineId !== undefined;
			const targetId = isMine ? selected.mineId! : tile.id;
			
			// console.log(`🛡️ Defending ${isMine ? 'MINE' : 'TILE'}: ${targetId}`);
			
			// Use appropriate defend function
			const response = isMine ? await defendMine(targetId) : await defendTile(targetId);

			// Сразу запускаем локальный КД на тайле (60с), затем синхроним через tile-details.
			const tileIdForCooldown = isMine ? lastRealTileIdRef.current : targetId;
			if (tileIdForCooldown) {
				setTiles(prev => prev.map(t => (t.id === tileIdForCooldown ? { ...t, defense_cooldown_seconds: 60 } : t)));
				void refreshTileDetailsAndSync(tileIdForCooldown);
			}
			// Для шахт также обновляем mines стейт с cooldown
			if (isMine) {
				setMines(prev => prev.map(m => (m.id === targetId ? { ...m, defense_cooldown_seconds: 60 } as any : m)));
			}
			
			// console.log(`✅ ${isMine ? 'Mine' : 'Tile'} defend successful:`, response);

			// ВАЖНО: НЕ делаем оптимистичный +heal_amount в defense по клику,
			// иначе будет двойной инкремент: (кнопка) + (WS *_DEFENDED).
			// Единственный источник правды для defense/current_hp — WS события.
			const healAmount = Number(response.heal_amount ?? 0);
			
			// Показываем уведомление об успешной защите (текст из локализации, HP из ответа бэка)
			setNotification({
				text: t('notifications/map/defense_success').replace('{amount}', String(healAmount)),
				palette: 'green'
			});
			
			// НЕ закрываем модальное окно - пользователь увидит уведомление и закроет сам
		} catch (error: any) {
			console.error(`Failed to defend ${selected.mineId ? 'mine' : 'tile'}:`, error);
			
			// Показываем уведомление об ошибке
			let errorText = t('notifications/map/defense_failed');
			if (error instanceof AlreadyInBattleError) {
				errorText = t('notifications/map/already_in_defense');
			}
			
			setNotification({
				text: errorText,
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

	// Callback для завершения отрисовки (мемоизирован чтобы не вызывать ре-рендер)
	const handleRenderComplete = useCallback(() => {
		// Переключаем статус на ready только после первой полной отрисовки карты
		if (!initialRenderCompleteRef.current) {
			console.log('🎨 [MapScreen] Initial render complete, switching to ready');
			
			// Останавливаем анимацию рендеринга если она ещё идёт
			if (renderingIntervalRef.current) {
				clearInterval(renderingIntervalRef.current);
				renderingIntervalRef.current = null;
			}
			
			// Устанавливаем прогресс на 100% - карта полностью отрисована!
			setLoaded(100);
			
			setStatus('ready');
			lastReadyMapReloadKeyRef.current = mapReloadKeyRef.current;
			initialRenderCompleteRef.current = true;
			// Используем setTimeout чтобы лог был после state update
			setTimeout(() => {
				console.log('✅ [MapScreen] Status changed to ready, Loading screen should hide now');
			}, 0);
		} else {
			console.log('⏭️ [MapScreen] Render complete called again, but already marked as complete');
		}
	}, []); // Пустые зависимости - функция создается один раз

	if (status === 'error') return <ErrorView message={error} onRetry={() => window.location.reload()} />;

	const syncFogMosaicBackground = useCallback(() => {
		const canvas = fogCanvasRef.current;
		const img = fogImageRef.current;
		if (!canvas || !img) return;

		// DPR для чёткого рендера на мобильных (Retina/HiDPI)
		const dpr = Math.max(1, window.devicePixelRatio || 1);

		// Подгоняем размер canvas под layout-размер хоста, умножая на DPR для native resolution.
		// Используем clientWidth/clientHeight вместо getBoundingClientRect(), чтобы во время
		// pinch-жестов в mobile WebView не ловить визуальные колебания visual viewport.
		// CSS-размер задаём явно в пикселях — иначе большой canvas.width (DPR * CSS) растягивает
		// элемент на мобильных браузерах вместо того чтобы слушаться position: absolute; inset: 0.
		const host = fogBackgroundHostRef.current;
		if (host) {
			const hw = host.clientWidth;
			const hh = host.clientHeight;
			const W = Math.round(hw * dpr) || canvas.width;
			const H = Math.round(hh * dpr) || canvas.height;
			if (canvas.width !== W) canvas.width = W;
			if (canvas.height !== H) canvas.height = H;
			canvas.style.width  = `${Math.round(hw)}px`;
			canvas.style.height = `${Math.round(hh)}px`;
		}

		const { width, height } = canvas;
		if (!width || !height) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		// Масштабируем ctx, чтобы все координаты ниже оставались в CSS-пикселях
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

		const pending = fogBackgroundPendingViewportRef.current;
		// L и T берём из кэша, который обновляется ТОЛЬКО при mount/resize,
		// а не на каждый RAF. Это критично на iOS/Android: getBoundingClientRect()
		// для position:fixed элементов может колебаться во время pinch-жеста
		// (visual viewport vs layout viewport), вызывая дрейф плиток.
		const { L, T } = fogCanvasOffsetRef.current;

		// CSS-размеры холста для расчётов (без DPR)
		const cssWidth = (width / dpr);
		const cssHeight = (height / dpr);

		const step = Math.max(1, FOG_BG_TILE_SIZE * pending.scale);

	// Фаза мозаики: откуда начинаются «номинальные» позиции плиток на экране
	const phaseX = ((L - pending.x) % step + step) % step;
	const phaseY = ((T - pending.y) % step + step) % step;
	const firstX = phaseX - step;
	const firstY = phaseY - step;

	// Очищаем в CSS-пикселях (ctx уже масштабирован через setTransform)
	ctx.clearRect(0, 0, cssWidth, cssHeight);

	// Рисуем плитки встык: без overlap, blur и fade по краям.
	// Важно: при дробном scale обычный drawImage(..., step, step) даёт субпиксельные швы.
	// Поэтому округляем не размер каждой плитки отдельно, а её левую/правую границы:
	// тогда соседние тайлы делят одну и ту же границу и промежутков не возникает.
	for (let ty = firstY; ty <= cssHeight; ty += step) {
		const y0 = Math.round(ty);
		const y1 = Math.round(ty + step);
		const drawH = y1 - y0;
		if (drawH <= 0) continue;
		for (let tx = firstX; tx <= cssWidth; tx += step) {
			const x0 = Math.round(tx);
			const x1 = Math.round(tx + step);
			const drawW = x1 - x0;
			if (drawW <= 0) continue;
			ctx.drawImage(img, x0, y0, drawW, drawH);
		}
	}
}, []);

	const handleViewportChange = useCallback((viewport: { x: number; y: number; scale: number }) => {
		setMapViewport(viewport);
		fogBackgroundPendingViewportRef.current = viewport;
		syncFogMosaicBackground();
	}, [syncFogMosaicBackground]);

	// Загружаем fogbg.webp один раз и перерисовываем canvas
	useEffect(() => {
		const img = new Image();
		img.src = fogBgImage;
		img.onload = () => {
			fogImageRef.current = img;
			// Обновляем кэш смещения и рисуем (вызывается до ResizeObserver-эффекта,
			// поэтому обновляем offset здесь на случай если изображение загрузилось раньше)
			const hostR = fogBackgroundHostRef.current?.getBoundingClientRect();
			const wrapR = mapCanvasWrapRef.current?.getBoundingClientRect();
			fogCanvasOffsetRef.current = {
				L: (wrapR?.left ?? 0) - (hostR?.left ?? 0),
				T: (wrapR?.top  ?? 0) - (hostR?.top  ?? 0),
			};
			syncFogMosaicBackground();
		};
	}, [syncFogMosaicBackground]);

	// Обновляем кэш смещения (L, T) и перерисовываем fog при изменении размеров / layout
	useEffect(() => {
		const updateOffset = () => {
			const hostR = fogBackgroundHostRef.current?.getBoundingClientRect();
			const wrapR = mapCanvasWrapRef.current?.getBoundingClientRect();
			fogCanvasOffsetRef.current = {
				L: (wrapR?.left ?? 0) - (hostR?.left ?? 0),
				T: (wrapR?.top  ?? 0) - (hostR?.top  ?? 0),
			};
		};

		const wrap = mapCanvasWrapRef.current;
		if (!wrap) return;

		const onResize = () => { updateOffset(); syncFogMosaicBackground(); };
		const ro = new ResizeObserver(onResize);
		ro.observe(wrap);
		window.addEventListener('resize', onResize);

		// Инициализация при mount
		updateOffset();
		syncFogMosaicBackground();

		return () => {
			ro.disconnect();
			window.removeEventListener('resize', onResize);
		};
	}, [syncFogMosaicBackground]);
	
	// Keep the map canvas mounted to avoid flashing the background and reinitializing WebGL
	// when switching between tabs/screens.
	const isMapVisible = currentScreen === 'MAP' && !showChat;

	// Fallback for MVP avatar in victory modals:
	// if selected tile doesn't carry top_* fields yet (stale WS/state), fetch fresh details and merge.
	useEffect(() => {
		if (!selected.tile) return;
		if (modalType !== 'capture_victory' && modalType !== 'defend_victory') return;

		const hasTopAttack = Boolean((selected.tile as any).top_attack_player_photo_url);
		const hasTopDefense = Boolean((selected.tile as any).top_defense_player_photo_url);
		const hasRequiredMvp =
			modalType === 'capture_victory'
				? hasTopAttack
				: hasTopDefense;
		if (hasRequiredMvp) return;

		let cancelled = false;
		const currentTileId = selected.tile.id;
		const currentMineId = selected.mineId;

		(async () => {
			try {
				const details = currentMineId
					? await fetchMineDetails(currentMineId)
					: await fetchTileDetails(currentTileId);
				if (cancelled) return;

				setSelected((prev) => {
					if (!prev.tile) return prev;
					// Ignore stale async response if selection changed while request was in flight.
					if (prev.tile.id !== currentTileId || prev.mineId !== currentMineId) return prev;
					return {
						...prev,
						tile: {
							...prev.tile,
							top_attack_player_name: (details as any).top_attack_player_name ?? (prev.tile as any).top_attack_player_name ?? null,
							top_attack_player_photo_url: (details as any).top_attack_player_photo_url ?? (prev.tile as any).top_attack_player_photo_url ?? null,
							top_defense_player_name: (details as any).top_defense_player_name ?? (prev.tile as any).top_defense_player_name ?? null,
							top_defense_player_photo_url: (details as any).top_defense_player_photo_url ?? (prev.tile as any).top_defense_player_photo_url ?? null,
						} as ApiTile,
					};
				});
			} catch (error) {
				console.error('❌ Failed to load MVP data for victory modal:', error);
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [modalType, selected.tile, selected.mineId]);

	return (
		<div
			ref={fogBackgroundHostRef}
			style={{
				position: 'relative',
				height: 'calc(var(--vh, 1vh) * 100)',
				overflow: 'hidden',
				overscrollBehavior: 'contain',
			}}
		>
			{/* Мозаика тумана: canvas с перекрытием плиток на FOG_MOSAIC_OVERLAP_PX со всех сторон */}
		<canvas
			ref={fogCanvasRef}
			aria-hidden
			style={{
				position: 'absolute',
				inset: 0,
				zIndex: 0,
				pointerEvents: 'none',
				display: 'block',
				// width/height выставляются явно в syncFogMosaicBackground (CSS px),
				// чтобы большой canvas.width (DPR * CSS px) не растягивал элемент на мобильных
			}}
		/>
			{/* Loading поверх всего пока карта инициализируется */}
			{currentScreen === 'MAP' && (status === 'loading' || status === 'idle') && (
				<div style={{ position: 'fixed', inset: 0, zIndex: 10000 }}>
					<Loading loaded={loaded} total={total} />
				</div>
			)}
			{/* Token Switcher (DEV only) */}
			{/* {DevTokenSwitcher && (
				<Suspense fallback={null}> */}
					<TokenSwitcher onTokenChange={() => {
						// Profile will be reloaded by the tokenManager.onTokenChange listener
						// console.log('🔄 TokenSwitcher: Token changed, profile will be reloaded');
					}} />
			{/* // 	</Suspense> */}
			{/* // )} */}
			
		{/* Keep map mounted; just hide/disable it when not on MAP */}
		<div style={{
			position: 'fixed',
			inset: 0,
			opacity: isMapVisible ? 1 : 0,
			pointerEvents: isMapVisible ? 'auto' : 'none',
			// Ensure map stays behind modals/menus when hidden
			zIndex: 1,
		}}>
			{/* Header (Figma-like Navigation bar) */}
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				zIndex: 26,
				opacity: isMapVisible ? 1 : 0,
				pointerEvents: isMapVisible ? 'auto' : 'none',
			}}>
				<TopBar
					goldBalance={userProfile?.gold_balance || 0}
					username={userProfile?.first_name || 'Player'}
					level={userProfile?.level || 1}
					experience={userProfile?.experience ?? 0}
					avatarUrl={userProfile?.photo_url}
					attack={userProfile?.attack || 0}
					defense={userProfile?.defense || 0}
					tutorialCompleted={userProfile?.tutorial_completed}
					onTutorialCompleted={() => {
						setUserProfile(prevProfile =>
							prevProfile ? { ...prevProfile, tutorial_completed: true } : prevProfile
						);
					}}
					onOpenSeasonalPrize={() => setCurrentScreen('SEASONAL_PRIZE')}
					onOpenSeason7={() => setShowSeason7Modal(true)}
					menuRef={menuRef}
					onToggleMenu={() => { setCurrentScreen('FACTION'); }}
					onToggleFogShader={() => setFogShaderEnabled((v) => !v)}
					isFogShaderEnabled={fogShaderEnabled}
				/>
			</div>

			<div
				ref={mapCanvasWrapRef}
				style={{
					position: 'fixed',
					left: 0,
					right: 0,
					top: MAP_SCREEN_CANVAS_TOP,
					bottom: MAP_SCREEN_CANVAS_BOTTOM,
					zIndex: 1,
					overflow: 'hidden',
				}}
			>
			<HexGridCanvas
			key={mapReloadKey}
			cols={cols}
			rows={rows}
			tileWidth={mapTileWidth}
			tileHeight={mapTileHeight}
			className="map-svg"
			apiTiles={tiles}
			onTileClick={handleTileClick}
		mines={mines}
		events={events}
		mineIconByType={mineIconByType}
		capitalIconByZone={capitalIconByZone}
		clientFactionId={clientFactionId}
		immunityOutcomeByKey={immunityOutcomeByKey}
		pendingReportKeys={pendingReportKeys}
		factions={factions}
		tileDamage={tileDamage}
		getBattleEventForTile={getBattleEventForTile}
		getBattleInteractionType={getBattleInteractionType}
		getBattleTimeRemaining={getBattleTimeRemaining}
			visibleTileIds={visibleTileIds}
		fogShaderEnabled={fogShaderEnabled}
		isMapVisible={isMapVisible}
		onViewportChange={handleViewportChange}
		onRenderComplete={handleRenderComplete}
		onRendererError={(err) => {
			console.error('❌ [MapScreen] Renderer error:', err);
			setError(err);
			setStatus('error');
		}}
		focusTileRequest={
			focusCapitalRequestId > 0 && myCapitalHex
				? { apiX: myCapitalHex.x, apiY: myCapitalHex.y, requestId: focusCapitalRequestId }
				: undefined
		}
	/>
			<GoToCapitalButton
				myCapitalHex={myCapitalHex}
				mapReady={status === 'ready'}
				mapActive={currentScreen === 'MAP' && !showChat}
				canvasOffset={mapCanvasScreenOffset}
				viewport={mapViewport}
				rows={rows}
				tileWidth={mapTileWidth}
				tileHeight={mapTileHeight}
				onRequestFocus={() => setFocusCapitalRequestId((n) => n + 1)}
			/>
			</div>
					
					{/* NotifyBanner перенесён в конец компонента для z-index поверх модалок */}
					
					{/* CaptureReportWidget при окончании боя */}
					{showCaptureReport && (() => {
						// Находим клетку или шахту для получения координат
						let apiX = 0, apiY = 0;
						if (showCaptureReport.tileId) {
							const tile = tiles.find(t => t.id === showCaptureReport.tileId);
							if (tile) {
								apiX = tile.x;
								apiY = tile.y;
							}
						} else if (showCaptureReport.mineId) {
							const mine = mines.find(m => m.id === showCaptureReport.mineId);
							if (mine) {
								apiX = mine.x;
								apiY = mine.y;
							}
						}
						
						return (
							<CaptureReportWidget
								type={showCaptureReport.type}
								apiX={apiX}
								apiY={apiY}
								tileWidth={62}
								tileHeight={41}
								rows={rows}
								viewX={mapViewport.x}
								viewY={mapViewport.y}
								viewScale={mapViewport.scale}
								canvasScreenOffset={mapCanvasScreenOffset}
								onIconShow={() => {
									console.log(`🎭 [CaptureReport] onIconShow called (but icon will be shown on close)`);
									
									// Удаляем ключ из pendingReportKeys
									setPendingReportKeys(prev => {
										const next = new Set(prev);
										next.delete(showCaptureReport.key);
										return next;
									});
								}}
								onClose={() => {
									console.log(`🎬 [CaptureReport Queue] Report closed, queue has ${captureReportQueue.length} items`);
									
									// Обновляем immunityOutcomeByKey ПОСЛЕ закрытия виджета (теперь иконка появится)
									const outcomeType = showCaptureReport.type === 'win' ? 'win' : 'lose';
									setImmunityOutcomeByKey(prev => (
										prev[showCaptureReport.key] === outcomeType 
											? prev 
											: { ...prev, [showCaptureReport.key]: outcomeType }
									));
									console.log(`🎭 [Map Icons] Icon shown for ${showCaptureReport.key}`);
									
									setShowCaptureReport(null);
								}}
							/>
						);
					})()}
		</div>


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
					// Donation рендерится при upgradeStatus: плейсхолдер + флаг — initiate по первому клику в модалке.
					if (next === 'donation' && selected.tile) {
						setUpgradeStatus(buildPlaceholderTileUpgradeStatus(selected.tile));
						setTileDonationAwaitingInit(true);
						setModalType('donation');
						return;
					}
					setModalType(next as any);
				}}
				onSetNotification={(notification) => setNotification(notification)}
			/>
			)}
			
		{selected.tile && modalType === 'defending' && (() => {
			// СИНХРОНИЗАЦИЯ: в defending-модалке тоже важно подставлять актуальные данные (особенно для шахт).
			let actualTile = selected.tile!;
			const currentTile = selected.tile!;

			if (selected.mineId || currentTile.id.startsWith('mine-')) {
				const mineId = selected.mineId || currentTile.id.replace('mine-', '');
				const actualMine = mines.find(m => m.id === mineId);
				if (actualMine) {
					actualTile = {
						id: `mine-${actualMine.id}`,
						x: actualMine.x,
						y: actualMine.y,
						zone: actualMine.zone,
						level: actualMine.level ?? 1,
						hp: actualMine.hp,
						defense: actualMine.defense,
						faction_id: actualMine.faction_id,
						texture: 0,
						is_attackable: actualMine.is_attackable,
						is_immune: actualMine.is_immune,
						immunity_expires_at: actualMine.immunity_expires_at,
					} as ApiTile;
				}
			} else {
				const actualTileFromMap = tiles.find(t => t.id === currentTile.id);
				if (actualTileFromMap) actualTile = actualTileFromMap;
			}

			const battleEvent = getBattleEventForTile(actualTile.id);
			return (
				<TileModal_Defending
					tile={actualTile}
					factions={factions}
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
					}}
					role={role}
					navigate={(t) => setModalType(t)}
					currentHp={tileDamage[actualTile.id]}
					battleTimeRemaining={battleEvent?.time_remaining}
					onDefend={handleDefend}
					yourDefense={userProfile?.defense || 0}
					// Defense в модалке = defense_contributed из BATTLE events (приходит с /game/map/events + инкрементится по WS *_DEFENDED)
					totalDefense={Number(battleEvent?.defense_contributed ?? 0)}
					mineData={
						(selected.mineId || currentTile.id.startsWith('mine-'))
							? mines.find(m => m.id === (selected.mineId || currentTile.id.replace('mine-', '')))
							: undefined
					}
				/>
			);
		})()}
			
			{selected.tile && modalType === 'unable_to_defend' && (() => {
				const tileIdForEvent = selected.mineId
					? `mine-${selected.mineId}`
					: selected.tile!.id;
				const battleEvent = getBattleEventForTile(tileIdForEvent);
				return (
					<TileModal_UnableToDefend
						tile={selected.tile!}
						isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
						onClose={() => {
							setSelected({ tile: null, mineId: undefined });
							setModalType('basic');
						}}
						role={role}
						navigate={(t) => setModalType(t)}
						yourDefense={userProfile?.defense || 0}
						totalDefense={Number(battleEvent?.defense_contributed ?? 0)}
						onSetNotification={setNotification}
					/>
				);
			})()}
			
		{selected.tile && modalType === 'capture' && (() => {
			// СИНХРОНИЗАЦИЯ: Обновляем selected.tile с актуальными данными карты
			// Это важно при обновлении иммунитета через WebSocket
			if (!selected.tile) return null; // TypeScript guard
			
			let actualTile = selected.tile;
			const currentTile = selected.tile; // Для TypeScript
			
			// Если это шахта (mineId есть или tile.id начинается с "mine-")
			if (selected.mineId || currentTile.id.startsWith('mine-')) {
				const mineId = selected.mineId || currentTile.id.replace('mine-', '');
				const actualMine = mines.find(m => m.id === mineId);
				if (actualMine) {
					const underlyingTile = tiles.find(t => t.x === actualMine.x && t.y === actualMine.y) as any;
					// Приоритет cooldown: selected.tile (содержит данные из fetchMineDetails) > mines стейт > underlying tile
					const attackCd = Math.max(
						0,
						Number((currentTile as any).attack_cooldown_seconds ?? (actualMine as any).attack_cooldown_seconds ?? underlyingTile?.attack_cooldown_seconds ?? 0)
					);
					const defenseCd = Math.max(
						0,
						Number((currentTile as any).defense_cooldown_seconds ?? (actualMine as any).defense_cooldown_seconds ?? underlyingTile?.defense_cooldown_seconds ?? 0)
					);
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
						attack_cooldown_seconds: attackCd,
						defense_cooldown_seconds: defenseCd,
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
			// IMPORTANT: If there is an active BATTLE between other factions (or other vs null),
			// the current user is a third party and must NOT be able to press Capture.
			// We must enforce this here because we re-sync actualTile from map state (tiles/mines),
			// which could "restore" is_attackable=true and incorrectly enable the button.
			if (battleEvent && battleEvent.type === 'BATTLE') {
				const myFactionId = clientFactionIdRef.current;
				if (myFactionId) {
					const defenderId = battleEvent.defending_faction_id ?? actualTile.faction_id ?? null;
					const isThirdPartyBattle =
						battleEvent.initiator_faction_id !== myFactionId &&
						defenderId !== myFactionId;
					if (isThirdPartyBattle && actualTile.is_attackable) {
						actualTile = { ...actualTile, is_attackable: false };
					}
				}
			}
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
					userAttack={userProfile?.attack || 0}
					mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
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
					isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
				/>
			)}
			
		{selected.tile && modalType === 'captured' && (() => {
			// СИНХРОНИЗАЦИЯ: Обновляем selected.tile с актуальными данными карты
			// Это важно при обновлении страницы, когда selected.tile может содержать устаревшие данные
			if (!selected.tile) return null; // TypeScript guard
			
			let actualTile = selected.tile;
			const currentTile = selected.tile; // Для TypeScript
			
			// Если это шахта (mineId есть или tile.id начинается с "mine-")
			if (selected.mineId || currentTile.id.startsWith('mine-')) {
				const mineId = selected.mineId || currentTile.id.replace('mine-', '');
				const actualMine = mines.find(m => m.id === mineId);
				if (actualMine) {
					const underlyingTile = tiles.find(t => t.x === actualMine.x && t.y === actualMine.y) as any;
					// Приоритет cooldown: selected.tile (содержит данные из fetchMineDetails) > mines стейт > underlying tile
					const attackCd = Math.max(
						0,
						Number((currentTile as any).attack_cooldown_seconds ?? (actualMine as any).attack_cooldown_seconds ?? underlyingTile?.attack_cooldown_seconds ?? 0)
					);
					const defenseCd = Math.max(
						0,
						Number((currentTile as any).defense_cooldown_seconds ?? (actualMine as any).defense_cooldown_seconds ?? underlyingTile?.defense_cooldown_seconds ?? 0)
					);
					// ВСЕГДА обновляем pseudoTile с актуальными данными шахты из карты
					actualTile = {
						id: `mine-${actualMine.id}`,
						x: actualMine.x,
						y: actualMine.y,
						zone: actualMine.zone,
						level: actualMine.level ?? 1,
						hp: actualMine.hp, // ВСЕГДА берем из актуальных данных карты
						defense: actualMine.defense,
						faction_id: actualMine.faction_id,
						texture: 0,
						is_attackable: actualMine.is_attackable,
						attack_cooldown_seconds: attackCd,
						defense_cooldown_seconds: defenseCd,
					};
				} else {
					// Если шахта не найдена по ID, пробуем найти по координатам
					const mineByCoords = mines.find(m => m.x === currentTile.x && m.y === currentTile.y);
					if (mineByCoords) {
						const underlyingTile = tiles.find(t => t.x === mineByCoords.x && t.y === mineByCoords.y) as any;
						// Приоритет cooldown: selected.tile > mines стейт > underlying tile
						const attackCd = Math.max(
							0,
							Number((currentTile as any).attack_cooldown_seconds ?? (mineByCoords as any).attack_cooldown_seconds ?? underlyingTile?.attack_cooldown_seconds ?? 0)
						);
						const defenseCd = Math.max(
							0,
							Number((currentTile as any).defense_cooldown_seconds ?? (mineByCoords as any).defense_cooldown_seconds ?? underlyingTile?.defense_cooldown_seconds ?? 0)
						);
						actualTile = {
							id: `mine-${mineByCoords.id}`,
							x: mineByCoords.x,
							y: mineByCoords.y,
							zone: mineByCoords.zone,
							level: mineByCoords.level ?? 1,
							hp: mineByCoords.hp, // ВСЕГДА берем из актуальных данных карты
							defense: mineByCoords.defense,
							faction_id: mineByCoords.faction_id,
							texture: 0,
							is_attackable: mineByCoords.is_attackable,
							attack_cooldown_seconds: attackCd,
							defense_cooldown_seconds: defenseCd,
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
					isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === actualTile.id)}
					onClose={() => {
						setSelected({ tile: null, mineId: undefined });
						setModalType('basic');
						setNotification(null);
					}} 
					role={role}
					factions={factions}
					notification={notification}
					onCloseNotification={() => setNotification(null)}
					userAttack={userProfile?.attack || 0}
					mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
					totalDamage={totalDamage}
					currentHp={currentHp}
					onCapture={handleCapture}
					battleTimeRemaining={battleTimeRemaining}
					onBattleEnd={() => {
						// Таймер боя истек - проверяем результат и открываем модалку
						let resultKey: string;
						if (selected.mineId) {
							resultKey = `mine:${selected.mineId}`;
						} else if (actualTile.id.startsWith('mine-')) {
							// Pseudo-tile ID для шахты
							const mineId = actualTile.id.replace('mine-', '');
							resultKey = `mine:${mineId}`;
						} else {
							// Обычная клетка
							resultKey = `tile:${actualTile.id}`;
						}
						
						const result = pendingBattleResultRef.current[resultKey];
						
						if (result) {
							// Результат уже пришел - показываем модалку
							const modalType = result.kind as ModalType;
							setModalType(modalType);
						} else {
							// Результат еще не пришел - закрываем модалку и ждем
							// Когда пользователь кликнет на клетку снова, модалка откроется автоматически
							setSelected({ tile: null, mineId: undefined });
							setModalType('basic');
						}
					}}
				/>
			);
		})()}
			
	{selected.tile && modalType === 'capture_victory' && (
		<CaptureVictoryModal
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
			tileData={selected.mineId ? undefined : {
				zone: selected.tile.zone,
				level: selected.tile.level,
				texture: selected.tile.texture,
			}}
			mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
			battleSummary={{
				damage_total: (selected.tile.damage_total ?? (selected.tile as any).total_damage) ?? 0,
				defense_contributed: selected.tile.defense_contributed ?? 0,
				max_hp: selected.tile.hp,
				bonus_damage: selected.tile.bonus_damage ?? 0,
				bonus_heal: selected.tile.bonus_heal ?? 0,
				top_attack_player_name: selected.tile.top_attack_player_name ?? null,
				top_attack_player_photo_url: selected.tile.top_attack_player_photo_url ?? null,
				top_defense_player_name: selected.tile.top_defense_player_name ?? null,
				top_defense_player_photo_url: selected.tile.top_defense_player_photo_url ?? null,
			}}
			immunity_expires_at={normalizeUnixSeconds((selected.tile as any).immunity_expires_at) ?? undefined}
			// onImmunityEnd={() => {
			// 	// Успешная атака - открываем модалку инициации апгрейда с задержкой
			// 	setTimeout(() => {
			// 		setModalType('contribute');
			// 	}, 2000);
			// }}
		/>
	)}

	{selected.tile && modalType === 'capture_defeat' && (
		<CaptureDefeatModal
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
			tileData={selected.mineId ? undefined : {
				zone: selected.tile.zone,
				level: selected.tile.level,
				texture: selected.tile.texture,
			}}
			mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
			battleSummary={{
				damage_total: (selected.tile.damage_total ?? (selected.tile as any).total_damage) ?? 0,
				defense_contributed: selected.tile.defense_contributed ?? 0,
				max_hp: selected.tile.hp,
				bonus_damage: selected.tile.bonus_damage ?? 0,
				bonus_heal: selected.tile.bonus_heal ?? 0,
				top_attack_player_name: selected.tile.top_attack_player_name ?? null,
				top_attack_player_photo_url: selected.tile.top_attack_player_photo_url ?? null,
				top_defense_player_name: selected.tile.top_defense_player_name ?? null,
				top_defense_player_photo_url: selected.tile.top_defense_player_photo_url ?? null,
			}}
			immunity_expires_at={normalizeUnixSeconds((selected.tile as any).immunity_expires_at) ?? undefined}
			// onImmunityEnd={() => {
			// 	// Провальная атака - открываем модалку инициации атаки с задержкой
			// 	setTimeout(() => {
			// 		setModalType('capture');
			// 	}, 2000);
			// }}
		/>
	)}

	{selected.tile && modalType === 'defend_victory' && (
		<DefendVictoryModal
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
			tileData={selected.mineId ? undefined : {
				zone: selected.tile.zone,
				level: selected.tile.level,
				texture: selected.tile.texture,
			}}
			mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
			battleSummary={{
				damage_total: (selected.tile.damage_total ?? (selected.tile as any).total_damage) ?? 0,
				defense_contributed: selected.tile.defense_contributed ?? 0,
				max_hp: selected.tile.hp,
				bonus_damage: selected.tile.bonus_damage ?? 0,
				bonus_heal: selected.tile.bonus_heal ?? 0,
				top_attack_player_name: selected.tile.top_attack_player_name ?? null,
				top_attack_player_photo_url: selected.tile.top_attack_player_photo_url ?? null,
				top_defense_player_name: selected.tile.top_defense_player_name ?? null,
				top_defense_player_photo_url: selected.tile.top_defense_player_photo_url ?? null,
			}}
			immunity_expires_at={normalizeUnixSeconds((selected.tile as any).immunity_expires_at) ?? undefined}
			// onImmunityEnd={() => {
			// 	// Успешная защита - открываем модалку инициации апгрейда с задержкой
			// 	setTimeout(() => {
			// 		setModalType('contribute');
			// 	}, 2000);
			// }}
		/>
	)}

	{selected.tile && modalType === 'defend_defeat' && (
		<DefendDefeatModal
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
			tileData={selected.mineId ? undefined : {
				zone: selected.tile.zone,
				level: selected.tile.level,
				texture: selected.tile.texture,
			}}
			mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
			battleSummary={{
				damage_total: (selected.tile.damage_total ?? (selected.tile as any).total_damage) ?? 0,
				defense_contributed: selected.tile.defense_contributed ?? 0,
				max_hp: selected.tile.hp,
				bonus_damage: selected.tile.bonus_damage ?? 0,
				bonus_heal: selected.tile.bonus_heal ?? 0,
			}}
			immunity_expires_at={normalizeUnixSeconds((selected.tile as any).immunity_expires_at) ?? undefined}
		/>
	)}

	{selected.tile && modalType === 'immune_captured' && (
		<ImmuneCapturedModal
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
			tileData={selected.mineId ? undefined : {
				zone: selected.tile.zone,
				level: selected.tile.level,
				texture: selected.tile.texture,
			}}
			mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
			battleSummary={{
				damage_total: (selected.tile.damage_total ?? (selected.tile as any).total_damage) ?? 0,
				defense_contributed: selected.tile.defense_contributed ?? 0,
				max_hp: selected.tile.hp,
				bonus_damage: selected.tile.bonus_damage ?? 0,
				bonus_heal: selected.tile.bonus_heal ?? 0,
			}}
			immunity_expires_at={normalizeUnixSeconds((selected.tile as any).immunity_expires_at) ?? undefined}
		/>
	)}

	{selected.tile && modalType === 'immune_defended' && (
		<ImmuneDefendedModal
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
			}}
			isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
			tileData={selected.mineId ? undefined : {
				zone: selected.tile.zone,
				level: selected.tile.level,
				texture: selected.tile.texture,
			}}
			mineData={selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined}
			battleSummary={{
				damage_total: (selected.tile.damage_total ?? (selected.tile as any).total_damage) ?? 0,
				defense_contributed: selected.tile.defense_contributed ?? 0,
				max_hp: selected.tile.hp,
				bonus_damage: selected.tile.bonus_damage ?? 0,
				bonus_heal: selected.tile.bonus_heal ?? 0,
			}}
			immunity_expires_at={normalizeUnixSeconds((selected.tile as any).immunity_expires_at) ?? undefined}
			// onImmunityEnd={() => {
			// 	// Провальная защита - открываем модалку инициации атаки с задержкой
			// 	setTimeout(() => {
			// 		setModalType('capture');
			// 	}, 2000);
			// }}
		/>
	)}
			
	{selected.tile && modalType === 'gold_contribution' && (() => {
		// Находим событие TILE_UPGRADE или MINE_UPGRADE для этого тайла/шахты
		// Для шахт событие приходит с tile_id = mine.id, для тайлов с tile_id = tile.id
		const eventId = selected.mineId || selected.tile!.id;
		const upgradeEvent = events.find(e => e.tile_id === eventId && (e.type === 'TILE_UPGRADE' || e.type === 'MINE_UPGRADE'));
		const selectedMine = selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined;
		const fallbackGoal =
			selected.mineId
				? (selectedMine?.gold_to_next_level ?? 1000)
				: (selected.tile?.gold_to_next_level ?? 1000);
		
		// console.log('🎯 [GoldContribution] Modal opened:');
		// console.log(`  - Selected tile ID: ${selected.tile!.id}`);
		// console.log(`  - Selected mine ID: ${selected.mineId || 'none'}`);
		// console.log(`  - Event ID for search: ${eventId}`);
		// console.log(`  - Found event:`, upgradeEvent);
		// console.log(`  - All events:`, events);
		// console.log(`  - GOAL will be: ${upgradeEvent?.progress || 0}/${upgradeEvent?.goal || fallbackGoal}`);
		
		if (!upgradeEvent) {
			console.error('⚠️ [GoldContribution] No upgrade event found! This should not happen.');
		}
		
		return (
			<TileModal_GoldContribution 
				balance={userProfile?.gold_balance || 0}
				currentGoal={upgradeEvent?.progress || 0}
				maxGoal={upgradeEvent?.goal || fallbackGoal}
				tileId={selected.mineId ? undefined : selected.tile.id}
				mineId={selected.mineId}
				onContributeSuccess={(goldSpent) => {
					setUserProfile(prev =>
						prev
							? { ...prev, gold_balance: Math.max(0, (prev.gold_balance ?? 0) - goldSpent) }
							: prev
					);
				}}
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
					setTileDonationAwaitingInit(false);
					setMineDonationAwaitingInit(false);
				}}
				onShowNotification={(text, palette) => setNotification({ text, palette })}
				onEnsureUpgradeInitiated={
					!selected.mineId && tileDonationAwaitingInit && selected.tile
						? async () => {
							const tid = selected.tile!.id;
							try {
								await initiateTileUpgrade(tid);
								const status = await getTileUpgradeStatus(tid);
								if (!status) throw new Error('no status');
								setUpgradeStatus(status);
								setTileDonationAwaitingInit(false);
							} catch (error: unknown) {
								console.error('❌ Failed to initiate tile upgrade from gold contribution modal:', error);
								const errorMsg = error instanceof Error ? error.message : String(error);
								let userMessage = t('notifications/map/initiate_failed');
								if (errorMsg.includes('Level higher than capital')) {
									userMessage = t('notifications/map/level_higher_than_capital');
								} else if (errorMsg.includes('Neighbors upgrade in progress')) {
									userMessage = t('notifications/map/neighbors_upgrading');
								} else if (errorMsg.includes('not enough gold') || errorMsg.includes('insufficient')) {
									userMessage = t('notifications/map/not_enough_gold');
								} else if (errorMsg.includes('expired') || errorMsg.includes('ended')) {
									userMessage = t('notifications/map/upgrade_time_expired');
								}
								setNotification({ text: userMessage, palette: 'red' });
								throw error;
							}
						}
						: selected.mineId && mineDonationAwaitingInit
							? async () => {
								const mid = selected.mineId!;
								try {
									await initiateMineUpgrade(mid);
									const status = await getMineUpgradeStatus(mid);
									if (!status) throw new Error('no status');
									setUpgradeStatus(status as any);
									setMineDonationAwaitingInit(false);
								} catch (error: unknown) {
									console.error('❌ Failed to initiate mine upgrade from gold contribution modal:', error);
									const errorMsg = error instanceof Error ? error.message : String(error);
									let userMessage = t('notifications/map/mine_initiate_failed');
									if (errorMsg.includes('Level higher than capital')) {
										userMessage = t('notifications/map/mine_level_higher_than_capital');
									} else if (errorMsg.includes('Neighbors upgrade in progress')) {
										userMessage = t('notifications/map/neighbors_upgrading');
									} else if (errorMsg.includes('not enough gold') || errorMsg.includes('insufficient')) {
										userMessage = t('notifications/map/not_enough_gold');
									} else if (errorMsg.includes('expired') || errorMsg.includes('ended')) {
										userMessage = t('notifications/map/upgrade_time_expired');
									}
									setNotification({ text: userMessage, palette: 'red' });
									throw error;
								}
							}
							: undefined
				}
				endsAt={upgradeEvent?.end_time}
				onTimerEnd={() => {
					// Таймер истек - открываем модалку инициации апгрейда с задержкой
					setTimeout(() => {
						setModalType('contribute');
					}, 2000);
				}}
				onGoalReached={async () => {
					// Цель достигнута - переключаемся на модалку donation
					try {
						if (selected.mineId) {
							const status = await getMineUpgradeStatus(selected.mineId);
							if (!status) {
								setNotification({
									text: t('notifications/map/goal_reached'),
									palette: 'green',
								});
								setUpgradeStatus(null);
								setSelected({ tile: null, mineId: undefined });
								setModalType('basic');
								return;
							}
							setUpgradeStatus(status as any);
							setMineDonationAwaitingInit(false);
						} else if (selected.tile) {
							const status = await getTileUpgradeStatus(selected.tile.id);
							if (!status) {
								setNotification({
									text: t('notifications/map/goal_reached'),
									palette: 'green',
								});
								setUpgradeStatus(null);
								setSelected({ tile: null, mineId: undefined });
								setModalType('basic');
								return;
							}
							setUpgradeStatus(status);
							setTileDonationAwaitingInit(false);
						}
						setModalType('donation');
					} catch (err) {
						console.error('❌ Failed to fetch upgrade status after goal reached:', err);
						// Не показываем «перезагрузите страницу» и не сбрасываем модалки — пользователь остаётся в текущем потоке
					}
				}}
			/>
		);
	})()}
			
		{selected.tile && modalType === 'defence_tile' && (
			(() => {
				const tileIdForEvent = selected.mineId ? `mine-${selected.mineId}` : selected.tile!.id;
				const battleEvent = getBattleEventForTile(tileIdForEvent);
				return (
					<TileModal_Defence
						tile={selected.tile!}
						factions={factions}
						onClose={() => {
							setSelected({ tile: null, mineId: undefined });
							setModalType('basic');
							setNotification(null);
						}}
						onDefend={handleDefend}
						yourDefense={userProfile?.defense || 0}
						totalDefense={Number(battleEvent?.defense_contributed ?? 0)}
						notification={notification}
						onCloseNotification={() => setNotification(null)}
					/>
				);
			})()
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

	{selected.tile && modalType === 'donation' && upgradeStatus && (() => {
		const upgradeEvent = events.find(e =>
			selected.mineId
				? (e.tile_id === selected.mineId && e.type === 'MINE_UPGRADE')
				: (e.tile_id === selected.tile!.id && e.type === 'TILE_UPGRADE')
		);

		const formatUpgradeDuration = (seconds?: number | null): string | null => {
			if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
			const mins = Math.max(1, Math.round(seconds / 60));
			return `${mins}m`;
		};

		const selectedMine = selected.mineId ? mines.find(m => m.id === selected.mineId) : undefined;
		const pendingMineMeta =
			selected.mineId && mineDonationAwaitingInit && selectedMine
				? getNextMineUpgradeMeta(selectedMine)
				: null;

		// Для шахты: показываем earnings boost (delta между текущим и next_earnings_per_minute из events/WS)
		let earningsBoost: number | null = null;
		if (selected.mineId && upgradeEvent?.type === 'MINE_UPGRADE') {
			const currentEpm = (selectedMine as any)?.earnings_per_minute ?? (selectedMine as any)?.output ?? null;
			const nextEpm = (upgradeEvent as any)?.next_earnings_per_minute ?? null;
			if (typeof currentEpm === 'number' && typeof nextEpm === 'number') {
				earningsBoost = nextEpm - currentEpm;
			}
		} else if (pendingMineMeta && selectedMine) {
			const currentEpm = (selectedMine as any)?.earnings_per_minute ?? (selectedMine as any)?.output ?? null;
			if (typeof currentEpm === 'number') {
				earningsBoost = pendingMineMeta.outputPerMinute - currentEpm;
			}
		}

		return (
			<TileModal_Donation 
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
					setUpgradeStatus(null);
					setTileDonationAwaitingInit(false);
					setMineDonationAwaitingInit(false);
					setNotification(null); // Сбрасываем уведомление при закрытии
				}}
				currentLevel={selected.tile.level}
			upgradeTime={
				formatUpgradeDuration((upgradeEvent as any)?.build_duration)
				?? (pendingMineMeta ? formatUpgradeDuration(pendingMineMeta.duration) : null)
				?? ((!selected.mineId && tileDonationAwaitingInit && selected.tile)
					? (() => {
						const secs = getTileUpgradeDurationSeconds((selected.tile.level ?? 1) + 1);
						if (secs <= 0) return '0m';
						return `${Math.max(1, Math.round(secs / 60))}m`;
					})()
					: null)
				?? `${Math.floor(upgradeStatus.duration / 3600)}h`
			}
				// Для тайлов income-boost больше не показываем (только для шахт показываем earnings-boost).
				incomeBoost={null}
				earningsBoost={earningsBoost}
				nextHp={
					(upgradeEvent as any)?.next_level_hp
					?? (pendingMineMeta?.hp ?? null)
					// До инициации события считаем локально: HP = 1000 * targetLevel
					?? ((!selected.mineId && tileDonationAwaitingInit && selected.tile)
						? getTileMaxHp((selected.tile.level ?? 1) + 1)
						: null)
				}
				progress={(upgradeStatus.gold_collected / upgradeStatus.gold_cost) * 100}
				currentGoal={upgradeStatus.gold_collected}
				maxGoal={upgradeStatus.gold_cost}
				// Prefer map event timer (ticks every second) over status snapshot.
				// До инициации улучшения (awaitingInit) time_left = 0 — показываем duration (сколько займёт).
			timeLeft={
				(selected.mineId && mineDonationAwaitingInit)
					? (pendingMineMeta?.duration ?? upgradeStatus.time_left)
					: (!selected.mineId && tileDonationAwaitingInit && selected.tile)
					? getTileUpgradeDurationSeconds((selected.tile.level ?? 1) + 1)
					: (upgradeEvent?.time_remaining ?? upgradeStatus.time_left)
			}
				isActiveUpgrade={selected.mineId ? !mineDonationAwaitingInit : !tileDonationAwaitingInit}
				onOpenGoldContribution={() => {
				// Проверяем, достаточно ли собрано золота
				if (upgradeStatus.gold_collected >= upgradeStatus.gold_cost) {
					// Показываем зеленое уведомление
					setNotification({ text: t('notifications/map/enough_gold_collected'), palette: 'green' });
				} else {
						// Открываем модалку для доната
						setModalType('gold_contribution');
					}
				}}
				contributors={upgradeStatus.contributions}
				notification={notification}
				onCloseNotification={() => setNotification(null)}
				tileData={selected.mineId ? undefined : {
					zone: selected.tile.zone,
					level: selected.tile.level,
					texture: selected.tile.texture,
				}}
				mineData={selected.mineId ? (() => {
					return selectedMine ? { zone: selectedMine.zone, type: selectedMine.type, output: selectedMine.output } : undefined;
				})() : undefined}
				isCapital={!selected.mineId && factions.some(f => f.capital_tile_id === selected.tile!.id)}
				currentHp={selected.tile.hp ?? null}
			/>
		);
	})()}

		{selected.tile && modalType === 'mine_info' && selected.mineId && (
			<TileModal_MineInfo 
				tile={selected.tile}
				mineId={selected.mineId}
				mine={mines.find(m => m.id === selected.mineId)}
				onClose={() => {
					setSelected({ tile: null, mineId: undefined });
					setModalType('basic');
					setNotification(null);
				}}
				role={role}
				navigate={(next) => {
					// Как и для тайлов: при переходе в donation сначала подтягиваем upgradeStatus,
					// иначе donation "пропадёт" (условие рендера: modalType === 'donation' && upgradeStatus).
					if (next === 'donation' && selected.mineId) {
						(async () => {
							try {
								const status = await getMineUpgradeStatus(selected.mineId!);
								if (!status) {
									const mine = mines.find(m => m.id === selected.mineId);
									if (selected.tile && mine) {
										openPendingMineDonation(selected.tile, mine);
									} else {
										setModalType('mine_info');
									}
									return;
								}
								setUpgradeStatus(status as any);
								setMineDonationAwaitingInit(false);
								setModalType('donation');
						} catch (err) {
							console.error('❌ Failed to fetch mine upgrade status for donation modal:', err);
							const mine = mines.find(m => m.id === selected.mineId);
							if (selected.tile && mine) {
								openPendingMineDonation(selected.tile, mine);
							} else {
								setNotification({
									text: t('notifications/map/load_upgrade_failed'),
									palette: 'red',
								});
								setModalType('mine_info');
							}
							}
						})();
						return;
					}
					setModalType(next as any);
				}}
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
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
				setNotification(null);
				setTriggerCapitalUpgradeAnimation(false);
			}}
			role={role}
			navigate={(t: ModalType) => setModalType(t)}
			// tasksCount={tasksCount}
			notification={notification}
			onCloseNotification={() => setNotification(null)}
			onSetNotification={(notif) => {
				// Проверяем, является ли это уведомлением "already in progress"
				if (notif && notif.text && 
					(notif.text.toLowerCase().includes('already in progress') || 
					 notif.text.toLowerCase().includes('в процессе') ||
					 notif.text.toLowerCase().includes('уже улучшается'))) {
					// Запускаем анимацию вместо уведомления
					setTriggerCapitalUpgradeAnimation(true);
					setTimeout(() => setTriggerCapitalUpgradeAnimation(false), 100);
				} else {
					// Показываем обычное уведомление
					setNotification(notif);
				}
			}}
			targetFactionId={selected.capitalFactionId !== clientFactionId ? selected.capitalFactionId : undefined}
			triggerUpgradeAnimation={triggerCapitalUpgradeAnimation}
		/>
	)}

	{selected.tile && (modalType === 'delete_task' || modalType === 'update_task') && (
		<Faction 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null, mineId: undefined });
				setModalType('basic');
				setNotification(null);
				setTriggerCapitalUpgradeAnimation(false);
			}}
			role={role}
			navigate={(t: ModalType) => setModalType(t)}
			// tasksCount={tasksCount}
			notification={notification}
			onCloseNotification={() => setNotification(null)}
			onSetNotification={(notif) => {
				// Проверяем, является ли это уведомлением "already in progress"
				if (notif && notif.text && 
					(notif.text.toLowerCase().includes('already in progress') || 
					 notif.text.toLowerCase().includes('в процессе') ||
					 notif.text.toLowerCase().includes('уже улучшается'))) {
					// Запускаем анимацию вместо уведомления
					setTriggerCapitalUpgradeAnimation(true);
					setTimeout(() => setTriggerCapitalUpgradeAnimation(false), 100);
				} else {
					// Показываем обычное уведомление
					setNotification(notif);
				}
			}}
			triggerUpgradeAnimation={triggerCapitalUpgradeAnimation}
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
						setSelected({ tile: { id: 'pseudo', x: 0, y: 0, zone: 'NORTH', level: 1, hp: 100, defense: 0 } as ApiTile });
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
			tile={selected.tile || { id: 'pseudo', x: 0, y: 0, zone: 'NORTH', level: 1, hp: 100, defense: 0 } as ApiTile}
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
						setSelected({ tile: { id: 'pseudo', x: 0, y: 0, zone: 'NORTH', level: 1, hp: 100, defense: 0 } as ApiTile });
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
	
	{/* ShopModal экран (SHOP) */}
	{currentScreen === 'SHOP' && (
		<ShopModal />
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
				setSelected({ tile: { id: 'pseudo', x: 0, y: 0, zone: 'NORTH', level: 1, hp: 100, defense: 0 } as ApiTile });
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

	{/* Help screen (HELP) */}
	{currentScreen === 'HELP' && (
		<HelpModal 
			onClose={() => setCurrentScreen('MAP')}
		/>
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
				setSelected({ tile: { id: 'pseudo', x: 0, y: 0, zone: 'NORTH', level: 1, hp: 100, defense: 0 } as ApiTile });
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

	{/* Глобальное уведомление поверх всего интерфейса (в конце DOM для z-index) */}
	{notification && (
		<div style={{
			position: 'fixed',
			top: 110,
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
	</div>
);
}
