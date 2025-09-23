import type { ReactElement } from 'react';

export default function Loading({ loaded, total }: { loaded: number; total?: number }): ReactElement {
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
