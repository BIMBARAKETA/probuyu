import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';
import '../../core/fonts';
import { ModalContainer } from '../../shared/widgets/containers';
import FactionHeader from '../main_menu/faction/widgets/FactionHeader';
import TeamCard from '../main_menu/faction/widgets/TeamCard';
import ChatNavigationBar from '../main_menu/faction/widgets/chat/ChatNavigationBar';
import ChatMessageBubble from '../main_menu/faction/widgets/chat/ChatMessageBubble';
import ChatInputPanel from '../main_menu/faction/widgets/chat/ChatInputPanel';
import { BoldTitle } from '../../core/text_styles';
import { colors } from '../../core/app_colors';

interface TileModalTestProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test') => void;
}

// Mock данные
const mockTeams = [
	{
		id: '1',
		teamName: 'NAME TEAM',
		ownerName: 'OWNER NAME',
		memberCount: '38/50',
		goldAmount: '554',
	},
	{
		id: '2',
		teamName: 'NAME TEAM 2',
		ownerName: 'OWNER NAME 2',
		memberCount: '25/50',
		goldAmount: '1200',
	},
];

const mockMessages = [
	{
		id: '1',
		username: 'Player1',
		message: 'Hello everyone!',
		timestamp: '12:30',
		isCurrentUser: false,
	},
	{
		id: '2',
		username: 'You',
		message: 'Hi there!',
		timestamp: '12:31',
		isCurrentUser: true,
	},
];

export default function TileModal_Test({ onClose }: TileModalTestProps): ReactElement {
	const [, setMessage] = useState('');

	const handleSendMessage = (msg: string) => {
		console.log('Message sent:', msg);
		setMessage('');
	};

	return (
		<ModalContainer onClose={onClose} width={400} height={700} animateAppear appearDurationMs={400} title="Test Faction Components">
			<div style={{ 
				width: '100%', 
				height: '100%', 
				overflowY: 'auto', 
				padding: '16px',
				display: 'flex',
				flexDirection: 'column',
				gap: '24px',
			}}>
				
			{/* Секция 1: FactionHeader */}
			<div style={{ borderBottom: `2px solid ${colors.blue_container}`, paddingBottom: '16px' }}>
				<div style={{ 
					...BoldTitle(), 
					fontSize: 18, 
					color: colors.white, 
					marginBottom: '12px',
					textAlign: 'center',
				}}>
					1. Faction Header
				</div>
				<FactionHeader />
			</div>

			{/* Секция 2: Team Cards */}
			<div style={{ borderBottom: `2px solid ${colors.blue_container}`, paddingBottom: '16px' }}>
				<div style={{ 
					...BoldTitle(), 
					fontSize: 18, 
					color: colors.white, 
					marginBottom: '12px',
					textAlign: 'center',
				}}>
					2. Team Cards
				</div>
				{mockTeams.map((team) => (
					<div key={team.id} style={{ marginBottom: '12px' }}>
						<TeamCard
							teamName={team.teamName}
							ownerName={team.ownerName}
							memberCount={team.memberCount}
							goldAmount={team.goldAmount}
						/>
					</div>
				))}
			</div>

			{/* Секция 3: Chat Navigation Bar */}
			<div style={{ borderBottom: `2px solid ${colors.blue_container}`, paddingBottom: '16px' }}>
				<div style={{ 
					...BoldTitle(), 
					fontSize: 18, 
					color: colors.white, 
					marginBottom: '12px',
					textAlign: 'center',
				}}>
					3. Chat Navigation Bar
				</div>
				<ChatNavigationBar 
					onBackClick={() => console.log('Back clicked')}
					onMenuClick={() => console.log('Menu clicked')}
				/>
			</div>

			{/* Секция 4: Chat Messages */}
			<div style={{ borderBottom: `2px solid ${colors.blue_container}`, paddingBottom: '16px' }}>
					<div style={{ 
						...BoldTitle(), 
						fontSize: 18, 
						color: colors.white, 
						marginBottom: '12px',
						textAlign: 'center',
					}}>
						4. Chat Message Bubbles
					</div>
					{mockMessages.map((msg) => (
						<div key={msg.id} style={{ marginBottom: '8px' }}>
							<ChatMessageBubble {...msg} />
						</div>
					))}
				</div>

				{/* Секция 5: Chat Input Panel */}
				<div style={{ paddingBottom: '16px' }}>
					<div style={{ 
						...BoldTitle(), 
						fontSize: 18, 
						color: colors.white, 
						marginBottom: '12px',
						textAlign: 'center',
					}}>
						5. Chat Input Panel
					</div>
					<ChatInputPanel onSendMessage={handleSendMessage} />
				</div>

			</div>
		</ModalContainer>
	);
}

