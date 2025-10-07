import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import factionIcon from '../../../../assets/main_menu/faction_icon.svg';
import mapIcon from '../../../../assets/main_menu/map_icon.svg';
import shopIcon from '../../../../assets/main_menu/shop_icon.svg';
import chestIcon from '../../../../assets/main_menu/chest_icon.svg';
import eventIcon from '../../../../assets/main_menu/event_icon.svg';
// import leftArrowIcon from '../../../../assets/main_menu/faction_screen/arrow_left.svg';
// import rightArrowIcon from '../../../../assets/main_menu/faction_screen/arrow_right.svg';
import { ButtonText } from '../../../../core/text_styles';

const navItems = [
	{ key: 'FACTION', label: 'FACTION', icon: factionIcon },
	{ key: 'MAP', label: 'MAP', icon: mapIcon },
	{ key: 'SHOP', label: 'SHOP', icon: shopIcon },
	{ key: 'CHEST', label: 'CHEST', icon: chestIcon },
	{ key: 'EVENT', label: 'EVENT', icon: eventIcon },
] as const;

export type NavItemKey = typeof navItems[number]['key'];

interface MainMenuFooterProps {
	activeItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
}

export default function MainMenuFooter({ activeItem, onNavigate }: MainMenuFooterProps): ReactElement {
	return (
		<div style={{
			position: 'fixed',
			bottom: 0,
			left: '50%',
			transform: 'translateX(-50%)',
			width: '100%',
			maxWidth: 420,
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			background: colors.blue_panel, // Main background color
			paddingBottom: '16px', // Space for home area
		}}>
			{/* Main Nav Bar */}
			<div style={{
				width: '100%',
				height: 60,
				display: 'flex',
				justifyContent: 'space-around',
				alignItems: 'flex-end',
				position: 'relative',
			}}>
				{navItems.map((item, index) => {
					const isActive = activeItem === item.key;
					const itemWidth = 100 / navItems.length;

					return (
						<div key={item.key} style={{ 
							width: `${itemWidth}%`, 
							display: 'flex', 
							justifyContent: 'center', 
							position: 'relative', 
							height: '100%',
							borderTop: isActive ? 'none' : `1px solid ${colors.blue_divider}`,
						}}>
							{/* Divider */}
							{index > 0 && (
								<div style={{
									position: 'absolute',
									left: 0,
									top: 0,
									width: 1,
									height: '100%',
									background: colors.blue_divider,
								}} />
							)}

							{isActive ? (
								<div style={{
									position: 'absolute', // Use absolute to not affect layout
									bottom: 0,
									width: '100%',
									height: 70, // Full height for cutout
									display: 'flex',
									justifyContent: 'center',
								}}>
									{/* Cutout Effect Background */}
									<div style={{
										position: 'absolute',
										bottom: 0,
										width: '90%', // Slightly smaller to not overlap dividers
										height: '100%',
										background: colors.blue_panel,
										clipPath: 'path("M0,70 L0,20 C0,8 8,0 20,0 L70,0 C82,0 90,8 90,20 L90,70 Z")',
										transform: 'scaleX(1.1)', // Adjust scale to fit
									}} />
									
									{/* Highlight Overlay */}
									<div style={{
										position: 'absolute',
										top: 0,
										left: 0,
										right: 0,
										bottom: 0,
										background: colors.blue_active_highlight,
										zIndex: 1,
										clipPath: 'path("M0,70 L0,20 C0,8 8,0 20,0 L70,0 C82,0 90,8 90,20 L90,70 Z")',
										transform: 'scale(0.9) scaleX(1.1)',
									}}/>

									{/* Active Item Content */}
									<div style={{
										position: 'relative',
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										gap: '4px',
										color: colors.white,
										zIndex: 2,
										marginTop: '-10px',
									}}>
										<img src={item.icon} alt={item.label} style={{ width: 48, height: 48 }} />
										<span style={{ ...ButtonText(), fontSize: 14, letterSpacing: '0.5px' } as React.CSSProperties}>{item.label}</span>

										{/* Arrows */}
										<div style={{ position: 'absolute', top: '15px', left: 0, cursor: 'pointer', fontSize: 24, color: 'white' }}>{'<'}</div>
										<div style={{ position: 'absolute', top: '15px', right: 0, cursor: 'pointer', fontSize: 24, color: 'white' }}>{'>'}</div>
									</div>
								</div>
							) : (
								// Render inactive items
								<button onClick={() => onNavigate(item.key)} style={{
									background: 'transparent',
									border: 'none',
									cursor: 'pointer',
									width: '100%',
									height: '100%',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
								}}>
									<img src={item.icon} alt={item.label} style={{ width: 40, height: 40 }} />
								</button>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}
