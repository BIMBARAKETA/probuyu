import { useEffect, useMemo, useRef, useState } from 'react';
import HexGridCanvas from './HexGridCanvas';
import { fetchMapWithProgress, type ApiTile, type ApiMine, type MineType } from '../../api/map';
import defaultMine from '../../assets/mines/default_mine.svg';
import improvedMine from '../../assets/mines/improved_mine.svg';
import epicMine from '../../assets/mines/epic_mine.svg';
import { createFraction } from '../../api/fractions';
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
import TileModal_ForeignTileInfo from '../cell_info/Diplomacy_modals/ForeignTileInfo';
import TileModal_Armistice from '../cell_info/Diplomacy_modals/Armistice';
import DeclareWar from '../cell_info/Diplomacy_modals/DeclareWar';
import SignPact from '../cell_info/Diplomacy_modals/SignPact';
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
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
type ModalType = 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task' | 'faction_list' | 'foreign_tile_info' | 'armistice' | 'declare_war' | 'sign_pact';
const [modalType, setModalType] = useState<ModalType>('basic');
	const [tasksCount, setTasksCount] = useState(1); // Для теста поставил 1
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);
const [mode, setMode] = useState<'attack' | 'defence'>('attack');
	const [showMainMenu, setShowMainMenu] = useState(false);
	const [showFooterMenu, setShowFooterMenu] = useState(false);
	const [activeMenuItem, setActiveMenuItem] = useState<NavItemKey>('MAP');

	// Armistice override for preview after confirm modals (not persisted)
	const [armisticeOverride, setArmisticeOverride] = useState<{ status: 'pact' | 'war'; timer: string } | null>(null);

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
}, []);

// Listener removed: red arrow to open all-widgets demo deleted

	useEffect(() => {
		const abort = new AbortController();
		setStatus('loading');
		setLoaded(0);
		setTotal(undefined);
		fetchMapWithProgress((l, t) => { setLoaded(l); setTotal(t); }, abort.signal)
			.then((data) => { setTiles(data.tiles); setMines(data.mines || []); setStatus('ready'); })
			.catch((err: unknown) => {
				if (abort.signal.aborted) return;
				if ((err as any)?.name === 'AbortError') return;
				setError(err instanceof Error ? err.message : String(err));
				setStatus('error');
			});
		return () => abort.abort();
	}, []);


	const cols = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.x)) + 1 : 50), [tiles]);
	const rows = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.y)) + 1 : 100), [tiles]);


	const handleTileClick = (x: number, y: number) => {
		// First, try to find API tile
		const tile = tiles.find(t => t.x === x && t.y === y);
  if (tile) {
			console.log(`🎯 API Tile clicked:`);
			console.log(`  ID: ${tile.id}`);
			console.log(`  Coordinates: (${tile.x}, ${tile.y})`);
			console.log(`  Zone: ${tile.zone}`);
			console.log(`  HP: ${tile.hp}`);
			console.log(`  Level: ${tile.level}`);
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
				defense: mine.defense
			};
			setSelected({ tile: pseudoTile });
			return;
		}
		
		console.log(`❌ No tile or mine found at coordinates (${x}, ${y})`);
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
							<TopBar onSquareButtonClick={() => setShowMainMenu(true)} />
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
				mineIconByType={mineIconByType}
				capitalIconByZone={capitalIconByZone}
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
					balance={100000}
					currentGoal={100}
					maxGoal={1000}
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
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

		{selected.tile && modalType === 'foreign_tile_info' && (
			<TileModal_ForeignTileInfo 
				tile={selected.tile}
				onClose={() => {
					setSelected({ tile: null });
					setModalType('basic');
				}}
				role={role}
				navigate={(t: ModalType) => setModalType(t)}
			/>
		)}

			{selected.tile && modalType === 'armistice' && (
				<TileModal_Armistice 
					tile={selected.tile}
					onClose={() => {
						setSelected({ tile: null });
						setModalType('basic');
						setArmisticeOverride(null); // сбрасываем превью-состояние после показа
					}}
					role={role}
					navigate={(t: ModalType) => setModalType(t)}
					diplomacyStatus={armisticeOverride?.status ?? 'neutrality'}
					diplomacyTimer={armisticeOverride?.timer ?? '1 action per hour'}
					onResetDiplomacy={() => setArmisticeOverride(null)}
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
					onSetDiplomacy={(status, timer) => { setArmisticeOverride({ status: status as 'pact' | 'war', timer }); }}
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
					onSetDiplomacy={(status, timer) => { setArmisticeOverride({ status: status as 'pact' | 'war', timer }); }}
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
        onSelectMember={(userId: string) => {
            // сохраняем выбранного участника в localStorage для передачи в модалки
            localStorage.setItem('selected_member_id', userId);
        }}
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
            userId={localStorage.getItem('selected_member_id') || undefined}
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
            userId={localStorage.getItem('selected_member_id') || undefined}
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
