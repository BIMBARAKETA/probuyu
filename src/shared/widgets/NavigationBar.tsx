import type { ReactElement } from 'react';
import { colors } from '../../core/app_colors';

interface NavigationBarProps {
	onCloseClick: () => void;
	onMenuClick?: () => void;
	closeButtonText?: string;
	showCloseButton?: boolean;
	showMenuButton?: boolean;
}

export default function NavigationBar({ 
	onCloseClick, 
	onMenuClick,
	closeButtonText = 'Close',
	showCloseButton = true,
	showMenuButton = true,
}: NavigationBarProps): ReactElement {
	return (
		<div style={{
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
		}}>
			{/* Top spacing instead of Status Bar */}
			<div style={{
				width: '100%',
				height: '54px',
			}} />

			{/* Navigation Buttons (Close + Menu) */}
			<div style={{
				display: 'flex',
				flexDirection: 'row',
				justifyContent: 'space-between',
				alignItems: 'center',
				padding: '8px 12px',
				width: '100%',
				boxSizing: 'border-box',
				gap: '216px',
			}}>
				{/* Close Button (Left) */}
				{showCloseButton && (
					<button
						onClick={onCloseClick}
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: '8.5px',
							padding: '6px 12px',
							width: '80.5px',
							height: '32px',
							background: 'rgba(255, 255, 255, 0.1)',
							backdropFilter: 'blur(32px)',
							border: 'none',
							borderRadius: '24px',
							cursor: 'pointer',
						}}
					>
						{/* Arrow Left */}
						<svg width="6" height="12" viewBox="0 0 6 12" fill="none">
							<path d="M5 1L1 6L5 11" stroke="#FFFFFF" strokeWidth="1.78" strokeLinecap="round" strokeLinejoin="round" />
						</svg>

						{/* Text */}
						<span style={{
							fontFamily: 'SF Pro',
							fontWeight: 510,
							fontSize: '16px',
							lineHeight: '20px',
							color: colors.white,
						}}>
							{closeButtonText}
						</span>
					</button>
				)}

				{!showCloseButton && <div />}

				{/* Menu Button (Right) - Three Dots */}
				{showMenuButton && (
					<button
						onClick={onMenuClick}
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: '16px',
							padding: '6px 12px',
							height: '32px',
							background: 'rgba(255, 255, 255, 0.1)',
							backdropFilter: 'blur(32px)',
							border: 'none',
							borderRadius: '24px',
							cursor: 'pointer',
						}}
					>
						{/* Three Dots Icon */}
						<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
							<circle cx="3" cy="9" r="1.5" fill="#FFFFFF" />
							<circle cx="9" cy="9" r="1.5" fill="#FFFFFF" />
							<circle cx="15" cy="9" r="1.5" fill="#FFFFFF" />
						</svg>
					</button>
				)}

				{!showMenuButton && <div />}
			</div>
		</div>
	);
}

