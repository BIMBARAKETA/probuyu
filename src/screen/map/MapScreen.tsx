import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import HexGridCanvas from './HexGridCanvas';
import { fetchAllGameData, type ApiTile, type ApiMine, type MineType, type ApiEvent, type FactionListItem } from '../../api/map';
import { fetchUserProfile, getTileUpgradeStatus, type UserProfile } from '../../api/game';
import defaultMine from '../../assets/mines/default_mine.svg';
import improvedMine from '../../assets/mines/improved_mine.svg';
import epicMine from '../../assets/mines/epic_mine.svg';
import { createFraction, getMyFaction } from '../../api/fractions';
import { attackTile } from '../../api/game';
import { colors } from '../../core/app_colors';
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
import TileModal_GoldContribution from '../cell_info/Contribute_modals/GoldContribution';
import TileModal_Defence from '../cell_info/Defence_modals/Defence';
import TileModal_Upgrade from '../cell_info/Upgrade_modals/Upgrade';
import TileModal_Donation from '../cell_info/Upgrade_modals/Donation';
import TileModal_MineInfo from '../cell_info/mine_info/TileModal_MineInfo';
import { tokenManager } from '../../mock/tokens';
import TileModal_AbleToCapture from '../cell_info/Just_Tile/TileModal_AbleToCapture';
import TileModal_Captured from '../cell_info/Just_Tile/TileModal_Captured';
import TileModal_GoldContribution from '../cell_info/Just_Tile/TileModal_GoldContribution';
import TileModal_Defence from '../cell_info/Just_Tile/TileModal_Defence';
import TileModal_Upgrade from '../cell_info/Just_Tile/TileModal_Upgrade';
import TileModal_Donation from '../cell_info/TileModal_Donation';
import TileModal_MineInfo from '../cell_info/Special_Modals/TileModal_MineInfo';
import TileModal_Test from '../cell_info/TileModal_Test';
import Faction from '../main_menu/faction/Faction';
import FactionMembersList from '../main_menu/faction/FactionMembersList';
import RemovePlayer from '../main_menu/faction/submodals/RemovePlayer';
import PromotePlayer from '../main_menu/faction/submodals/PromotePlayer';
import CreateTask from '../main_menu/faction/submodals/CreateTask';
import DeleteTask from '../main_menu/faction/submodals/DeleteTask';
import UpdateTask from '../main_menu/faction/UpdateTask';
import FactionList from '../main_menu/faction/FactionList';
import BottomBar from './widgets/BottomBar';
import TopBar from './widgets/TopBar';
import orangeCapitalHex from '../../assets/capitals/orange_capital_hex.svg';
import blueCapitalFlag from '../../assets/capitals/blue_capital_flag.svg';
import greenCapitalFlag from '../../assets/capitals/green_capital_flag.svg';
import yellowCapitalFlag from '../../assets/capitals/yellow_capital_flag.svg';
import MainMenuFooter, { type NavItemKey } from '../main_menu/faction/widgets/MainMenuFooter';

export type Role = 'viewer' | 'streamer' | 'officer';

interface SelectedTileState { tile: ApiTile | null; }

export default function MapScreen() {
const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
	const [error, setError] = useState<string>('');
	const [tiles, setTiles] = useState<ApiTile[]>([]);
	const [mines, setMines] = useState<ApiMine[]>([]);
	const [events, setEvents] = useState<ApiEvent[]>([]);
	const [factions, setFactions] = useState<FactionListItem[]>([]);
	const [clientFactionId, setClientFactionId] = useState<string | null>(null);
	const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
	const [upgradeStatus, setUpgradeStatus] = useState<any>(null);
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
type ModalType = 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task' | 'faction_list';
const [modalType, setModalType] = useState<ModalType>('basic');
	const [tasksCount, setTasksCount] = useState(1); // Для теста поставил 1
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);
const [mode, setMode] = useState<'attack' | 'defence'>('attack');
	const [showMainMenu, setShowMainMenu] = useState(false);
	const [showFooterMenu, setShowFooterMenu] = useState(false);
	const [activeMenuItem, setActiveMenuItem] = useState<NavItemKey>('MAP');

	// Role menu state
	const [role] = useState<Role>(() => (localStorage.getItem('role') as Role) || 'viewer');
	const [clansOpen, setClansOpen] = useState<boolean>(false);
	const [fractionName, setFractionName] = useState<string>('');
	const [creating, setCreating] = useState<boolean>(false);
	const [createError, setCreateError] = useState<string>('');
	const menuRef = useRef<HTMLDivElement | null>(null);

	// Telegram WebApp bootstrap (if available)
	useEffect(() => {
		if (window.Telegram?.WebApp) {
			const tg = window.Telegram.WebApp;
			console.log('📱 Initializing Telegram WebApp...');
			console.log('🔍 WebApp version:', tg.version);
			console.log('📱 Platform:', tg.platform);
			console.log('🎨 Color scheme:', tg.colorScheme);
			
			try {
				tg.ready();
				tg.expand();
				tg.setBackgroundColor('#0E254D');
				tg.setHeaderColor('#0E254D');
				console.log('✅ Telegram WebApp initialized successfully');
			} catch (error) {
				console.error('❌ Failed to initialize Telegram WebApp:', error);
			}
		} else {
			console.log('ℹ️ Not running in Telegram WebApp environment');
		}

		const abort = new AbortController();
		
		// Sync faction status
		getMyFaction(abort.signal)
			.then(faction => {
				if (faction) {
					localStorage.setItem('fraction_id', faction.id);
					setClientFactionId(faction.id);
					console.log(`✅ User's faction ID (${faction.id}) saved to localStorage.`);
				} else {
					localStorage.removeItem('fraction_id');
					setClientFactionId(null);
					console.log(`🗑️ No faction for user, removed fraction_id from localStorage.`);
				}
			})
			.catch(err => {
				if (abort.signal.aborted) return;
				console.error(" faction check failed:", err);
			});

		return () => abort.abort();
	}, []);

// Listener removed: red arrow to open all-widgets demo deleted

	useEffect(() => {
		const abort = new AbortController();
		setStatus('loading');
		setLoaded(0);
		setTotal(undefined);
		
		fetchAllGameData(abort.signal)
			.then(({ mapData, eventsData, factionsData }) => {
				if (abort.signal.aborted) return;
				
				setTiles(mapData.tiles);
				setMines(mapData.mines || []);
				setEvents(eventsData.events || []);
				setFactions(factionsData.factions || []);
				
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
							texture: false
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
							texture: false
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
							texture: false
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
							texture: false
						}
					];
					console.log('🧪 Adding test tiles for upgrade modal testing');
					setTiles(testTiles);
					
					// Also add a test faction with capital for testing
					const testFactions = [
						...factionsData.factions,
						{
							id: 'de4e0430-26af-4ad2-b883-6bd01dba815b',
							name: 'Admin Test Faction',
							capital_tile_id: 'test-capital-enemy', // Make test tile a capital
							owner_id: 'de4e0430-26af-4ad2-b883-6bd01dba815b',
							gold_balance: 0,
							created_at: new Date().toISOString()
						}
					];
					setFactions(testFactions);
				}
				
				console.log('🏰 Factions loaded in MapScreen:', factionsData.factions.length);
				factionsData.factions.forEach(faction => {
					if (faction.capital_tile_id) {
						const capitalTile = mapData.tiles.find(t => t.id === faction.capital_tile_id);
						console.log(`  - ${faction.name}: capital at (${capitalTile?.x}, ${capitalTile?.y}) zone: ${capitalTile?.zone}`);
					} else {
						console.log(`  - ${faction.name}: no capital`);
					}
				});
				
				setStatus('ready');
			})
			.catch((err: unknown) => {
				if (abort.signal.aborted) return;
				if ((err as any)?.name === 'AbortError') return;
				setError(err instanceof Error ? err.message : String(err));
				setStatus('error');
			});

		// Load user profile
		loadUserProfile(abort.signal);

		return () => abort.abort();
	}, []);

	// Listen for token changes and reload profile
	useEffect(() => {
		const unsubscribe = tokenManager.onTokenChange((newToken) => {
			console.log(`🔄 Token changed to: ${newToken.name}, reloading profile...`);
			const abort = new AbortController();
			
			// Reload user profile
			fetchUserProfile(abort.signal)
				.then(profile => {
					setUserProfile(profile);
					console.log(`✅ Profile updated for new token: ${profile.first_name} (${profile.gold_balance} золота)`);
				})
				.catch(error => {
					if (abort.signal.aborted) return;
					console.error('❌ Failed to load profile for new token:', error);
				});
			
			// Also reload faction status
			getMyFaction(abort.signal)
				.then(fraction => {
					if (fraction) {
						localStorage.setItem('fraction_id', fraction.id);
						setClientFactionId(fraction.id);
						console.log(`✅ Updated fraction ID (${fraction.id}) for new token.`);
					} else {
						localStorage.removeItem('fraction_id');
						setClientFactionId(null);
						console.log(`🗑️ No fraction for new token, cleared fraction ID.`);
					}
				})
				.catch(err => {
					if (abort.signal.aborted) return;
					console.error('❌ Failed to get fraction for new token:', err);
				});
			
			return () => abort.abort();
		});

		return unsubscribe;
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
		const now = Date.now();
		const endTime = event.end_time;
		return Math.max(0, Math.floor((endTime - now) / 1000));
	}, []);

	// Load user profile
	const loadUserProfile = useCallback(async (signal?: AbortSignal) => {
		try {
			console.log('👤 Loading user profile...');
			const profile = await fetchUserProfile(signal);
			setUserProfile(profile);
			console.log(`✅ User profile loaded: ${profile.first_name} (${profile.gold_balance} золота)`);
		} catch (error) {
			if (signal?.aborted) return;
			console.error('❌ Failed to load user profile:', error);
		}
	}, []);


	const handleTileClick = async (x: number, y: number) => {
		console.log(`🎯 Tile click at (${x}, ${y})`);
		console.log(`🎯 Current clientFactionId: ${clientFactionId}`);
		console.log(`🎯 Available factions:`, factions);
		
		// First, try to find API tile
		const tile = tiles.find(t => t.x === x && t.y === y);
		if (tile) {
			console.log(`🎯 API Tile found:`);
			console.log(`  ID: ${tile.id}`);
			console.log(`  Coordinates: (${tile.x}, ${tile.y})`);
			console.log(`  Faction ID: ${tile.faction_id}`);
			console.log(`  Client Faction ID: ${clientFactionId}`);

			// Проверяем, является ли этот тайл столицей (любой фракции)
			const isCapital = factions.some(faction => faction.capital_tile_id === tile.id);
			console.log(`  -> Checking if capital: ${isCapital}`);

			if (tile.faction_id === null) {
				console.log('  -> No faction, opening CAPTURE modal.');
				setModalType('capture');
			} else if (isCapital) {
				console.log('  -> CAPITAL tile (own or enemy), opening FACTION modal.');
				setModalType('faction');
			} else if (tile.faction_id === clientFactionId) {
				console.log('  -> Own faction tile (not capital), checking upgrade status...');
				
				try {
					// Проверяем, идет ли уже сбор денег на апгрейд
					const upgradeStatus = await getTileUpgradeStatus(tile.id);
					setUpgradeStatus(upgradeStatus);
					
					if (upgradeStatus.is_upgrading) {
						console.log('  -> Upgrade in progress, opening CONTRIBUTE modal.');
						setModalType('gold_contribution');
					} else {
						console.log('  -> No upgrade in progress, opening UPGRADE modal.');
						setModalType('upgrade');
					}
				} catch (error) {
					console.error('❌ Failed to check upgrade status:', error);
					setUpgradeStatus(null);
					// В случае ошибки открываем upgrade modal по умолчанию
					console.log('  -> Error checking status, opening UPGRADE modal as fallback.');
					setModalType('upgrade');
				}
			} else {
				console.log('  -> Enemy faction tile (not capital), opening CAPTURE modal.');
				setModalType('capture');
			}

			setSelected({ tile });
			return;
		}
		
		// If no API tile found, check if there's a mine at this position
		const mine = mines.find(m => m.x === x && m.y === y);
		if (mine) {
			console.log(`🎯 Mine-only position clicked:`);
			console.log(`  Mine ID: ${mine.id}`);
			console.log(`  Coordinates: (${mine.x}, ${mine.y})`);
			console.log(`  Zone: ${mine.zone}`);
			console.log(`  Mine Type: ${mine.type}`);
			console.log(`  Mine HP: ${mine.hp}`);
			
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
				texture: false,
			};
			setModalType('mine_info');
			setSelected({ tile: pseudoTile });
			return;
		}
		
		console.log(`❌ No tile or mine found at coordinates (${x}, ${y})`);
	};

	const [tileDamage, setTileDamage] = useState<Record<string, number>>({});

	const handleCapture = async (tile: ApiTile) => {
		try {
			const response = await attackTile(tile.id);
			const initiatorFractionId = localStorage.getItem('fraction_id');
			if (!initiatorFractionId) {
				console.error('No fraction_id found in localStorage');
				return;
			}
			
			// Сохраняем total_damage для отображения в UI
			setTileDamage(prev => ({ ...prev, [tile.id]: response.total_damage }));
			
			const newEvent: ApiEvent = {
				tile_id: tile.id,
				x: tile.x,
				y: tile.y,
				type: 'BATTLE',
				initiator_faction_id: initiatorFractionId,
				end_time: response.battle_end_time * 1000, // Convert to milliseconds if needed
				goal: 0,
				progress: 0,
			};
			setEvents(prevEvents => [...prevEvents, newEvent]);
			setModalType('captured');
		} catch (error) {
			console.error('Failed to capture tile:', error);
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
		<div style={{ height: '100vh', overflow: 'hidden', overscrollBehavior: 'contain', background: '#dddfe7' }}>
			{/* Token Switcher */}
			<TokenSwitcher />
			
			{!showMainMenu && (
				<>
					{/* Header (Figma-like Navigation bar) */}
					<div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20 }}>
						<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(32px)' }}>
							<TopBar 
								goldBalance={userProfile?.gold_balance || 0} 
								onSquareButtonClick={() => setShowMainMenu(true)} 
							/>
						</div>
					</div>
				</>
			)}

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
				factions={factions}
				getBattleEventForTile={getBattleEventForTile}
				getBattleInteractionType={getBattleInteractionType}
				getBattleTimeRemaining={getBattleTimeRemaining}
			/>

			{!showMainMenu && (
				<BottomBar mode={mode} setMode={setMode} onOpenClans={() => { setClansOpen(true); setCreateError(''); }} menuRef={menuRef} onToggleMenu={() => {}} />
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
          onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}} 
			role={role}
          navigate={(t) => setModalType(t)}
			onOpenMenu={() => setShowFooterMenu(true)}
		/>
	)}
			
			{selected.tile && modalType === 'contribute' && (
        <TileModal_Contribute 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
				/>
			)}
			
			{selected.tile && modalType === 'defending' && (
        <TileModal_Defending 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
				/>
			)}
			
			{selected.tile && modalType === 'unable_to_defend' && (
        <TileModal_UnableToDefend 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
				/>
			)}
			
			{selected.tile && modalType === 'capture' && (
        <TileModal_AbleToCapture 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
					onCapture={handleCapture}
					totalDamage={tileDamage[selected.tile.id] || 0}
				/>
			)}
			
			{selected.tile && modalType === 'defended' && (
        <TileModal_Defended 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}} 
					role={role}
          navigate={(t) => setModalType(t)}
				/>
			)}
			
			{selected.tile && modalType === 'captured' && (
				<TileModal_Captured 
					tile={selected.tile} 
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
					}} 
					role={role}
				/>
			)}
			
			
			
			{selected.tile && modalType === 'gold_contribution' && (
				<TileModal_GoldContribution 
					balance={userProfile?.gold_balance || 0}
					currentGoal={upgradeStatus?.current_goal || 100}
					maxGoal={upgradeStatus?.max_goal || 1000}
					tileId={selected.tile.id}
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
						setUpgradeStatus(null);
					}}
				/>
			)}
			
		{selected.tile && modalType === 'defence_tile' && (
			<TileModal_Defence 
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
			/>
		)}
		
		{selected.tile && modalType === 'upgrade' && (
			<TileModal_Upgrade 
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
				navigate={(t) => setModalType(t)}
				tileId={selected.tile.id}
			/>
		)}

		{selected.tile && modalType === 'donation' && (
			<TileModal_Donation 
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
				currentLevel={1}
				upgradeTime="1h"
				incomeBoost={10}
				autoRegen={100}
				progress={0}
				currentGoal={100}
				maxGoal={1000}
				onOpenGoldContribution={() => setModalType('gold_contribution')}
			/>
		)}

		{selected.tile && modalType === 'mine_info' && (
			<TileModal_MineInfo 
				tile={selected.tile}
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
				role={role}
				navigate={(t) => setModalType(t)}
			/>
		)}

		{selected.tile && modalType === 'test' && (
			<TileModal_Test 
				tile={selected.tile}
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
				role={role}
				navigate={(t) => setModalType(t)}
			/>
		)}

	{selected.tile && (modalType === 'faction' || modalType === 'delete_task' || modalType === 'update_task') && (
		<Faction 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			role={role}
			navigate={(t: ModalType) => setModalType(t)}
			tasksCount={tasksCount}
		/>
	)}

	{selected.tile && modalType === 'faction_members_list' && (
		<FactionMembersList 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
		}}
		role={role}
		navigate={(t: ModalType) => setModalType(t)}
	/>
	)}
	{selected.tile && modalType === 'remove_player' && (
		<RemovePlayer 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
		/>
	)}
	{selected.tile && modalType === 'promote_player' && (
		<PromotePlayer 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
		/>
	)}
	{selected.tile && modalType === 'create_task' && (
		<CreateTask 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
		/>
	)}
	{selected.tile && modalType === 'delete_task' && (
		<DeleteTask 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
			setTasksCount={setTasksCount}
		/>
	)}
	{selected.tile && modalType === 'update_task' && (
		<UpdateTask 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
			}}
			role={role}
			navigate={(t) => setModalType(t)}
			initialTitle="attack faction"
			initialCondition="capture 3 factions"
			initialReward="20"
		/>
	)}

	{/* MainMenuFooter */}
	{showFooterMenu && (
		<div style={{
			position: 'fixed',
			inset: 0,
			background: 'rgba(0, 0, 0, 0.5)',
			zIndex: 50,
			display: 'flex',
			alignItems: 'flex-end',
		}} onClick={() => setShowFooterMenu(false)}>
			<div onClick={(e) => e.stopPropagation()}>
				<MainMenuFooter 
					activeItem={activeMenuItem} 
					onNavigate={(item) => {
						setActiveMenuItem(item);
						console.log(`Navigating to: ${item}`);
						
						// Открываем FactionList при клике на FACTION
						if (item === 'FACTION') {
							setShowFooterMenu(false);
							setModalType('faction_list');
						}
					}} 
				/>
			</div>
		</div>
	)}

	{/* FactionList Modal */}
	{selected.tile && modalType === 'faction_list' && (
		<FactionList 
			tile={selected.tile}
			onClose={() => {
				setSelected({ tile: null });
				setModalType('basic');
		}}
		role={role}
		navigate={(t: ModalType) => setModalType(t)}
		activeMenuItem={activeMenuItem}
		onNavigate={(item: NavItemKey) => {
				setActiveMenuItem(item);
				console.log(`Navigating to: ${item}`);
			}}
		/>
	)}
	</div>
);
}
