import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import type { TaskCategory } from '../../../../mock/tasks';

interface SegmentControlProps {
	activeSegment: TaskCategory;
	onSegmentChange: (segment: TaskCategory) => void;
}

export default function SegmentControl({ activeSegment, onSegmentChange }: SegmentControlProps): ReactElement {
	const segments: { key: TaskCategory; label: string }[] = [
		{ key: 'social', label: 'Social' },
		{ key: 'game', label: 'Game' },
	];

	return (
		<div style={{
			display: 'flex',
			alignItems: 'stretch',
			padding: '4px',
			background: 'rgba(47, 137, 245, 0.2)',
			border: `1px solid ${colors.black}`,
			borderRadius: '12px',
			boxShadow: 'inset 0px 2px 0px 0px rgba(0, 0, 0, 0.25)',
		}}>
			{segments.map((segment) => {
				const isActive = activeSegment === segment.key;
				
				return (
					<button
						key={segment.key}
						onClick={() => onSegmentChange(segment.key)}
					style={{
						flex: 1,
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						gap: '6px',
						padding: '8px 16px',
						background: isActive 
							? 'linear-gradient(180deg, rgba(0, 120, 253, 1) 17%, rgba(1, 74, 203, 1) 100%)' 
							: colors.blue_panel,
						border: isActive ? `1px solid ${colors.black}` : 'none',
						borderRadius: '8px',
						boxShadow: isActive 
							? 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(3, 58, 152, 1)' 
							: 'none',
						cursor: 'pointer',
						position: 'relative',
						overflow: 'hidden',
					}}
					>
					{/* Shine effect for active button - привязан к размеру кнопки */}
					{isActive && (
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: '20px',
							background: 'rgba(255, 255, 255, 0.32)',
							opacity: 0.6,
							pointerEvents: 'none',
							borderRadius: '8px 8px 0 0',
						}} />
					)}

						{/* Button text */}
						<span style={{
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: '16px',
							lineHeight: '20px',
							color: colors.white,
							textShadow: `0px 0.5px 0px ${colors.black}`,
							WebkitTextStroke: `1px ${colors.black}`,
							zIndex: 1,
						}}>
							{segment.label}
						</span>
					</button>
				);
			})}
		</div>
	);
}

