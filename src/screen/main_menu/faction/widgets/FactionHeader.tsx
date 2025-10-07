import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import { ButtonText } from '../../../../core/text_styles';
import userAvatar from '../../../../assets/profile_photos/top1don.jpg';
import defenceIcon from '../../../../assets/main_menu/faction_screen/defence_icon.png';
import attackIcon from '../../../../assets/main_menu/faction_screen/attack_icon.png';
import coinIcon from '../../../../assets/main_menu/faction_screen/coin22.png';


// Props Interface
interface FactionHeaderProps {
	userName?: string;
	userLevel?: number;
	defenceAmount?: string;
	attackAmount?: string;
	goldAmount?: string;
}

// --- Re-designed Sub-components ---

const Stat = ({ icon, value }: { icon: string | ReactElement, value: string }) => (
	<div style={{
		position: 'relative',
		display: 'flex',
		alignItems: 'center',
	}}>
		<div style={{ // Icon container is part of the flex flow to set height, but on top with z-index
			zIndex: 1,
			display: 'flex',
			alignItems: 'center'
		}}>
			{/* The img tag has no sizing styles, so it will render at its natural size */}
			{typeof icon === 'string' ? <img src={icon} alt="stat" /> : icon}
		</div>
		<div style={{ // The dark container for the number
			background: 'rgba(0, 0, 0, 0.4)',
			border: '0.5px solid #000000',
			boxShadow: 'inset 0px 8px 0px rgba(255, 255, 255, 0.1)',
			borderRadius: '4px', // Updated corner radius
			padding: '2px 4px 0px 16px', // Correct padding
			marginLeft: '-16px', // Pulls the container under the icon
			display: 'flex',
			alignItems: 'center',
		}}>
			<span style={{ 
				...ButtonText(), 
				fontSize: 14,
			} as React.CSSProperties}>{value}</span>
		</div>
	</div>
);

const LevelIndicator = ({ level }: { level: number }) => (
	<div style={{
		position: 'absolute',
		left: 0,
		top: -3,
		display: 'flex',
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		padding: '0px 2px',
		width: '19px',
		height: '12px',
		background: '#B3FD09',
		border: '0.5px solid #000000',
		boxShadow: 'inset 0px 4px 0px rgba(255, 255, 255, 0.4)',
		borderRadius: '2px',
		zIndex: 1, // Ensure it's on top of the progress bar
		// Text styles to match Figma
		fontFamily: 'Bowlby One SC, cursive, sans-serif',
		fontWeight: 400,
		fontSize: 10,
		color: colors.black,
		lineHeight: '12px',
	} as React.CSSProperties}>
		{level}
	</div>
);

const LevelProgressBar = () => (
	<div style={{
		width: '91px',
		height: '6px',
		background: 'rgba(0, 0, 0, 0.4)',
		border: '0.5px solid #000000',
		boxShadow: 'inset 0px 4px 0px rgba(255, 255, 255, 0.1)',
		borderRadius: '4px',
		overflow: 'hidden',
	}}>
		<div style={{
			width: '70%', // Mock progress
			height: '100%',
			background: colors.green_grad,
			borderRadius: '4px', // Match parent border-radius for the fill
		}}/>
	</div>
);

const LevelDisplay = ({ level }: { level: number }) => (
    <div style={{
		position: 'relative',
        display: 'flex',
        alignItems: 'center',
        width: '100%',
		paddingLeft: '8px', // Adjust spacing
		marginTop: '4px',
    }}>
        <LevelIndicator level={level} />
        <LevelProgressBar />
    </div>
);

const UserAvatar = () => (
	<img 
		src={userAvatar} 
		alt="User Avatar" 
		style={{ 
			width: 52, 
			height: 52, 
			borderRadius: '16px', 
			border: `3px solid ${colors.green}`,
			marginRight: '-24px',
			zIndex: 1,
			objectFit: 'cover',
		}} 
	/>
);

const UserInfo = ({ userName, userLevel }: { userName: string, userLevel: number }) => (
	<div style={{
		display: 'flex',
		alignItems: 'center',
	}}>
		<UserAvatar />
		<div style={{
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'flex-start',
			padding: '6px 12px 6px 30px',
			gap: '4px',
			background: 'rgba(0, 0, 0, 0.4)',
			border: '0.5px solid #000000',
			boxShadow: 'inset 0px 8px 0px rgba(255, 255, 255, 0.1)',
			borderRadius: '12px',
		}}>
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				color: colors.white,
				fontSize: 12,
				letterSpacing: '-0.03em',
				// borderBottom: '1.5px solid #A040FF', // Removed purple line
				paddingBottom: '2px',
				marginBottom: '2px',
				width: '100%',
			} as React.CSSProperties}>
				{userName}
			</div>
			<LevelDisplay level={userLevel} />
		</div>
	</div>
);

const Resources = ({ defence, attack, gold }: { defence: string, attack: string, gold: string }) => (
	<div style={{ display: 'flex', gap: '12px' }}>
		<Stat icon={defenceIcon} value={defence} />
		<Stat icon={attackIcon} value={attack} />
		<Stat icon={coinIcon} value={gold} />
	</div>
);


// --- Main Header Component ---

export default function FactionHeader({
	userName = "WEERSREEW-1",
	userLevel = 26,
	defenceAmount = "170",
	attackAmount = "276",
	goldAmount = "2100",
}: FactionHeaderProps): ReactElement {
	return (
		<div style={{
			width: '100%',
			maxWidth: 420,
			padding: '8px 16px',
			boxSizing: 'border-box',
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
		}}>
			<UserInfo userName={userName} userLevel={userLevel} />
			<Resources defence={defenceAmount} attack={attackAmount} gold={goldAmount} />
		</div>
	);
}
