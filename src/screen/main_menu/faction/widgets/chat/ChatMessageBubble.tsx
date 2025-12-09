import type { ReactElement } from 'react';
import { colors } from '../../../../../core/app_colors';

interface ChatMessageBubbleProps {
	username: string;
	message: string;
	timestamp: string;
	isCurrentUser?: boolean;
	isUnknownUser?: boolean;
}

export default function ChatMessageBubble({ 
	username, 
	message, 
	timestamp,
	isCurrentUser = false,
	isUnknownUser = false
}: ChatMessageBubbleProps): ReactElement {
	const bubbleColor = isCurrentUser ? colors.blue_font_outline : colors.blue_container;
	const alignment = isCurrentUser ? 'flex-end' : 'flex-start';
	const bubbleOpacity = isUnknownUser ? 0.5 : 1;

	return (
		<div 
			className="chat-message-appear"
			style={{
				display: 'flex',
				flexDirection: 'column',
				alignItems: alignment,
				width: '100%',
				paddingLeft: isCurrentUser ? '0' : '28px',
				paddingRight: isCurrentUser ? '28px' : '0',
				transformOrigin: isCurrentUser ? 'right' : 'left',
			}}
		>
			<style>
				{`
					@keyframes chatMessageAppear {
						0% {
							transform: scale(0);
							opacity: 0;
						}
						60% {
							transform: scale(1.25);
							opacity: 1;
						}
						100% {
							transform: scale(1);
							opacity: 1;
						}
					}
					
					.chat-message-appear {
						animation: chatMessageAppear 0.4s ease-out;
					}
				`}
			</style>
			<div style={{
				position: 'relative',
				display: 'flex',
				alignItems: 'flex-end',
				maxWidth: '257px',
				opacity: bubbleOpacity,
			}}>
				{/* Message Bubble */}
				<div style={{
					position: 'relative',
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
					alignItems: 'center',
					gap: '4px',
					padding: isCurrentUser ? '8px 12px 12px' : '8px 12px 16px 8px',
					marginLeft: '0',
					marginRight: '0',
			backgroundColor: bubbleColor,
			borderRadius: '16px',
			border: `1px solid ${colors.black}`,
			boxShadow: isCurrentUser 
				? `inset 0px -7px 0px 0px rgba(255, 255, 255, 0.25), inset 0px -6px 0px 0px rgba(61, 129, 250, 1)`
				: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
			width: '239px',
			zIndex: 1,
			overflow: 'hidden', // Обрезаем радиальную тень внутри
				}}>
			{/* Shine effect - полукруг сверху */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '50%',
				background: isCurrentUser 
					? 'radial-gradient(ellipse 100% 100% at 50% 0%, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.25) 75%, transparent 75%)'
					: `radial-gradient(ellipse 100% 100% at 50% 0%, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 75%, transparent 75%)`,
				pointerEvents: 'none',
				zIndex: 1,
			}} />

				{/* Username */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '16px',
					lineHeight: '20px',
					color: colors.blue_font_outline,
					textShadow: `-1px -1px 0 ${colors.blue_font}, 1px -1px 0 ${colors.blue_font}, -1px 1px 0 ${colors.blue_font}, 1px 1px 0 ${colors.blue_font}`,
					alignSelf: 'stretch',
					position: 'relative',
					zIndex: 2,
				} as React.CSSProperties}>
					{username}
				</div>


			{/* Message */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				fontSize: '16px',
				lineHeight: '20px',
				color: '#FFFFFF',
				textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
				alignSelf: 'stretch',
				position: 'relative',
				zIndex: 2,
				wordBreak: 'break-word',
				overflowWrap: 'break-word',
			} as React.CSSProperties}>
				{message}
			</div>

				{/* Timestamp */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '12px',
					lineHeight: '14px',
					color: colors.blue_font_outline,
					textShadow: `-0.5px -0.5px 0 ${colors.blue_font}, 0.5px -0.5px 0 ${colors.blue_font}, -0.5px 0.5px 0 ${colors.blue_font}, 0.5px 0.5px 0 ${colors.blue_font}`,
					alignSelf: 'stretch',
					position: 'relative',
					zIndex: 2,
				} as React.CSSProperties}>
					{timestamp}
				</div>
				</div>
				
				{/* Left triangle tail for other users - снаружи блока с overflow */}
				{!isCurrentUser && (
					<>
						<div
							style={{
								position: 'absolute',
								left: '-13px',
								top: '24px',
								width: 0,
								height: 0,
								borderTop: '0px solid transparent',
								borderBottom: '22px solid transparent',
								borderRight: `14px solid ${colors.black}`,
								zIndex: 0,
							}}
						/>
						<div
							style={{
								position: 'absolute',
								left: '-11px',
								top: '25px',
								width: 0,
								height: 0,
								borderTop: '0px solid transparent',
								borderBottom: '18px solid transparent',
								borderRight: `12px solid ${bubbleColor}`,
								zIndex: 2,
							}}
						/>
					</>
				)}

				{/* Right triangle tail for current user - снаружи блока с overflow */}
				{isCurrentUser && (
					<>
						<div
							style={{
								position: 'absolute',
								right: '-13px',
								top: '24px',
								width: 0,
								height: 0,
								borderTop: '0px solid transparent',
								borderBottom: '22px solid transparent',
								borderLeft: `14px solid ${colors.black}`,
								zIndex: 0,
							}}
						/>
						<div
							style={{
								position: 'absolute',
								right: '-11px',
								top: '25px',
								width: 0,
								height: 0,
								borderTop: '0px solid transparent',
								borderBottom: '18px solid transparent',
								borderLeft: `12px solid ${bubbleColor}`,
								zIndex: 2,
							}}
						/>
					</>
				)}
			</div>
		</div>
	);
}

