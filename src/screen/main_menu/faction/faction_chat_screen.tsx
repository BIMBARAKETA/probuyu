import type { ReactElement } from 'react';
import { useMemo, useState, useRef, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import background from '../../../assets/main_menu/menu_background.png';
import ChatMessageBubble from './widgets/chat/ChatMessageBubble';
import ChatInputPanel from './widgets/chat/ChatInputPanel';
import FactionHeader from './widgets/FactionHeader';
import { type NavItemKey } from './widgets/MainMenuFooter';
import { chatApi, type ChatMessage as ApiChatMessage } from '../../../api/chat';
import { fetchMyFaction, fetchMyFactionMembers, type FactionSummary, type FactionMember } from '../../../api/fractions';
import { getWebSocket, type MessageSentData } from '../../../api/websocket';
import { useUserProfile } from '../../../contexts/UserProfileContext';
import { useNavigation } from '../../../contexts/NavigationContext';

interface FactionChatScreenProps {
	onNavigate?: (item: NavItemKey) => void;
}

interface Message {
	id: string;
	username: string;
	message: string;
	timestamp: string;
	isCurrentUser: boolean;
	isUnknownUser?: boolean;
}

export default function FactionChatScreen({ onNavigate }: FactionChatScreenProps = {}): ReactElement {
	// console.log('🚀 FactionChatScreen mounted - VERSION 2.0');
	
	const { profile, isUserInFaction, factionLoading } = useUserProfile();
	const { setCurrentScreen } = useNavigation();
	
	const [activeNavItem, setActiveNavItem] = useState<NavItemKey>('FACTION');
	const [messages, setMessages] = useState<Message[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const currentUserIds = useMemo(() => {
		const ids = new Set<string>();
		if (profile?.id) ids.add(String(profile.id));
		if (profile?.telegram_id !== undefined && profile?.telegram_id !== null) ids.add(String(profile.telegram_id));
		return ids;
	}, [profile?.id, profile?.telegram_id]);
	const resolvedChatUserIdRef = useRef<string | null>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	
	// Faction data
	const [factionData, setFactionData] = useState<FactionSummary | null>(null);
	const [membersTotal, setMembersTotal] = useState<number>(0);
	const [, setMembers] = useState<FactionMember[]>([]);
	const userIdToName = useRef<Record<string, string>>({});
	
	// Если пользователь не в фракции, возвращаемся на экран фракций
	useEffect(() => {
		if (!factionLoading && !isUserInFaction) {
			console.log('⚠️ User not in faction, redirecting to FACTION screen');
			setCurrentScreen('FACTION');
		}
	}, [isUserInFaction, factionLoading, setCurrentScreen]);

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

	const isMessageFromCurrentUser = (messageUserId: string | null, resolvedChatUserId?: string | null): boolean => {
		if (!messageUserId) return false;
		const uid = String(messageUserId);
		if (resolvedChatUserId && uid === String(resolvedChatUserId)) return true;
		return currentUserIds.has(uid);
	};

	const convertApiMessage = (
		apiMsg: ApiChatMessage | MessageSentData,
		opts?: { forceCurrentUser?: boolean; resolvedChatUserId?: string | null }
	): Message => {
		const createdAt = new Date(apiMsg.created_at);
		const messageUserId = apiMsg.user_id;
		const isCurrentUser =
			opts?.forceCurrentUser ??
			isMessageFromCurrentUser(messageUserId, opts?.resolvedChatUserId);
		
		// Определяем имя пользователя:
		// 1. Если это текущий пользователь - "You"
		// 2. Если пользователь найден в текущих участниках - используем его имя
		// 3. Если пользователь вышел из фракции - "Предатель"
		let username = 'Предатель';
		let isUnknownUser = false;
		
		if (isCurrentUser) {
			username = 'You';
		} else if (messageUserId && userIdToName.current[messageUserId]) {
			// Пользователь состоит во фракции
			username = userIdToName.current[messageUserId];
		} else {
			// Пользователь вышел из фракции
			username = 'Предатель';
			isUnknownUser = true;
		}
		
		return {
			id: apiMsg.id,
			username: username,
			message: apiMsg.text,
			timestamp: formatTime(createdAt),
			isCurrentUser,
			isUnknownUser,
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
				setMembers(membersResponse.members);
				
			// Populate userIdToName map
			// console.log('👥 Members loaded:', membersResponse.members);
			const nameMap: Record<string, string> = {};
			membersResponse.members.forEach(member => {
				// console.log('👤 Processing member:', {
				// 	user_id: member.user_id,
				// 	first_name: member.first_name
				// });
				if (member.user_id && member.first_name) {
					nameMap[member.user_id] = member.first_name;
				}
			});
			// console.log('📋 userIdToName map populated:', nameMap);
			userIdToName.current = nameMap;
			
			// Резолвим "мой" user_id так, как он представлен в чате/фракции (members.user_id)
			let resolvedChatUserId: string | null = null;
			for (const member of membersResponse.members) {
				if (currentUserIds.has(String(member.user_id))) {
					resolvedChatUserId = member.user_id;
					break;
				}
			}
			// Фоллбек: если в профиле нет подходящего id/telegram_id, но имя уникально в списке — используем его
			if (!resolvedChatUserId && profile?.first_name) {
				const sameName = membersResponse.members.filter(m => (m.first_name ?? '').trim() === profile.first_name.trim());
				if (sameName.length === 1) {
					resolvedChatUserId = sameName[0].user_id;
				}
			}
			resolvedChatUserIdRef.current = resolvedChatUserId;
				
			// Сообщения приходят с новыми сверху, разворачиваем для отображения
			const convertedMessages = messagesResponse.messages
				.reverse()
				.map(msg => convertApiMessage(msg, { resolvedChatUserId }));
				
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
	}, [currentUserIds]); // Загружаем сообщения после появления идентификаторов пользователя

	// WebSocket подключение для реал-тайм сообщений
	useEffect(() => {
		// console.log('✅ useEffect [WEBSOCKET HANDLER] triggered!');
		// console.log('🔧 Setting up WebSocket handler, currentUserId:', currentUserId);
		
		if (currentUserIds.size === 0) {
			// console.log('⏳ Waiting for currentUserIds to be loaded...');
			return;
		}
		
		// console.log('✅ currentUserId loaded, proceeding to setup handler...');
		
		const ws = getWebSocket();
		
		const messageHandler = (data: MessageSentData) => {
			// console.log('📨 WebSocket message handler called!', data);
			
			// Конвертируем и добавляем сообщение
			const newMessage = convertApiMessage(data, { resolvedChatUserId: resolvedChatUserIdRef.current });
			
			// console.log('✅ Converted message:', newMessage);
			
			setMessages(prev => {
				// console.log('📋 Current messages count:', prev.length);
				
				// Проверяем, нет ли уже такого сообщения (по ID)
				if (prev.some(msg => msg.id === newMessage.id)) {
					// console.log('⚠️ Message already exists, skipping');
					return prev;
				}
				
				// console.log('➕ Adding new message to list');
				return [...prev, newMessage];
			});
		};
		
		// Настраиваем обработчик новых сообщений
		ws.setHandlers({
			onMessageSent: messageHandler
		});
		
		// console.log('✅ WebSocket handler set up successfully');

		return () => {
			// console.log('🧹 Cleaning up WebSocket handler (component unmounting)');
			// Не удаляем обработчик здесь, так как WebSocket глобальный
			// и может использоваться в других местах
			// ws.setHandlers({
			// 	onMessageSent: undefined
			// });
		};
	}, [currentUserIds]); // Пересоздаем обработчик при изменении идентификаторов пользователя

	const handleSendMessage = async (message: string) => {
		if (!message.trim()) return;
		
		try {
			// Отправляем сообщение через API
			const sentMessage = await chatApi.sendMessage(message);

			// Сразу показываем сообщение (если WebSocket тоже пришлёт — дедуп по id не даст дубль)
			const newMessage = convertApiMessage(sentMessage, { forceCurrentUser: true });
			setMessages(prev => (prev.some(m => m.id === newMessage.id) ? prev : [...prev, newMessage]));
		} catch (err) {
			console.error('Failed to send message:', err);
			setError(err instanceof Error ? err.message : 'Failed to send message');
			
			// Fallback: добавляем сообщение локально если API не сработал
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
		// console.log('Navigate to:', item);
		setActiveNavItem(item);
		
		// Передаем навигацию наружу, если обработчик передан
		if (onNavigate) {
			onNavigate(item);
		}
	};
	void activeNavItem;
	void handleNavigate;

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
			zIndex: 100,
		}}>
		{/* Top Section with Navigation and Header */}
		<div style={{
			width: '100%',
			backgroundColor: '#0E254D',
			boxShadow: 'inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px rgba(1, 20, 55, 1)',
			borderRadius: '0px 0px 12px 12px',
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

	{/* Chat Messages Area */}
	<div 
		className="chat-messages-scroll"
		style={{
			flex: 1,
			overflowY: 'auto',
			padding: '24px 0',
			paddingBottom: '198px', // Space for input panel + bottom bar (74px panel + 94px footer + 30px extra)
			display: 'flex',
			flexDirection: 'column',
			gap: '12px',
			scrollbarWidth: 'none', // Firefox
			msOverflowStyle: 'none', // IE/Edge
		} as React.CSSProperties}
		>
			<style>
				{`
					.chat-messages-scroll::-webkit-scrollbar {
						display: none; /* Chrome, Safari, Opera */
					}
				`}
			</style>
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
		bottom: '94px',
		left: 0,
		width: '100%',
		display: 'flex',
		flexDirection: 'column',
		zIndex: 103,
		gap: 0,
		margin: 0,
	}}>
			{/* Input Panel */}
			<ChatInputPanel onSendMessage={handleSendMessage} />

				{/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}
			</div>
		</div>
	);
}
