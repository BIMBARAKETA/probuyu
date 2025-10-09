import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../../core/app_colors';

interface ChatMessageBubbleProps {
	username: string;
	message: string;
	timestamp: string;
	isCurrentUser?: boolean;
}

export default function ChatMessageBubble({ 
	username, 
	message, 
	timestamp,
	isCurrentUser = false 
}: ChatMessageBubbleProps): ReactElement {
	const bubbleColor = isCurrentUser ? colors.blue_font_outline : colors.blue_container;
	const alignment = isCurrentUser ? 'flex-end' : 'flex-start';

	return (
		<div style={{
			display: 'flex',
			flexDirection: 'column',
			alignItems: alignment,
			width: '100%',
			paddingLeft: isCurrentUser ? '0' : '28px',
			paddingRight: isCurrentUser ? '28px' : '0',
		}}>
			<div style={{
				position: 'relative',
				display: 'flex',
				alignItems: 'flex-end',
				maxWidth: '257px',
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
						? `inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px rgba(61, 129, 250, 1)`
						: `inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px ${colors.blue_shadow}`,
					width: '239px',
					zIndex: 1,
				}}>
					{/* Shine effect - полукруг сверху */}
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '27px',
						background: 'radial-gradient(ellipse 100% 60% at 50% 0%, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0) 70%)',
						opacity: isCurrentUser ? 0.6 : 0.4,
						borderRadius: isCurrentUser ? '16px 16px 0 0' : '16px 16px 0 0',
						pointerEvents: 'none',
					}} />

					{/* Username */}
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '12px',
						lineHeight: '16px',
						color: colors.blue_font_outline,
						textShadow: `0px 0.5px 0px ${colors.blue_font}`,
						WebkitTextStroke: `1px ${colors.blue_font}`,
						alignSelf: 'stretch',
					}}>
						{username}
					</div>

					{/* Left triangle tail for other users */}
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
									borderBottom: '20px solid transparent',
									borderRight: `13px solid ${colors.black}`,
									zIndex: 0,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									left: '-12px',
									top: '25px',
									width: 0,
									height: 0,
									borderTop: '0px solid transparent',
									borderBottom: '18px solid transparent',
									borderRight: `12px solid ${bubbleColor}`,
									zIndex: 1,
								}}
							/>
						</>
					)}

					{/* Right triangle tail for current user */}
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
									borderBottom: '20px solid transparent',
									borderLeft: `13px solid ${colors.black}`,
									zIndex: 0,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									right: '-12px',
									top: '25px',
									width: 0,
									height: 0,
									borderTop: '0px solid transparent',
									borderBottom: '18px solid transparent',
									borderLeft: `12px solid ${bubbleColor}`,
									zIndex: 1,
								}}
							/>
						</>
					)}

					{/* Message */}
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '14px',
						lineHeight: '18px',
						color: '#FFFFFF',
						textShadow: `0px 0.5px 0px ${colors.black}`,
						WebkitTextStroke: `1px ${colors.black}`,
						alignSelf: 'stretch',
					}}>
						{message}
					</div>

					{/* Timestamp */}
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '10px',
						lineHeight: '12px',
						color: colors.blue_font_outline,
						textShadow: `0px 0.5px 0px ${colors.blue_font}`,
						WebkitTextStroke: `0.7px ${colors.blue_font}`,
						alignSelf: 'stretch',
					}}>
						{timestamp}
					</div>
				</div>
			</div>
		</div>
	);
}
