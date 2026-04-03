import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import TeamCard from './widgets/TeamCard';
import FactionHeader from './widgets/FactionHeader';
import background from '../../../assets/main_menu/menu_background.png';
import { fetchMyFaction, fetchMyFactionMembers, type FactionSummary } from '../../../api/fractions';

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
	const [factionData, setFactionData] = useState<FactionSummary | null>(null);
	const [membersTotal, setMembersTotal] = useState<number>(0);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const loadData = async () => {
			try {
				setLoading(true);
				const [factionResponse, membersResponse] = await Promise.all([
					fetchMyFaction(),
					fetchMyFactionMembers(100, 0)
				]);
				setFactionData(factionResponse);
				setMembersTotal(membersResponse.total);
			} catch (err) {
				console.error('Failed to load faction data:', err);
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, []);

	return (
		<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			width: '100vw',
			height: 'calc(var(--vh, 1vh) * 100)',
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
			{factionData && factionData.faction.name && factionData.faction.owner_name ? (
				<FactionHeader 
					teamName={factionData.faction.name}
					ownerName={factionData.faction.owner_name}
					membersCount={membersTotal}
					maxMembers={100}
					avatarUrl={factionData.faction.avatar_url ?? null}
				/>
			) : (
				<div style={{
					padding: '20px',
					margin: '16px',
					textAlign: 'center',
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontSize: '14px',
					color: colors.white,
					backgroundColor: colors.blue_container,
					borderRadius: '8px',
					border: `1px solid ${colors.black}`,
					width: 'calc(100% - 32px)',
					maxWidth: '420px',
				}}>
					{loading ? 'Loading faction data...' : 'Faction data unavailable'}
				</div>
			)}
			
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
