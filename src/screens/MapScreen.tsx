import { useEffect, useMemo, useRef, useState } from 'react';
import HexGridSVG from '../components/HexGridSVG';
import { fetchMapWithProgress, type ApiTile, type ApiMine, type MineType } from '../api/map';
import defaultMine from '../assets/default_mine.svg';
import improvedMine from '../assets/improved_mine.svg';
import epicMine from '../assets/epic_mine.svg';
import settingsIcon from '../assets/settings_icon.svg';
import clansIcon from '../assets/clans_icon.svg';
import { createFraction, fetchFractionsList, type FractionListItem } from '../api/fractions';
import { setTileCapital } from '../api/game';

interface SelectedTileState {
	tile: ApiTile | null;
}

type Role = 'viewer' | 'streamer' | 'officer';

function Loading({ loaded, total }: { loaded: number; total?: number }) {
	const percent = total ? Math.min(100, Math.round((loaded / total) * 100)) : undefined;
	return (
		<div style={{ display: 'grid', placeItems: 'center', height: '100vh', background: '#efe5d0' }}>
			<div style={{ textAlign: 'center', width: 420, maxWidth: '86vw' }}>
				<div style={{ fontSize: 18, color: '#3b3b3b', marginBottom: 10 }}>Загружаем карту…</div>
				<div style={{ height: 10, borderRadius: 6, background: '#e0d6bb', overflow: 'hidden', boxShadow: 'inset 0 0 0 1px #cbbf9f' }}>
					<div style={{ width: `${percent ?? 100}%`, height: '100%', background: '#7a9b52', transition: 'width 120ms linear' }} />
				</div>
				<div style={{ marginTop: 8, fontSize: 12, color: '#6b6b6b' }}>
					{total ? `${percent}% • ${Math.round(loaded / 1024)}KB / ${Math.round(total / 1024)}KB` : `${Math.round(loaded / 1024)}KB`}
				</div>
				<div style={{ marginTop: 6, fontSize: 12, color: '#8a7f67' }}>(ответ содержит большой JSON)</div>
			</div>
		</div>
	);
}

function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
	return (
		<div style={{ display: 'grid', placeItems: 'center', height: '100vh', background: '#efe5d0' }}>
			<div style={{ textAlign: 'center' }}>
				<div style={{ fontSize: 16, color: '#7a2c2c', marginBottom: 12 }}>Ошибка загрузки</div>
				<pre style={{ whiteSpace: 'pre-wrap', maxWidth: 640, margin: '0 auto', color: '#4a4a4a' }}>{message}</pre>
				<button style={{ marginTop: 12 }} onClick={onRetry}>Повторить</button>
			</div>
		</div>
	);
}

function TileModal({ tile, onClose, role, defaultFractionId, onSetCapital }: { tile: ApiTile; onClose: () => void; role: Role; defaultFractionId?: string; onSetCapital: (tileId: string, fractionId: string) => Promise<void> }) {
	const [fractions, setFractions] = useState<FractionListItem[]>([]);
	const [loadingFractions, setLoadingFractions] = useState<boolean>(false);
	const [fractionsError, setFractionsError] = useState<string>('');
	const [selectedFractionId, setSelectedFractionId] = useState<string>(defaultFractionId || '');
	const [submitting, setSubmitting] = useState<boolean>(false);
	const [error, setError] = useState<string>('');

	useEffect(() => {
		if (role !== 'streamer') return;
		setLoadingFractions(true);
		setFractionsError('');
		fetchFractionsList(50, 0)
			.then((list) => {
				setFractions(list);
				if (!selectedFractionId && list.length) setSelectedFractionId(list[0].id);
			})
			.catch((err) => setFractionsError(err instanceof Error ? err.message : String(err)))
			.finally(() => setLoadingFractions(false));
	}, [role]);

	return (
		<div style={{ position: 'fixed', inset: 0, background: '#00000055', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }} onClick={onClose}>
			<div style={{ background: '#fff', color: '#222', borderRadius: 10, minWidth: 320, maxWidth: '90vw', padding: 16 }} onClick={(e) => e.stopPropagation()}>
				<h3 style={{ marginTop: 0, marginBottom: 8 }}>Информация о гексе</h3>
				<div style={{ fontSize: 14, lineHeight: 1.5 }}>
					<div><b>ID:</b> {tile.tile_id}</div>
					<div><b>Координаты:</b> x={tile.x}, y={tile.y}</div>
					<div><b>Зона:</b> {tile.zone}</div>
					<div><b>Уровень:</b> {tile.level}</div>
					<div><b>HP:</b> {tile.hp_current} / {tile.hp_max}</div>
					<div><b>Защита:</b> {(tile.defense_pct * 100).toFixed(0)}%</div>
					<div><b>Столица:</b> {tile.is_capital ? 'Да' : 'Нет'}</div>
					{tile.upgrade_status && <div><b>Апгрейд:</b> {tile.upgrade_status} → {tile.upgrade_target_level}</div>}
				</div>

				{role === 'streamer' && (
					<div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #eee' }}>
						<div style={{ fontSize: 13, marginBottom: 6 }}>Установить столицу</div>
						{loadingFractions ? (
							<div style={{ fontSize: 12, color: '#666' }}>Загрузка фракций…</div>
						) : fractionsError ? (
							<div style={{ color: '#b00020', fontSize: 12 }}>{fractionsError}</div>
						) : (
							<select value={selectedFractionId} onChange={(e) => setSelectedFractionId(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #ccc' }}>
								{fractions.map((f) => (
									<option key={f.id} value={f.id}>{f.name}</option>
								))}
							</select>
						)}
						{error && <div style={{ color: '#b00020', fontSize: 12, marginTop: 6 }}>{error}</div>}
						<div style={{ marginTop: 8, textAlign: 'right' }}>
							<button
								disabled={submitting || !selectedFractionId}
								onClick={async () => {
									setSubmitting(true);
									setError('');
									try {
										await onSetCapital(tile.tile_id, selectedFractionId);
										onClose();
									} catch (err) {
										setError(err instanceof Error ? err.message : String(err));
									} finally {
										setSubmitting(false);
									}
								}}
								style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #2b6f2b', background: '#2f8f2f', color: '#fff' }}
							>
								{submitting ? 'Отправка…' : 'Установить столицу'}
							</button>
						</div>
					</div>
				)}

				<div style={{ marginTop: 12, textAlign: 'right' }}>
					<button onClick={onClose}>Закрыть</button>
				</div>
			</div>
		</div>
	);
}

export default function MapScreen() {
	const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
	const [error, setError] = useState<string>('');
	const [tiles, setTiles] = useState<ApiTile[]>([]);
	const [mines, setMines] = useState<ApiMine[]>([]);
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);

	// Role menu state
	const [role, setRole] = useState<Role>(() => (localStorage.getItem('role') as Role) || 'viewer');
	const [menuOpen, setMenuOpen] = useState<boolean>(false);
	const [clansOpen, setClansOpen] = useState<boolean>(false);
	const [fractionName, setFractionName] = useState<string>('');
	const [creating, setCreating] = useState<boolean>(false);
	const [createError, setCreateError] = useState<string>('');
	const menuRef = useRef<HTMLDivElement | null>(null);
	const [fractionId, setFractionId] = useState<string | undefined>(() => localStorage.getItem('fraction_id') || undefined);

	useEffect(() => {
		const abort = new AbortController();
		setStatus('loading');
		setLoaded(0);
		setTotal(undefined);
		fetchMapWithProgress((l, t) => {
			setLoaded(l);
			setTotal(t);
		}, abort.signal)
			.then((data) => {
				setTiles(data.tiles);
				setMines(data.mines || []);
				setStatus('ready');
			})
			.catch((err: unknown) => {
				if (abort.signal.aborted) return;
				if (err && typeof err === 'object' && 'name' in err && (err as any).name === 'AbortError') return;
				setError(err instanceof Error ? err.message : String(err));
				setStatus('error');
			});
		return () => abort.abort();
	}, []);

	useEffect(() => {
		function onDocClick(e: MouseEvent) {
			if (!menuRef.current) return;
			if (!menuRef.current.contains(e.target as Node)) {
				setMenuOpen(false);
			}
		}
		document.addEventListener('click', onDocClick);
		return () => document.removeEventListener('click', onDocClick);
	}, []);

	const cols = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.x)) + 1 : 50), [tiles]);
	const rows = useMemo(() => (tiles.length ? Math.max(...tiles.map(t => t.y)) + 1 : 100), [tiles]);

	const getTileColor = (x: number, y: number): string => {
		const tile = tiles.find(t => t.x === x && t.y === y);
		if (!tile) return '#cccccc';
		switch (tile.zone) {
			case 'NORTH': return '#6699bb';
			case 'EAST': return '#7a9b52';
			case 'SOUTH': return '#d9a24d';
			case 'WEST': return '#a48a6c';
			default: return '#cccccc';
		}
	};

	const handleTileClick = (x: number, y: number) => {
		const tile = tiles.find(t => t.x === x && t.y === y);
		if (tile) setSelected({ tile });
	};

	const applyRole = (r: Role) => {
		setRole(r);
		localStorage.setItem('role', r);
		setMenuOpen(false);
	};

	const mineIconByType: Record<MineType, string> = {
		DEFAULT: defaultMine,
		IMPROVED: improvedMine,
		EPIC: epicMine,
	};

	async function handleSetCapital(tileId: string, fractionIdValue: string) {
		await setTileCapital(tileId, fractionIdValue);
	}

	if (status === 'loading' || status === 'idle') return <Loading loaded={loaded} total={total} />;
	if (status === 'error') return <ErrorView message={error} onRetry={() => window.location.reload()} />;

	const roleLabel: Record<Role, string> = { viewer: 'Зритель', streamer: 'Стример', officer: 'Офицер' };

	return (
		<div style={{ height: '100vh', overflow: 'hidden', overscrollBehavior: 'contain', background: '#efe5d0' }}>
			{/* Settings + Clans buttons */}
			<div style={{ position: 'fixed', top: 12, left: 12, zIndex: 20 }} ref={menuRef}>
				<button
					onClick={() => setMenuOpen((v) => !v)}
					title={`Настройки • роль: ${roleLabel[role]}`}
					style={{
						width: 40,
						height: 40,
						borderRadius: 999,
						border: '1px solid #b6b6b6',
						background: '#ffffffcc',
						backdropFilter: 'blur(6px)',
						boxShadow: '0 2px 6px #0000001a',
						display: 'grid',
						placeItems: 'center',
						cursor: 'pointer',
						marginBottom: 8,
					}}
				>
					<img src={settingsIcon} alt="settings" width={22} height={22} />
				</button>

				<button
					onClick={() => { setClansOpen(true); setCreateError(''); }}
					title="Кланы"
					style={{
						width: 40,
						height: 40,
						borderRadius: 999,
						border: '1px solid #b6b6b6',
						background: '#ffffffcc',
						backdropFilter: 'blur(6px)',
						boxShadow: '0 2px 6px #0000001a',
						display: 'grid',
						placeItems: 'center',
						cursor: 'pointer',
					}}
				>
					<img src={clansIcon} alt="clans" width={22} height={22} />
				</button>

				{menuOpen && (
					<div
						style={{
							marginTop: 8,
							width: 220,
							background: '#ffffff',
							border: '1px solid #cfcfcf',
							borderRadius: 10,
							boxShadow: '0 8px 24px #00000026',
							padding: 8,
						}}
					>
						<div style={{ fontSize: 12, color: '#666', padding: '8px 10px' }}>Выберите роль</div>
						<div style={{ display: 'grid', gap: 6 }}>
							<button onClick={() => applyRole('viewer')} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: role === 'viewer' ? '#eef7ff' : '#fff', cursor: 'pointer' }}>
								Зритель {role === 'viewer' ? '✓' : ''}
							</button>
							<button onClick={() => applyRole('streamer')} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: role === 'streamer' ? '#eef7ff' : '#fff', cursor: 'pointer' }}>
								Стример {role === 'streamer' ? '✓' : ''}
							</button>
							<button onClick={() => applyRole('officer')} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: role === 'officer' ? '#eef7ff' : '#fff', cursor: 'pointer' }}>
								Офицер {role === 'officer' ? '✓' : ''}
							</button>
						</div>
					</div>
				)}
			</div>

			{/* Create fraction modal */}
			{clansOpen && (
				<div style={{ position: 'fixed', inset: 0, background: '#00000055', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }} onClick={() => !creating && setClansOpen(false)}>
					<div style={{ background: '#fff', color: '#222', borderRadius: 10, minWidth: 320, maxWidth: 420, width: '90vw', padding: 16 }} onClick={(e) => e.stopPropagation()}>
						<h3 style={{ margin: '0 0 12px' }}>Создание фракции</h3>
						<label style={{ display: 'block', fontSize: 13, color: '#555', marginBottom: 6 }}>Название фракции</label>
						<input value={fractionName} onChange={(e) => setFractionName(e.target.value)} placeholder="My Fraction" style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #ccc' }} />
						{createError && <div style={{ color: '#b00020', fontSize: 12, marginTop: 8 }}>{createError}</div>}
						<div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
							<button disabled={creating} onClick={() => setClansOpen(false)} style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd', background: '#fff' }}>Отмена</button>
							<button
								disabled={creating || !fractionName.trim()}
								onClick={async () => {
									setCreating(true);
									setCreateError('');
									try {
										const resp = await createFraction(fractionName.trim());
										setClansOpen(false);
										setFractionName('');
										setFractionId(resp.fraction_id);
										localStorage.setItem('fraction_id', resp.fraction_id);
									} catch (err) {
										setCreateError(err instanceof Error ? err.message : String(err));
									} finally {
										setCreating(false);
									}
								}}
								style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #2b6f2b', background: '#2f8f2f', color: '#fff' }}
							>
								{creating ? 'Создаем…' : 'Создать'}
							</button>
						</div>
					</div>
				</div>
			)}

			<HexGridSVG
				cols={cols}
				rows={rows}
				hexRadius={36}
				className="map-svg"
				getFillColor={getTileColor}
				onTileClick={handleTileClick}
				mines={mines}
				mineIconByType={mineIconByType}
				capitals={tiles.filter(t => t.is_capital).map(t => ({ x: t.x, y: t.y }))}
			/>

			{selected.tile && (
				<TileModal
					tile={selected.tile}
					onClose={() => setSelected({ tile: null })}
					role={role}
					defaultFractionId={fractionId}
					onSetCapital={handleSetCapital}
				/>
			)}
		</div>
	);
} 