import type { ReactElement } from 'react';
import type { CSSProperties } from 'react';
import { colors } from '../../../../../core/app_colors';
import { BoldTitle } from '../../../../../core/text_styles';

export type NotificationType = 'attack' | 'upgrade' | 'defense';

interface ChatNotificationProps {
	type: NotificationType;
	message: string;
	icon?: string; // URL or emoji
}

export default function ChatNotification({ type, message, icon }: ChatNotificationProps): ReactElement {
	// Colors based on notification type
	const getColors = () => {
		switch (type) {
			case 'attack':
				return {
					background: 'linear-gradient(180deg, rgba(229, 32, 24, 1) 25%, rgba(194, 27, 20, 1) 100%)',
					shadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(143, 20, 15, 1)',
				};
			case 'upgrade':
				return {
					background: 'linear-gradient(180deg, rgba(179, 253, 9, 1) 25%, rgba(156, 223, 2, 1) 100%)',
					shadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(92, 132, 1, 1)',
				};
			case 'defense':
				return {
					background: 'linear-gradient(180deg, rgba(0, 120, 253, 1) 17%, rgba(1, 74, 203, 1) 100%)',
					shadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(3, 58, 152, 1)',
				};
		}
	};

	const notificationColors = getColors();

	return (
		<div style={{
			display: 'flex',
			justifyContent: 'center',
			alignItems: 'center',
			gap: '12px',
			padding: '8px 12px 12px',
			width: '358px',
			background: notificationColors.background,
			border: '1px solid #000000',
			borderRadius: '16px',
			boxShadow: notificationColors.shadow,
			boxSizing: 'border-box',
		}}>
			{/* Icon */}
			{icon && (
				<div style={{
					width: '28px',
					height: '28px',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontSize: '20px',
				}}>
					{icon}
				</div>
			)}

		{/* Message */}
		<div style={{
			...BoldTitle() as CSSProperties,
			fontSize: 16,
			lineHeight: '20px',
			color: colors.white,
			textShadow: '0px 1px 0px rgba(0, 0, 0, 1)',
			WebkitTextStroke: '1px #000000',
			flex: 1,
		} as CSSProperties}>
				{message}
			</div>
		</div>
	);
}

