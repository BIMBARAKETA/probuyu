import type { ReactElement } from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import TeamCard from './widgets/TeamCard';
import FactionHeader from './widgets/FactionHeader';
import background from '../../../assets/main_menu/menu_background.png';

// Mock data updated to match Figma design
const mockFactionData = {
	members: [
		{
			id: '1',
			teamName: 'NAME TEAM',
			ownerName: 'OWNER NAME',
			memberCount: '38/50',
			goldAmount: '554',
		},
		{
			id: '2',
			teamName: 'NAME TEAM',
			ownerName: 'OWNER NAME',
			memberCount: '38/50',
			goldAmount: '554',
		},
		{
			id: '3',
			teamName: 'NAME TEAM',
			ownerName: 'OWNER NAME',
			memberCount: '38/50',
			goldAmount: '554',
		},
		{
			id: '4',
			teamName: 'NAME TEAM',
			ownerName: 'OWNER NAME',
			memberCount: '38/50',
			goldAmount: '554',
		},
		{
			id: '5',
			teamName: 'NAME TEAM',
			ownerName: 'OWNER NAME',
			memberCount: '38/50',
			goldAmount: '554',
		},
		{
			id: '6',
			teamName: 'NAME TEAM',
			ownerName: 'OWNER NAME',
			memberCount: '38/50',
			goldAmount: '554',
		},
	]
};

interface FactionScreenProps {
	// onClose is no longer needed here
}

export default function FactionScreen({}: FactionScreenProps = {}): ReactElement {
	return (
		<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			width: '100vw',
			height: '100vh',
			backgroundColor: colors.blue_dark_container,
			backgroundImage: `url(${background})`,
			backgroundSize: 'auto',
			backgroundPosition: 'center',
			backgroundRepeat: 'no-repeat',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			overflow: 'hidden', // Prevent main scroll
		}}>
			{/* Header */}
			<FactionHeader />
			
			{/* Title */}
			<div style={{
				...BoldTitle(),
				fontSize: 28,
				color: colors.white,
				textTransform: 'uppercase',
				margin: '8px 0',
				textShadow: `2px 2px 4px ${colors.blackShadow}`,
			} as React.CSSProperties}>
				Faction
			</div>

			{/* Factions List */}
			<div style={{
				width: '100%',
				maxWidth: 420,
				padding: '0 16px',
				boxSizing: 'border-box',
				flexGrow: 1,
				overflowY: 'auto', // Allow list to scroll
				paddingBottom: '80px', // Add space for the footer again
				// paddingBottom: '80px', // Removed space for the footer
			}}>
				{mockFactionData.members.map((member) => (
					<TeamCard
						key={member.id}
						teamName={member.teamName}
						ownerName={member.ownerName}
						memberCount={member.memberCount}
						goldAmount={member.goldAmount}
					/>
				))}
			</div>

			{/* Footer is now in MainMenuScreen */}
			{/* <MainMenuFooter onMapClick={onClose} /> */}
		</div>
	);
}
