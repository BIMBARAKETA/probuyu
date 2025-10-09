import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import background from '../../../assets/main_menu/menu_background.png';
import ChatNavigationBar from './widgets/ChatNavigationBar';
import ChatMessageBubble from './widgets/ChatMessageBubble';
import ChatInputPanel from './widgets/ChatInputPanel';
import FactionHeader from './widgets/FactionHeader';

// Mock data for testing
const mockMessages = [
	{ id: '1', username: 'Username', message: 'When are we going to attack?', timestamp: '1h 30 min', isCurrentUser: false },
	{ id: '2', username: 'You', message: 'Hello, my team', timestamp: '1h 30 min', isCurrentUser: true },
	{ id: '3', username: 'Username', message: 'When are we going to attack?', timestamp: '1h 30 min', isCurrentUser: false },
	{ id: '4', username: 'Username', message: 'Hello, my friends', timestamp: '1h 30 min', isCurrentUser: false },
	{ id: '5', username: 'You', message: 'Rather, an upgrade is needed.', timestamp: '1h 30 min', isCurrentUser: true },
	{ id: '6', username: 'Username', message: 'When are we going to attack?', timestamp: '1h 30 min', isCurrentUser: false },
];

interface FactionChatScreenProps {
	onBackClick?: () => void;
}

export default function FactionChatScreen({ onBackClick }: FactionChatScreenProps = {}): ReactElement {
	const handleSendMessage = (message: string) => {
		console.log('Sending message:', message);
		// TODO: Implement message sending logic
	};

	return (
		<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			width: '100vw',
			height: '100vh',
			backgroundColor: colors.blue_dark_container,
			backgroundImage: `url(${background})`,
			backgroundSize: 'cover',
			backgroundPosition: 'center',
			backgroundRepeat: 'no-repeat',
			display: 'flex',
			flexDirection: 'column',
			overflow: 'hidden',
		}}>
			{/* Top Section with Navigation and Header */}
			<div style={{
				width: '100%',
				backgroundColor: '#0E254D',
				boxShadow: 'inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px rgba(1, 20, 55, 1)',
				borderRadius: '0px 0px 12px 12px',
			}}>
				<ChatNavigationBar 
					onBackClick={onBackClick || (() => console.log('Back clicked'))}
					onMenuClick={() => console.log('Menu clicked')}
				/>
				
				<div style={{
					padding: '8px 16px 16px',
				}}>
					<FactionHeader />
				</div>
			</div>

			{/* Chat Messages Area */}
			<div style={{
				flex: 1,
				overflowY: 'auto',
				padding: '24px 0',
				display: 'flex',
				flexDirection: 'column',
				gap: '12px',
			}}>
				{/* Only personal messages */}
				<ChatMessageBubble {...mockMessages[0]} />
				<ChatMessageBubble {...mockMessages[1]} />
				<ChatMessageBubble {...mockMessages[2]} />
				<ChatMessageBubble {...mockMessages[3]} />
				<ChatMessageBubble {...mockMessages[4]} />
				<ChatMessageBubble {...mockMessages[5]} />
			</div>

			{/* Input Panel at Bottom */}
			<ChatInputPanel onSendMessage={handleSendMessage} />
		</div>
	);
}
