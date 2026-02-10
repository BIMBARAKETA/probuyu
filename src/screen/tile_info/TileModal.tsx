import { useEffect, useState } from 'react';
import type { ReactElement, CSSProperties } from 'react';
import type { ApiTile } from '../../api/map';
import type { FractionListItem } from '../../api/fractions';
import { fetchFractionsList } from '../../api/fractions';
import { colors } from '../../core/app_colors';
import { useTranslation } from '../../localization';
import { getLocalizedZone } from '../../utils/zoneLocalization';

export type Role = 'viewer' | 'streamer' | 'officer';

function outlinedTextStyle(color: string, strokeColor: string, strokeWidth: number): CSSProperties {
	// Use both textStroke and textShadow for broad support
	const shadows: string[] = [];
	for (let x = -strokeWidth; x <= strokeWidth; x += 1) {
		for (let y = -strokeWidth; y <= strokeWidth; y += 1) {
			if (x === 0 && y === 0) continue;
			shadows.push(`${x}px ${y}px 0 ${strokeColor}`);
		}
	}
	return {
		color,
		WebkitTextStrokeWidth: `${Math.max(1, Math.floor(strokeWidth / 2))}px` as any,
		WebkitTextStrokeColor: strokeColor as any,
		textShadow: shadows.join(','),
	};
}

export default function TileModal({ tile, onClose, role, defaultFractionId, onSetCapital }: { tile: ApiTile; onClose: () => void; role: Role; defaultFractionId?: string; onSetCapital: (tileId: string, fractionId: string) => Promise<void> }): ReactElement {
	const { t } = useTranslation();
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

	const hpPercent = Math.max(0, Math.min(1, tile.hp / Math.max(1, 1000)));

	const TOPBAR_HEIGHT = 122;
	const FOOTER_HEIGHT = 72;
	const MIN_MARGIN_TOP = 24;
	const MIN_MARGIN_BOTTOM = 48;
	
	return (
		<div style={{ position: 'fixed', inset: 0, background: '#00000080', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
			<div style={{ background: 'transparent', margin: `${TOPBAR_HEIGHT + MIN_MARGIN_TOP}px 0 ${FOOTER_HEIGHT + MIN_MARGIN_BOTTOM}px 0`, maxHeight: '100%' }} onClick={(e) => e.stopPropagation()}>
				{/* Card */}
				<div style={{ width: 360, maxWidth: '92vw', borderRadius: 20, padding: 16, background: 'linear-gradient(180deg,#FF8D40 0%, #F17A2F 100%)', boxShadow: '0 8px 24px rgba(0,0,0,0.35), inset 0 0 0 6px #FF4B24', border: '6px solid #FF4B24', overflow: 'hidden' }}>
					{/* Big HP text */}
					<div style={{ textAlign: 'center', marginBottom: 10 }}>
						<div style={{ fontFamily: 'inherit', fontWeight: 900, fontSize: 72, lineHeight: '72px', letterSpacing: 1, ...outlinedTextStyle('#FFFFFF', '#121212', 4) }}>
							{tile.hp} HP
						</div>
					</div>

					{/* HP bar (Figma-like) */}
					<div style={{ margin: '6px auto 0', width: '100%', display: 'flex', justifyContent: 'center' }}>
						<div style={{ position: 'relative', width: 320, height: 44, borderRadius: 22, background: '#2B2B2B', boxShadow: '0 4px 0 rgba(0,0,0,0.45), inset 0 0 0 3px #121212' }}>
							<div style={{ position: 'absolute', left: 6, right: 6, top: 6, bottom: 6, borderRadius: 18, background: 'linear-gradient(180deg,#C9FF3E 0%, #A4F000 100%)', overflow: 'hidden' }}>
								<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(100, hpPercent * 100))}%`, background: 'linear-gradient(180deg,#B3FD09 0%, #9CDF02 100%)', boxShadow: 'inset 0 -5px 0 rgba(0,0,0,0.15)' }} />
								{/* Right cap for remaining part */}
								<div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(100, (1 - hpPercent) * 100))}%`, background: 'linear-gradient(180deg,#7c5a46 0%, #6a4e3b 100%)', opacity: 0.9 }} />
							</div>
						</div>
					</div>

				{/* Meta block */}
				<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12, color: '#fff', textShadow: '0 1px 0 rgba(0,0,0,0.5)' }}>
					<div><b>Координаты:</b> x={tile.x}, y={tile.y}</div>
					<div><b>Зона:</b> {getLocalizedZone(tile.zone, t)}</div>
					<div><b>Уровень:</b> {tile.level}</div>
					<div><b>Защита:</b> {(tile.defense * 100).toFixed(0)}%</div>
				</div>

					{/* Streamer action */}
					{role === 'streamer' && (
						<div style={{ marginTop: 14, paddingTop: 12, borderTop: '3px solid rgba(0,0,0,0.2)' }}>
							<div style={{ fontSize: 14, color: '#fff', marginBottom: 8, textShadow: '0 1px 0 rgba(0,0,0,0.5)' }}>Установить столицу</div>
							{loadingFractions ? (
								<div style={{ fontSize: 12, color: '#fff' }}>Загрузка фракций…</div>
							) : fractionsError ? (
								<div style={{ color: '#ffe5e5', fontSize: 12 }}>{fractionsError}</div>
							) : (
								<select value={selectedFractionId} onChange={(e) => setSelectedFractionId(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '2px solid #121212', background: '#fff' }}>
									{fractions.map((f) => (
										<option key={f.id} value={f.id}>{f.name}</option>
									))}
								</select>
							)}
							{error && <div style={{ color: '#ffe5e5', fontSize: 12, marginTop: 6 }}>{error}</div>}
							<div style={{ marginTop: 10, textAlign: 'right' }}>
								<button
									disabled={submitting || !selectedFractionId}
									onClick={async () => {
									setSubmitting(true);
									setError('');
									try {
										await onSetCapital(tile.id, selectedFractionId);
										onClose();
									} catch (err) {
										setError(err instanceof Error ? err.message : String(err));
									} finally {
										setSubmitting(false);
									}
								}}
								style={{ padding: '10px 14px', borderRadius: 10, border: '2px solid #121212', background: colors.green4, color: '#fff', fontWeight: 700, boxShadow: '0 3px 0 rgba(0,0,0,0.4)' }}
							>
								{submitting ? 'Отправка…' : 'Установить столицу'}
							</button>
							</div>
						</div>
					)}
				</div>

				{/* Close area below */}
				<div style={{ marginTop: 10, textAlign: 'center' }}>
					<button onClick={onClose} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #222', background: '#fff' }}>Закрыть</button>
				</div>
			</div>
		</div>
	);
}
