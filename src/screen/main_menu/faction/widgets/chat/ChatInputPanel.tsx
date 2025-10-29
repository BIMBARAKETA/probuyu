import type { ReactElement } from 'react';
import { useState } from 'react';

interface ChatInputPanelProps {
	onSendMessage: (message: string) => void;
	placeholder?: string;
}

export default function ChatInputPanel({ 
	onSendMessage, 
	placeholder = 'Message...' 
}: ChatInputPanelProps): ReactElement {
	const [message, setMessage] = useState('');

	const handleSend = () => {
		if (message.trim()) {
			onSendMessage(message);
			setMessage('');
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	return (
		<div style={{
			display: 'flex',
			alignItems: 'center',
			width: '100%',
			gap: '12px',
			padding: '12px 16px',
			backgroundColor: '#0E254D',
			boxSizing: 'border-box',
		}}>
			{/* Text Input Field */}
			<div style={{
				display: 'flex',
				alignItems: 'center',
				flex: 1,
				padding: '12px',
				background: 'linear-gradient(180deg, rgba(4, 54, 144, 1) 0%, rgba(5, 61, 164, 1) 100%)',
				border: '1px solid #000000',
				borderRadius: '8px',
				boxShadow: 'inset 0px 3px 0px 0px rgba(0, 0, 0, 0.25)',
			}}>
				<input
					type="text"
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={placeholder}
					autoComplete="off"
					style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '16px',
						lineHeight: '20px',
						color: '#FFFFFF',
						WebkitTextStroke: '1px #000000',
						textStroke: '1px #000000',
						paintOrder: 'stroke fill',
						textShadow: 'none',
						backgroundColor: 'transparent',
						border: 'none',
						outline: 'none',
						width: '100%',
						WebkitAppearance: 'none',
					} as React.CSSProperties}
				/>
				<style>
					{`
						input::placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						input::-webkit-input-placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						input::-moz-placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						input:-ms-input-placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
					`}
				</style>
			</div>

			{/* Send Button */}
			<button
				onClick={handleSend}
				style={{
					position: 'relative',
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					width: '44px',
					height: '44px',
					background: 'linear-gradient(180deg, rgba(0, 120, 253, 1) 17%, rgba(1, 74, 203, 1) 100%)',
					border: '1px solid #000000',
					borderRadius: '8px',
					boxShadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(3, 58, 152, 1)',
					cursor: 'pointer',
					overflow: 'hidden',
					padding: 0,
				}}
			>
				{/* Shine effect */}
				<div style={{
					position: 'absolute',
					top: 0,
					left: '-44.4px',
					width: '133.21px',
					height: '24.44px',
					background: 'rgba(255, 255, 255, 0.32)',
					borderRadius: '8px 8px 0 0',
					pointerEvents: 'none',
				}} />

				{/* Paper Plane Icon */}
				<svg 
					width="24" 
					height="24" 
					viewBox="0 0 24 24" 
					fill="none"
					style={{
						position: 'relative',
						zIndex: 1,
					}}
				>
					<path 
						d="M22.5 12.5625L3.75 2.8125L7.5 12.5625L22.5 12.5625ZM22.5 12.5625L3.75 22.3125L7.5 12.5625L22.5 12.5625Z" 
						fill="#FFFFFF" 
						stroke="#000000" 
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path 
						d="M7.5 12.5625L22.5 12.5625" 
						stroke="#000000" 
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</button>
		</div>
	);
}

