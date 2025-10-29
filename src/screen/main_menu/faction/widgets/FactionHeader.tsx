import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import gerbIcon from '../../../../assets/main_menu/faction_screen/gerb.png';
import peopleIcon from '../../../../assets/main_menu/faction_screen/people.png';

interface FactionHeaderProps {
	teamName?: string;
	ownerName?: string;
	membersCount?: number;
	maxMembers?: number;
}

export default function FactionHeader({ 
	teamName = 'name team', 
	ownerName = 'Owner name',
	membersCount = 38,
	maxMembers = 100
}: FactionHeaderProps = {}): ReactElement {
	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'row',
			justifyContent: 'center',
			alignItems: 'center',
			gap: '12px',
			padding: '8px 12px 14px 8px',
			backgroundColor: colors.blue_container,
			borderRadius: '8px',
			border: `1px solid ${colors.black}`,
			boxShadow: `0px 4px 16px 0px rgba(0, 0, 0, 0.16), inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px ${colors.blue_shadow}`,
		}}>
			{/* Shine Effect - TitleBar-Shine полукругом */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '30px',
				background: 'radial-gradient(ellipse 100% 60% at 50% 0%, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0) 70%)',
				pointerEvents: 'none',
				borderRadius: '8px 8px 0 0',
			}} />

			{/* Team Emblem - 39x48 */}
			<div style={{
				width: '39px',
				height: '48px',
				backgroundImage: `url(${gerbIcon})`,
				backgroundSize: 'cover',
				backgroundPosition: 'center',
				flexShrink: 0,
			}} />

			{/* Team Info */}
			<div style={{
				flex: 1,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
			}}>
				{/* Name Team */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '16px',
					lineHeight: '20px',
					color: colors.white,
					textShadow: `0px 1px 0px ${colors.black}`,
					WebkitTextStroke: `1px ${colors.black}`,
				}}>
					{teamName}
				</div>
				
				{/* Owner name */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '14px',
					lineHeight: '18px',
					color: colors.blue_font_outline,
					textShadow: `0px 0.5px 0px ${colors.blue_font}`,
					WebkitTextStroke: `1px ${colors.blue_font}`,
				}}>
					{ownerName}
				</div>
			</div>

			{/* Frame 2147225107 - Members section with gap 20px */}
			<div style={{
				display: 'flex',
				flexDirection: 'row',
				alignItems: 'center',
				gap: '20px',
				height: '40px',
			}}>
				{/* Frame 2147225103 - Members Badge */}
				<div style={{
					position: 'relative',
					display: 'flex',
					flexDirection: 'row',
					justifyContent: 'flex-end',
					alignItems: 'center',
					alignSelf: 'stretch',
					gap: '10px',
					padding: '8px 8px 8px 16px',
					background: 'linear-gradient(180deg, #043690 0%, #053DA4 100%)',
					borderRadius: '6px',
					boxShadow: 'inset 0px 3px 0px 0px rgba(0, 0, 0, 0.25)',
				}}>
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '14px',
						lineHeight: '18px',
						color: '#FFFFFF',
						textShadow: `0px 1px 0px ${colors.black}`,
						WebkitTextStroke: `0.7px ${colors.black}`,
					}}>
						{membersCount}/{maxMembers}
					</div>

					{/* People Icon - absolute positioned x: -16, y: 6 относительно badge */}
					<div style={{
						position: 'absolute',
						left: '-16px',
						top: '6px',
						width: '28px',
						height: '28px',
						backgroundImage: `url(${peopleIcon})`,
						backgroundSize: 'cover',
						backgroundPosition: 'center',
					}} />
				</div>
			</div>
		</div>
	);
}
