import type { ReactElement } from 'react';

export default function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }): ReactElement {
	return (
		<div style={{ display: 'grid', placeItems: 'center', height: 'calc(var(--vh, 1vh) * 100)', background: '#efe5d0' }}>
			<div style={{ textAlign: 'center' }}>
				<div style={{ fontSize: 16, color: '#7a2c2c', marginBottom: 12 }}>Ошибка загрузки</div>
				<pre style={{ whiteSpace: 'pre-wrap', maxWidth: 640, margin: '0 auto', color: '#4a4a4a' }}>{message}</pre>
				<button style={{ marginTop: 12 }} onClick={onRetry}>Повторить</button>
			</div>
		</div>
	);
}
