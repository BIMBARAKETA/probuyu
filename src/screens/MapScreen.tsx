import { useEffect, useMemo, useState } from 'react';
import HexGridSVG from '../components/HexGridSVG';
import { fetchMapWithProgress, type ApiTile } from '../api/map';

interface SelectedTileState {
	tile: ApiTile | null;
}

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

function TileModal({ tile, onClose }: { tile: ApiTile; onClose: () => void }) {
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
	const [selected, setSelected] = useState<SelectedTileState>({ tile: null });
	const [loaded, setLoaded] = useState(0);
	const [total, setTotal] = useState<number | undefined>(undefined);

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

	if (status === 'loading' || status === 'idle') return <Loading loaded={loaded} total={total} />;
	if (status === 'error') return <ErrorView message={error} onRetry={() => window.location.reload()} />;

	return (
		<div style={{ height: '100vh', overflow: 'hidden', overscrollBehavior: 'contain', background: '#efe5d0' }}>
			<HexGridSVG
				cols={cols}
				rows={rows}
				hexRadius={36}
				className="map-svg"
				getFillColor={getTileColor}
				onTileClick={handleTileClick}
			/>
			{selected.tile && <TileModal tile={selected.tile} onClose={() => setSelected({ tile: null })} />}
		</div>
	);
} 