import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../../core/app_colors';

interface ChatNavigationBarProps {
	onBackClick: () => void;
	onMenuClick?: () => void;
}

export default function ChatNavigationBar({ onBackClick, onMenuClick }: ChatNavigationBarProps): ReactElement {
	return (
		<div style={{
			width: '100%',
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
			padding: '8px 12px',
			boxSizing: 'border-box',
		}}>
			{/* Back Button */}
			<div 
				onClick={onBackClick}
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: '8.5px',
					padding: '6px 12px',
					backgroundColor: 'rgba(255, 255, 255, 0.1)',
					borderRadius: '24px',
					backdropFilter: 'blur(32px)',
					cursor: 'pointer',
					userSelect: 'none',
				}}
			>
				<svg width="6" height="12" viewBox="0 0 6 12" fill="none">
					<path d="M5 1L1 6L5 11" stroke="white" strokeWidth="1.78" strokeLinecap="round" strokeLinejoin="round"/>
				</svg>
				<span style={{
					fontFamily: 'SF Pro',
					fontWeight: 510,
					fontSize: '16px',
					lineHeight: '20px',
					letterSpacing: '-0.43px',
					color: colors.white,
				}}>
					Back
				</span>
			</div>

			{/* Menu Button */}
			<div 
				onClick={onMenuClick}
				style={{
					display: 'flex',
					alignItems: 'center',
					padding: '6px 12px',
					backgroundColor: 'rgba(255, 255, 255, 0.1)',
					borderRadius: '24px',
					backdropFilter: 'blur(32px)',
					cursor: 'pointer',
					userSelect: 'none',
				}}
			>
				<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
					<circle cx="9" cy="9" r="1.5" fill="white"/>
					<circle cx="14" cy="9" r="1.5" fill="white"/>
					<circle cx="4" cy="9" r="1.5" fill="white"/>
				</svg>
			</div>
		</div>
	);
}
