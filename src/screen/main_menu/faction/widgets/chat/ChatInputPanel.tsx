import type { ReactElement } from 'react';
import { useState } from 'react';
import paperplaneIcon from '../../../../../assets/common/paperplane.png';
import Button from '../../../../../shared/widgets/active_elements/Button';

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
			alignItems: 'flex-end',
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
				minHeight: '44px',
			}}>
				<textarea
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={placeholder}
					rows={1}
					className="chat-textarea-scroll"
					style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '16px',
						lineHeight: '20px',
						color: '#FFFFFF',
						textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
						backgroundColor: 'transparent',
						border: 'none',
						outline: 'none',
						width: '100%',
						resize: 'none',
						overflow: 'auto',
						minHeight: '20px',
						maxHeight: '100px',
						scrollbarWidth: 'none',
						msOverflowStyle: 'none',
					} as React.CSSProperties}
					onInput={(e) => {
						const target = e.target as HTMLTextAreaElement;
						target.style.height = 'auto';
						target.style.height = `${Math.min(target.scrollHeight, 100)}px`;
					}}
				/>
				<style>
					{`
						textarea::placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						textarea::-webkit-input-placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						textarea::-moz-placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						textarea:-ms-input-placeholder {
							color: rgba(255, 255, 255, 0.45);
							opacity: 1;
						}
						
						.chat-textarea-scroll::-webkit-scrollbar {
							display: none;
						}
					`}
				</style>
			</div>

		{/* Send Button */}
		<Button 
			width={44}
			height={44}
			palette="blue"
			iconSrc={paperplaneIcon}
			iconAlt="Send"
			iconWidth={24}
			iconHeight={24}
			iconOffsetTop={4}
			onClick={handleSend}
		/>
		</div>
	);
}

