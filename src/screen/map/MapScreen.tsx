import { useEffect, useMemo, useRef, useState } from 'react';
import HexGridSVG from '../../components/HexGridSVG';
import { fetchMapWithProgress, type ApiTile, type ApiMine, type MineType } from '../../api/map';
import defaultMine from '../../assets/mines/default_mine.svg';
import improvedMine from '../../assets/mines/improved_mine.svg';
import epicMine from '../../assets/mines/epic_mine.svg';
import hexGreen from '../../assets/hexes/hex-green.svg';
import hexTeal from '../../assets/hexes/hex-teal.svg';
import hexOrange from '../../assets/hexes/hex-orange.svg';
import hexYellow from '../../assets/hexes/hex-yellow.svg';
import { createFraction } from '../../api/fractions';
import { setTileCapital } from '../../api/game';
import Loading from '../loading/Loading';
import ErrorView from '../error/ErrorView';
import TileModal, { type Role } from '../cell_info/TileModal';
import BottomBar from './widgets/BottomBar';

interface SelectedTileState { tile: ApiTile | null; }

export default function MapScreen() {
	const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
	const [error, setError] = useState<string>('');
	const [tiles, setTiles] = useState<ApiTile[]>([]);
	const [mines, setMines] = useState<ApiMine[]>([]);
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);
	const [mode, setMode] = useState<'attack' | 'defence'>('attack');

	// Role menu state
	const [role, setRole] = useState<Role>(() => (localStorage.getItem('role') as Role) || 'viewer');
	const [menuOpen, setMenuOpen] = useState<boolean>(false);
	const [clansOpen, setClansOpen] = useState<boolean>(false);
	const [fractionName, setFractionName] = useState<string>('');
	const [creating, setCreating] = useState<boolean>(false);
	const [createError, setCreateError] = useState<string>('');
	const menuRef = useRef<HTMLDivElement | null>(null);
	const [fractionId] = useState<string | undefined>(() => localStorage.getItem('fraction_id') || undefined);

	// Telegram WebApp bootstrap (if available)
	useEffect(() => {
		const tg = (window as any).Telegram?.WebApp;
		try { tg?.ready?.(); tg?.expand?.(); tg?.setBackgroundColor?.('#0E254D'); tg?.setHeaderColor?.('#0E254D'); } catch {}
	}, []);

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

	useEffect(() => {
		function onDocClick(e: MouseEvent) {
			if (!menuRef.current) return;
			if (!menuRef.current.contains(e.target as Node)) setMenuOpen(false);
		}
		document.addEventListener('click', onDocClick);
		return () => document.removeEventListener('click', onDocClick);
	}, []);

	const cols = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.x)) + 1 : 50), [tiles]);
	const rows = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.y)) + 1 : 100), [tiles]);

	const getTileSvg = (x: number, y: number): string | undefined => {
		const tile = tiles.find(t => t.x === x && t.y === y);
		if (!tile) return undefined;
		switch (tile.zone) {
			case 'NORTH': return hexTeal;
			case 'EAST': return hexGreen;
			case 'SOUTH': return hexOrange;
			case 'WEST': return hexYellow;
			default: return undefined;
		}
	};

	const handleTileClick = (x: number, y: number) => {
		const tile = tiles.find(t => t.x === x && t.y === y);
		if (tile) setSelected({ tile });
	};

	const applyRole = (r: Role) => { setRole(r); localStorage.setItem('role', r); setMenuOpen(false); };

	const mineIconByType: Record<MineType, string> = { DEFAULT: defaultMine, IMPROVED: improvedMine, EPIC: epicMine };

	async function handleSetCapital(tileId: string, fractionIdValue: string) { await setTileCapital(tileId, fractionIdValue); }

	if (status === 'loading' || status === 'idle') return <Loading loaded={loaded} total={total} />;
	if (status === 'error') return <ErrorView message={error} onRetry={() => window.location.reload()} />;

	return (
		<div style={{ height: '100vh', overflow: 'hidden', overscrollBehavior: 'contain', background: '#0E254D' }}>
			{/* Header (Figma-like Navigation bar) */}
			<div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20 }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '8px 12px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(32px)' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8.5, padding: '6px 12px', borderRadius: 24, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', boxShadow: 'inset 0 -5px 0 rgba(255,255,255,0.1)' }}>
						<svg width="6" height="12" viewBox="0 0 6 12" fill="none" xmlns="http://www.w3.org/2000/svg">
							<path d="M5 1L1 6L5 11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
						<span style={{ color: '#fff', fontSize: 16, letterSpacing: '-0.43px' }}>Close</span>
					</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
						<button onClick={() => { setClansOpen(true); setCreateError(''); }} aria-label="Chat" style={{ width: 44, height: 44, borderRadius: 8, border: '1px solid #000', background: 'linear-gradient(180deg, #B3FD09 25%, #9CDF02 100%)', boxShadow: 'inset 0 -4px 0 #5C8401' }}>
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto' }}>
								<path d="M4 6.5C4 5.12 5.12 4 6.5 4h11C18.88 4 20 5.12 20 6.5v7c0 1.38-1.12 2.5-2.5 2.5H9l-4 4v-4.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
							</svg>
						</button>
						<div ref={menuRef} style={{ position: 'relative' }}>
							<button onClick={() => setMenuOpen((v) => !v)} aria-label="User" style={{ width: 44, height: 44, borderRadius: 8, border: '1px solid #000', background: 'linear-gradient(180deg, #B3FD09 25%, #9CDF02 100%)', boxShadow: 'inset 0 -4px 0 #5C8401' }}>
								<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto' }}>
									<path d="M12 12a4 4 0 100-8 4 4 0 000 8z" stroke="white" strokeWidth="1.5" />
									<path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
								</svg>
							</button>
							{menuOpen && (
								<div style={{ position: 'absolute', top: 50, right: 0, width: 220, background: '#ffffff', border: '1px solid #cfcfcf', borderRadius: 10, boxShadow: '0 8px 24px #00000026', padding: 8 }}>
									<div style={{ fontSize: 12, color: '#666', padding: '8px 10px' }}>Выберите роль</div>
									<div style={{ display: 'grid', gap: 6 }}>
										<button onClick={() => applyRole('viewer')} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: role === 'viewer' ? '#eef7ff' : '#fff', cursor: 'pointer' }}>Зритель {role === 'viewer' ? '✓' : ''}</button>
										<button onClick={() => applyRole('streamer')} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: role === 'streamer' ? '#eef7ff' : '#fff', cursor: 'pointer' }}>Стример {role === 'streamer' ? '✓' : ''}</button>
										<button onClick={() => applyRole('officer')} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: role === 'officer' ? '#eef7ff' : '#fff', cursor: 'pointer' }}>Офицер {role === 'officer' ? '✓' : ''}</button>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>

			<HexGridSVG
				cols={cols}
				rows={rows}
				tileWidth={62}
				tileHeight={41}
				className="map-svg"
				tiles={tiles}
				getTileSvg={getTileSvg}
				onTileClick={handleTileClick}
				mines={mines}
				mineIconByType={mineIconByType}
				capitals={tiles.filter(t => t.is_capital).map(t => ({ x: t.x, y: t.y }))}
			/>

			<BottomBar mode={mode} setMode={setMode} onOpenClans={() => { setClansOpen(true); setCreateError(''); }} menuRef={menuRef} onToggleMenu={() => setMenuOpen(v => !v)} />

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
							}} style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #2b6f2b', background: '#2f8f2f', color: '#fff' }}> {creating ? 'Создаем…' : 'Создать'} </button>
						</div>
					</div>
				</div>
			)}

			{selected.tile && (
				<TileModal tile={selected.tile} onClose={() => setSelected({ tile: null })} role={role} defaultFractionId={fractionId} onSetCapital={handleSetCapital} />
			)}
		</div>
	);
}
