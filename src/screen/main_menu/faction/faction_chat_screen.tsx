import type { ReactElement } from 'react';
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import background from '../../../assets/main_menu/menu_background.png';
import ChatNavigationBar from './widgets/chat/ChatNavigationBar';
import ChatMessageBubble from './widgets/chat/ChatMessageBubble';
import ChatInputPanel from './widgets/chat/ChatInputPanel';
import FactionHeader from './widgets/FactionHeader';
import MainMenuFooter, { type NavItemKey } from './widgets/MainMenuFooter';
import { chatApi, type ChatMessage as ApiChatMessage } from '../../../api/chat';
import { fetchMyFaction, fetchMyFactionMembers, type FactionSummary } from '../../../api/fractions';

interface FactionChatScreenProps {
	onBackClick?: () => void;
	onNavigate?: (item: NavItemKey) => void;
}

interface Message {
	id: string;
	username: string;
	message: string;
	timestamp: string;
	isCurrentUser: boolean;
}

export default function FactionChatScreen({ onBackClick, onNavigate }: FactionChatScreenProps = {}): ReactElement {
	const [activeNavItem, setActiveNavItem] = useState<NavItemKey>('FACTION');
	const [messages, setMessages] = useState<Message[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [currentUserId, setCurrentUserId] = useState<string | null>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	
	// Faction data
	const [factionData, setFactionData] = useState<FactionSummary | null>(null);
	const [membersTotal, setMembersTotal] = useState<number>(0);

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

	const convertApiMessage = (apiMsg: ApiChatMessage, currentUserId: string | null): Message => {
		const createdAt = new Date(apiMsg.created_at);
		return {
			id: apiMsg.id,
			username: apiMsg.user_id === currentUserId ? 'You' : 'Username',
			message: apiMsg.text,
			timestamp: formatTime(createdAt),
			isCurrentUser: apiMsg.user_id === currentUserId,
		};
	};

	// Загрузка сообщений и данных фракции при монтировании
	useEffect(() => {
		const loadData = async () => {
			try {
				setIsLoading(true);
				setError(null);
				
				// Загружаем данные параллельно
				const [messagesResponse, factionResponse, membersResponse] = await Promise.all([
					chatApi.getMessages(),
					fetchMyFaction(),
					fetchMyFactionMembers(100, 0)
				]);
				
				// Устанавливаем данные фракции
				setFactionData(factionResponse);
				setMembersTotal(membersResponse.total);
				
				// TODO: В будущем получать реальный user_id из токена после декодирования
				// Пока для тестирования используем фиксированный user_id для токена "test"
				const testUserId = 'de4e0430-26af-4ad2-b883-6bd01dba815b';
				setCurrentUserId(testUserId);
					
				// Сообщения приходят с новыми сверху, разворачиваем для отображения
				const convertedMessages = messagesResponse.messages
					.reverse()
					.map(msg => convertApiMessage(msg, testUserId));
					
				setMessages(convertedMessages);
			} catch (err) {
				console.error('Failed to load data:', err);
				setError(err instanceof Error ? err.message : 'Failed to load data');
				// При ошибке показываем пустой список
				setMessages([]);
			} finally {
				setIsLoading(false);
			}
		};

		loadData();
	}, []);

	const handleSendMessage = async (message: string) => {
		if (!message.trim()) return;
		
		try {
			// Отправляем сообщение через API
			const sentMessage = await chatApi.sendMessage(message);
			
			// Добавляем новое сообщение в список
			const newMessage = convertApiMessage(sentMessage, currentUserId);
			setMessages(prev => [...prev, newMessage]);
		} catch (err) {
			console.error('Failed to send message:', err);
			setError(err instanceof Error ? err.message : 'Failed to send message');
			
			// Fallback: добавляем сообщение локально даже если API не сработал
			const newMessage: Message = {
				id: Date.now().toString(),
				username: 'You',
				message: message,
				timestamp: formatTime(),
				isCurrentUser: true,
			};
			setMessages(prev => [...prev, newMessage]);
		}
	};

	const handleNavigate = (item: NavItemKey) => {
		console.log('Navigate to:', item);
		setActiveNavItem(item);
		
		// Передаем навигацию наружу, если обработчик передан
		if (onNavigate) {
			onNavigate(item);
		}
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
					{factionData && factionData.faction.name && factionData.faction.owner_name ? (
						<FactionHeader 
							teamName={factionData.faction.name}
							ownerName={factionData.faction.owner_name}
							membersCount={membersTotal}
							maxMembers={100}
						/>
					) : (
						<div style={{
							padding: '20px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: '14px',
							color: colors.white,
							backgroundColor: colors.blue_container,
							borderRadius: '8px',
							border: `1px solid ${colors.black}`,
						}}>
							{isLoading ? 'Loading faction data...' : 'Faction data unavailable'}
						</div>
					)}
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
				{/* Loading indicator */}
				{isLoading && (
					<div style={{
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						padding: '20px',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontSize: '14px',
						color: colors.white,
					}}>
						Loading messages...
					</div>
				)}

				{/* Error message */}
				{error && !isLoading && (
					<div style={{
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'center',
						alignItems: 'center',
						padding: '20px',
						margin: '0 16px',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontSize: '12px',
						color: '#ff6b6b',
						backgroundColor: 'rgba(229, 32, 24, 0.1)',
						borderRadius: '8px',
						border: `1px solid #ff6b6b`,
						gap: '8px',
					}}>
						<div style={{ fontSize: '14px', fontWeight: 'bold' }}>Chat is currently unavailable</div>
						<div>{error}</div>
					</div>
				)}

				{/* Only personal messages */}
				{!isLoading && messages.map((msg) => (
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
