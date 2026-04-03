import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import gerbIcon from '../../../../assets/main_menu/faction_screen/gerb.png';
import peopleIcon from '../../../../assets/main_menu/faction_screen/people.png';

interface FactionHeaderProps {
	teamName: string;
	ownerName: string;
	membersCount: number;
	maxMembers: number;
	avatarUrl?: string | null;
	/** false — только число участников (например в чате), без «/max» */
	showMemberCap?: boolean;
}

export default function FactionHeader({ 
	teamName, 
	ownerName,
	membersCount,
	maxMembers,
	avatarUrl = null,
	showMemberCap = true,
}: FactionHeaderProps): ReactElement {
	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'row',
			justifyContent: 'center',
			alignItems: 'flex-end',
			gap: '12px',
			padding: '0px 16px 16px 16px',
			height: 'calc(122px + var(--safe-area-top))',
			paddingTop: 'var(--safe-area-top)',
			boxSizing: 'border-box',
			backgroundColor: '#0E254D',
			borderRadius: '8px',
			boxShadow: 'inset 0px -6px 0px 0px #011437, inset 0px -7px 0px 0px #3e5171',
		}}>
		{/* Новый контейнер с стилем как у сообщений слева */}
		<div style={{
			position: 'relative',
			width: '100%',
			height: '70px',
			backgroundColor: colors.blue_container,
			borderRadius: '16px',
			border: `1px solid ${colors.black}`,
			boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
			overflow: 'hidden',
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
			gap: '12px',
			padding: '0 12px',
		}}>
			{/* Shine effect - полукруг сверху */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '50%',
				background: `radial-gradient(ellipse 100% 100% at 50% 0%, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 75%, transparent 75%)`,
				pointerEvents: 'none',
				zIndex: 1,
			}} />

		{/* Team Emblem - 39x48 */}
		<div style={{
			width: '39px',
			height: '48px',
			flexShrink: 0,
			position: 'relative',
			zIndex: 2,
			marginTop: '-6px',
		}}>
			{avatarUrl && (
				<img
					src={avatarUrl}
					alt="Faction avatar"
					style={{
						position: 'absolute',
						top: 4,
						left: 2,
						width: 36,
						height: 36,
						objectFit: 'cover',
						zIndex: 1,
						pointerEvents: 'none',
						clipPath: 'polygon(0px 4px, 36px 4px, 36px 22px, 31px 22px, 31px 36px, 5px 36px, 5px 22px, 0px 22px)',
						WebkitClipPath: 'polygon(0px 4px, 36px 4px, 36px 22px, 31px 22px, 31px 36px, 5px 36px, 5px 22px, 0px 22px)',
					}}
				/>
			)}
			<div style={{
				position: 'absolute',
				inset: 0,
				backgroundImage: `url(${gerbIcon})`,
				backgroundSize: 'cover',
				backgroundPosition: 'center',
				zIndex: 2,
				pointerEvents: 'none',
			}} />
		</div>

			{/* Team Info */}
			<div style={{
				flex: 1,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				position: 'relative',
				zIndex: 2,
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
			position: 'relative',
			zIndex: 2,
			marginTop: '-4px',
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
					fontSize: '18px',
					lineHeight: '18px',
					letterSpacing: '-0.04em',
					color: '#FFFFFF',
					textShadow: `0px 1px 0px ${colors.black}`,
					WebkitTextStroke: `0.7px ${colors.black}`,
				}}>
					{showMemberCap ? `${membersCount}/${maxMembers}` : membersCount}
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
		</div>
	);
}
