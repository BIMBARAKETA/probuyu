import type { ReactElement } from 'react';
import React, { useState, useRef, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import background from '../../../assets/main_menu/menu_background.png';
import ChatNavigationBar from './widgets/ChatNavigationBar';
import ChatMessageBubble from './widgets/ChatMessageBubble';
import ChatInputPanel from './widgets/ChatInputPanel';
import FactionHeader from './widgets/FactionHeader';
import MainMenuFooter, { type NavItemKey } from './widgets/MainMenuFooter';

// Helper function to get mock timestamp
const getMockTimestamp = (minutesAgo: number): string => {
	const date = new Date();
	date.setMinutes(date.getMinutes() - minutesAgo);
	const day = date.getDate().toString().padStart(2, '0');
	const month = (date.getMonth() + 1).toString().padStart(2, '0');
	const hours = date.getHours().toString().padStart(2, '0');
	const minutes = date.getMinutes().toString().padStart(2, '0');
	return `${day}.${month} ${hours}:${minutes}`;
};

// Mock data for testing
const mockMessages = [
	{ id: '1', username: 'Username', message: 'When are we going to attack?', timestamp: getMockTimestamp(90), isCurrentUser: false },
	{ id: '2', username: 'You', message: 'Hello, my team', timestamp: getMockTimestamp(85), isCurrentUser: true },
	{ id: '3', username: 'Username', message: 'When are we going to attack?', timestamp: getMockTimestamp(60), isCurrentUser: false },
	{ id: '4', username: 'Username', message: 'Hello, my friends', timestamp: getMockTimestamp(45), isCurrentUser: false },
	{ id: '5', username: 'You', message: 'Rather, an upgrade is needed.', timestamp: getMockTimestamp(30), isCurrentUser: true },
	{ id: '6', username: 'Username', message: 'When are we going to attack?', timestamp: getMockTimestamp(15), isCurrentUser: false },
];

interface FactionChatScreenProps {
	onBackClick?: () => void;
}

interface Message {
	id: string;
	username: string;
	message: string;
	timestamp: string;
	isCurrentUser: boolean;
}

export default function FactionChatScreen({ onBackClick }: FactionChatScreenProps = {}): ReactElement {
	const [activeNavItem, setActiveNavItem] = useState<NavItemKey>('FACTION');
	const [messages, setMessages] = useState<Message[]>(mockMessages);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const formatTime = (date: Date = new Date()) => {
		const day = date.getDate().toString().padStart(2, '0');
		const month = (date.getMonth() + 1).toString().padStart(2, '0');
		const hours = date.getHours().toString().padStart(2, '0');
		const minutes = date.getMinutes().toString().padStart(2, '0');
		return `${day}.${month} ${hours}:${minutes}`;
	};

	const handleSendMessage = (message: string) => {
		if (!message.trim()) return;
		
		const newMessage: Message = {
			id: Date.now().toString(),
			username: 'You',
			message: message,
			timestamp: formatTime(),
			isCurrentUser: true,
		};

		setMessages(prev => [...prev, newMessage]);
	};

	const handleNavigate = (item: NavItemKey) => {
		console.log('Navigate to:', item);
		setActiveNavItem(item);
		// TODO: Implement navigation logic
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
				paddingBottom: '180px', // Space for input panel + bottom bar
				display: 'flex',
				flexDirection: 'column',
				gap: '12px',
			}}>
				{/* Only personal messages */}
				{messages.map((msg) => (
					<ChatMessageBubble key={msg.id} {...msg} />
				))}
				<div ref={messagesEndRef} />
			</div>

			{/* Fixed Bottom Section with Input Panel and Navigation Bar */}
			<div style={{
				position: 'fixed',
				bottom: 0,
				left: 0,
				width: '100%',
				display: 'flex',
				flexDirection: 'column',
				zIndex: 100,
			}}>
				{/* Input Panel */}
				<ChatInputPanel onSendMessage={handleSendMessage} />

				{/* Bottom Navigation Bar */}
				<MainMenuFooter 
					activeItem={activeNavItem} 
					onNavigate={handleNavigate}
					disableFixedPosition={true}
				/>
			</div>
		</div>
	);
}
