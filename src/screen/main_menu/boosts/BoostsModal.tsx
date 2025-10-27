import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import type { NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MemberCardContainer } from '../../../shared/widgets';
import { DonationThinText, SmallCursiveSubTitle } from '../../../core/text_styles';
import attackIcon from '../../../assets/tile-info/attack.svg?url';
import defenceIcon from '../../../assets/tile-info/defend.svg?url';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg?url';
import miniLightningIcon from '../../../assets/chests/minilightning.svg?url';
import chestIcon from '../../../assets/main_menu/chest_icon.svg?url';
import starIcon from '../../../assets/main_menu/star.svg?url';

interface BoostsModalProps {
	onClose: () => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
}

export default function BoostsModal({ onClose }: BoostsModalProps): ReactElement {
	
	return (
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		width: '100%',
		height: '100%',
		zIndex: 39,
	}} onClick={onClose}>
		<div style={{
			position: 'fixed',
			bottom: 0,
			left: '50%',
			transform: 'translateX(-50%)',
			width: 390,
			height: 644,
			background: colors.blue_dark_container,
			display: 'flex',
			flexDirection: 'column',
			zIndex: 40,
			overflow: 'hidden',
		}} onClick={(e) => e.stopPropagation()}>
			<SubmenuHeader title="BOOSTS" />

			{/* 5 карточек */}
			<MemberCardContainer top={88} width={358} height={64}>
				<img src={attackIcon} alt="attack" style={{
					position: 'absolute',
					top: 14,
					left: 12,
					width: 28,
					height: 28
				}} />
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 9,
					left: 52,
					fontSize: 16,
					color: colors.white,
				} as React.CSSProperties}>
					Attack Boost
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					position: 'absolute',
					bottom: 10,
					left: 52,
					fontSize: 14,
					color: colors.blue_cyan_grad_bright,
					WebkitTextStroke: `0.5px ${colors.black}`,
					letterSpacing: '0.3px',
				} as React.CSSProperties}>
					+10% DAMAGE
				</div>
				
				{/* Прямоугольник с ценой */}
				<div style={{
					position: 'absolute',
					top: 8,
					right: 12,
					width: 'auto',
					height: 40,
					background: colors.blue_shadow,
					boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
					borderRadius: 8,
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					paddingRight: 8,
					paddingLeft: 16,
					whiteSpace: 'nowrap'
				}}>
					{/* Star */}
					<div style={{
						position: 'absolute',
						top: '50%',
						left: -13,
						width: 26,
						height: 26,
						backgroundImage: `url(${starIcon})`,
						backgroundSize: 'contain',
						backgroundRepeat: 'no-repeat',
						backgroundPosition: 'center',
						transform: 'translateY(-50%)'
					}} />
					{/* Текст суммы */}
					<div style={{
						...DonationThinText(),
						fontSize: 13,
						textTransform: 'none'
					} as React.CSSProperties}>
						100
					</div>
				</div>
			</MemberCardContainer>
			
			<MemberCardContainer top={164} width={358} height={64}>
				<img src={defenceIcon} alt="defence" style={{
					position: 'absolute',
					top: 14,
					left: 12,
					width: 28,
					height: 28
				}} />
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 9,
					left: 52,
					fontSize: 16,
					color: colors.white,
				} as React.CSSProperties}>
					Defense Boost
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					position: 'absolute',
					bottom: 10,
					left: 52,
					fontSize: 14,
					color: colors.blue_cyan_grad_bright,
					WebkitTextStroke: `0.5px ${colors.black}`,
					letterSpacing: '0.3px',
				} as React.CSSProperties}>
					+10% DEFENSE
				</div>
				
				{/* Прямоугольник с ценой */}
				<div style={{
					position: 'absolute',
					top: 8,
					right: 12,
					width: 'auto',
					height: 40,
					background: colors.blue_shadow,
					boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
					borderRadius: 8,
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					paddingRight: 8,
					paddingLeft: 16,
					whiteSpace: 'nowrap'
				}}>
					{/* Star */}
					<div style={{
						position: 'absolute',
						top: '50%',
						left: -13,
						width: 26,
						height: 26,
						backgroundImage: `url(${starIcon})`,
						backgroundSize: 'contain',
						backgroundRepeat: 'no-repeat',
						backgroundPosition: 'center',
						transform: 'translateY(-50%)'
					}} />
					{/* Текст суммы */}
					<div style={{
						...DonationThinText(),
						fontSize: 13,
						textTransform: 'none'
					} as React.CSSProperties}>
						200
					</div>
				</div>
			</MemberCardContainer>
			
			<MemberCardContainer top={240} width={358} height={64}>
				<img src={coinIcon} alt="coin" style={{
					position: 'absolute',
					top: 14,
					left: 12,
					width: 28,
					height: 28
				}} />
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 9,
					left: 52,
					fontSize: 16,
					color: colors.white,
				} as React.CSSProperties}>
					Gold Rush
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					position: 'absolute',
					bottom: 10,
					left: 52,
					fontSize: 14,
					color: colors.blue_cyan_grad_bright,
					WebkitTextStroke: `0.5px ${colors.black}`,
					letterSpacing: '0.3px',
				} as React.CSSProperties}>
					+20% GOLD MINING
				</div>
				
				{/* Прямоугольник с ценой */}
				<div style={{
					position: 'absolute',
					top: 8,
					right: 12,
					width: 'auto',
					height: 40,
					background: colors.blue_shadow,
					boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
					borderRadius: 8,
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					paddingRight: 8,
					paddingLeft: 16,
					whiteSpace: 'nowrap'
				}}>
					{/* Star */}
					<div style={{
						position: 'absolute',
						top: '50%',
						left: -13,
						width: 26,
						height: 26,
						backgroundImage: `url(${starIcon})`,
						backgroundSize: 'contain',
						backgroundRepeat: 'no-repeat',
						backgroundPosition: 'center',
						transform: 'translateY(-50%)'
					}} />
					{/* Текст суммы */}
					<div style={{
						...DonationThinText(),
						fontSize: 13,
						textTransform: 'none'
					} as React.CSSProperties}>
						300
					</div>
				</div>
			</MemberCardContainer>
			
			<MemberCardContainer top={316} width={358} height={64}>
				<img src={miniLightningIcon} alt="lightning" style={{
					position: 'absolute',
					top: 14,
					left: 12,
					width: 28,
					height: 28
				}} />
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 9,
					left: 52,
					fontSize: 16,
					color: colors.white,
				} as React.CSSProperties}>
					Faction Power
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					position: 'absolute',
					bottom: 10,
					left: 52,
					fontSize: 14,
					color: colors.blue_cyan_grad_bright,
					WebkitTextStroke: `0.5px ${colors.black}`,
					letterSpacing: '0.3px',
				} as React.CSSProperties}>
					+5% FACTION BONUS
				</div>
				
				{/* Прямоугольник с ценой */}
				<div style={{
					position: 'absolute',
					top: 8,
					right: 12,
					width: 'auto',
					height: 40,
					background: colors.blue_shadow,
					boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
					borderRadius: 8,
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					paddingRight: 8,
					paddingLeft: 16,
					whiteSpace: 'nowrap'
				}}>
					{/* Star */}
					<div style={{
						position: 'absolute',
						top: '50%',
						left: -13,
						width: 26,
						height: 26,
						backgroundImage: `url(${starIcon})`,
						backgroundSize: 'contain',
						backgroundRepeat: 'no-repeat',
						backgroundPosition: 'center',
						transform: 'translateY(-50%)'
					}} />
					{/* Текст суммы */}
					<div style={{
						...DonationThinText(),
						fontSize: 13,
						textTransform: 'none'
					} as React.CSSProperties}>
						400
					</div>
				</div>
			</MemberCardContainer>
			
			<MemberCardContainer top={392} width={358} height={64}>
				<img src={chestIcon} alt="chest" style={{
					position: 'absolute',
					top: 14,
					left: 12,
					width: 28,
					height: 28
				}} />
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 9,
					left: 52,
					fontSize: 16,
					color: colors.white,
				} as React.CSSProperties}>
					Random Boost
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					position: 'absolute',
					bottom: 10,
					left: 52,
					fontSize: 14,
					color: colors.blue_cyan_grad_bright,
					WebkitTextStroke: `0.5px ${colors.black}`,
					letterSpacing: '0.3px',
				} as React.CSSProperties}>
					GIVES A RANDOM BOOST
				</div>
				
				{/* Прямоугольник с ценой */}
				<div style={{
					position: 'absolute',
					top: 8,
					right: 12,
					width: 'auto',
					height: 40,
					background: colors.blue_shadow,
					boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
					borderRadius: 8,
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					paddingRight: 8,
					paddingLeft: 16,
					whiteSpace: 'nowrap'
				}}>
					{/* Star */}
					<div style={{
						position: 'absolute',
						top: '50%',
						left: -13,
						width: 26,
						height: 26,
						backgroundImage: `url(${starIcon})`,
						backgroundSize: 'contain',
						backgroundRepeat: 'no-repeat',
						backgroundPosition: 'center',
						transform: 'translateY(-50%)'
					}} />
					{/* Текст суммы */}
					<div style={{
						...DonationThinText(),
						fontSize: 13,
						textTransform: 'none'
					} as React.CSSProperties}>
						500
					</div>
				</div>
			</MemberCardContainer>

		</div>
	</div>
	);
}

