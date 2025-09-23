import type { ReactElement, RefObject } from 'react';

export default function BottomBar({ mode, setMode, onOpenClans, menuRef, onToggleMenu }: { mode: 'attack' | 'defence'; setMode: (m: 'attack' | 'defence') => void; onOpenClans: () => void; menuRef: RefObject<HTMLDivElement | null>; onToggleMenu: () => void }): ReactElement {
	return (
		<div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20, display: 'flex', flexDirection: 'column' }}>
			<div style={{ background: '#0E254D', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.25)', padding: '12px 16px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 4, background: '#0E254D', border: '1px solid #000', borderRadius: 12 }}>
					<button onClick={() => setMode('attack')} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #000', background: mode === 'attack' ? 'linear-gradient(180deg, #0078FD 25%, #014ACB 100%)' : 'transparent', color: '#fff', boxShadow: mode === 'attack' ? 'inset 0 -4px 0 rgba(3,58,152,1)' : undefined }}>Attack</button>
					<button onClick={() => setMode('defence')} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #000', background: mode === 'defence' ? 'linear-gradient(180deg, #0078FD 25%, #014ACB 100%)' : 'transparent', color: '#fff', boxShadow: mode === 'defence' ? 'inset 0 -4px 0 rgba(3,58,152,1)' : undefined }}>Defence</button>
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<button onClick={onOpenClans} aria-label="Chat" style={{ width: 44, height: 44, borderRadius: 8, border: '1px solid #000', background: 'linear-gradient(180deg, #B3FD09 25%, #9CDF02 100%)', boxShadow: 'inset 0 -4px 0 #5C8401' }}>
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto' }}>
							<path d="M4 6.5C4 5.12 5.12 4 6.5 4h11C18.88 4 20 5.12 20 6.5v7c0 1.38-1.12 2.5-2.5 2.5H9l-4 4v-4.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</button>
					<div ref={menuRef} style={{ position: 'relative' }}>
						<button onClick={onToggleMenu} aria-label="User" style={{ width: 44, height: 44, borderRadius: 8, border: '1px solid #000', background: 'linear-gradient(180deg, #B3FD09 25%, #9CDF02 100%)', boxShadow: 'inset 0 -4px 0 #5C8401' }}>
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto' }}>
								<path d="M12 12a4 4 0 100-8 4 4 0 000 8z" stroke="white" strokeWidth="1.5" />
								<path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
							</svg>
						</button>
					</div>
				</div>
			</div>
			<div style={{ height: 34, display: 'grid', placeItems: 'center' }}>
				<div style={{ width: 140, height: 5, borderRadius: 2.5, background: '#fff' }} />
			</div>
		</div>
	);
}
