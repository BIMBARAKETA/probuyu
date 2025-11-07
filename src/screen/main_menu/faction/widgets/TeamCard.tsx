import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import { ButtonText, SmallCursiveSubTitle } from '../../../../core/text_styles';
import coinIcon from '../../../../assets/common/coin.png';
import peopleIcon from '../../../../assets/main_menu/faction_screen/people.png';
// import crestIcon from '../../../../assets/main_menu/faction_screen/faction_crest.svg';

interface TeamCardProps {
	teamName: string;
	ownerName: string;
	memberCount: string;
	goldAmount: string;
}

export default function TeamCard({ 
	teamName, 
	ownerName, 
	memberCount,
	goldAmount, 
}: TeamCardProps): ReactElement {
	return (
		<div style={{
			position: 'relative',
			width: '100%',
			height: 68,
			background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
			borderRadius: 12,
			boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
			border: `1px solid ${colors.black}`,
			overflow: 'hidden',
			marginBottom: 8,
			display: 'flex',
			alignItems: 'center',
			padding: '0 16px',
			boxSizing: 'border-box',
		}}>

			{/* Faction Crest */}
			{/* <img src={crestIcon} alt="Crest" style={{ width: 48, height: 48, marginRight: '12px' }} /> */}
			<div style={{
				width: 48,
				height: 48,
				marginRight: '12px',
				backgroundColor: colors.blue_shadow,
				border: `1px solid ${colors.blue_elem_shadow_bright}`,
				borderRadius: '8px',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				color: 'white',
				fontSize: '24px'
			}}>
				🛡️
			</div>

			{/* Team Name and Owner */}
			<div style={{ flexGrow: 1 }}>
				<div style={{
					...ButtonText(),
					textTransform: 'none',
					fontSize: 16,
					color: colors.white,
				} as React.CSSProperties}>
					{teamName}
				</div>
				<div style={{
					...SmallCursiveSubTitle({}),
					fontSize: 14,
					color: colors.white,
					opacity: 0.8,
				} as React.CSSProperties}>
					{ownerName}
				</div>
			</div>

			{/* Stats */}
			<div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
				{/* Member Count */}
				<div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
					<img src={peopleIcon} alt="Members" style={{ width: 24, height: 24 }} />
					<span style={{ ...ButtonText(), color: colors.white, fontSize: 14 } as React.CSSProperties}>{memberCount}</span>
				</div>
				{/* Gold Amount */}
				<div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
					<img src={coinIcon} alt="Gold" style={{ width: 24, height: 24, transform: 'scaleX(-1)' }} />
					<span style={{ ...ButtonText(), color: colors.white, fontSize: 14 } as React.CSSProperties}>{goldAmount}</span>
				</div>
			</div>
		</div>
	);
}
