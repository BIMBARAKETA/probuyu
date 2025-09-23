import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { FractionListItem } from '../../../api/fractions';
import { fetchFractionsList } from '../../../api/fractions';

export type Role = 'viewer' | 'streamer' | 'officer';

export default function TileModal({ tile, onClose, role, defaultFractionId, onSetCapital }: { tile: ApiTile; onClose: () => void; role: Role; defaultFractionId?: string; onSetCapital: (tileId: string, fractionId: string) => Promise<void> }): ReactElement {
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
								try { await onSetCapital(tile.tile_id, selectedFractionId); onClose(); }
								catch (err) { setError(err instanceof Error ? err.message : String(err)); }
								finally { setSubmitting(false); }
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
