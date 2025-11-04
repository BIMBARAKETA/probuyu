import type { ReactElement, RefObject } from 'react';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { Button } from '../../../shared/widgets';
import cloudIcon from '../../../assets/top-bottom-bar-icons/cloud.svg';
import chadIcon from '../../../assets/top-bottom-bar-icons/chad.svg';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';

export default function BottomBar({ onOpenTalents, onOpenBoosts, onOpenClans, onOpenEconomy, onOpenReferal, onOpenSeasonalPrize, onOpenSeason7, menuRef, onToggleMenu }: { onOpenTalents: () => void; onOpenBoosts: () => void; onOpenClans: () => void; onOpenEconomy: () => void; onOpenReferal: () => void; onOpenSeasonalPrize: () => void; onOpenSeason7: () => void; menuRef: RefObject<HTMLDivElement | null>; onToggleMenu: () => void }): ReactElement {
	
	return (
		<div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20, display: 'flex', flexDirection: 'column' }}>
		<div style={{ background: colors.blue_panel, boxShadow: `inset 0 2px 0 ${colors.blackShadow}`, padding: '12px 16px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
				<Button 
					width={50}
					height={44}
					palette="green"
					onClick={onOpenTalents}
				>
					LVL
				</Button>
				<Button 
					width={50}
					height={44}
					palette="green"
					onClick={onOpenBoosts}
				>
					BUFF
				</Button>
			</div>
			<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<Button 
						onClick={onOpenClans}
						iconSrc={cloudIcon}
						iconAlt="Cloud"
						iconWidth={24}
						iconHeight={24}
						width={44}
						height={44}
						iconOffsetTop={2}
						palette="green"
					/>
					<Button 
						onClick={onOpenEconomy}
						iconSrc={coinIcon}
						iconAlt="Economy"
						iconWidth={24}
						iconHeight={24}
						width={44}
						height={44}
						iconOffsetTop={2}
						palette="green"
					/>
					<Button 
						width={44}
						height={44}
						palette="green"
						onClick={onOpenReferal}
					>
						ref
					</Button>
					<Button 
						width={100}
						height={44}
						palette="green"
						onClick={onOpenSeasonalPrize}
					>
						sezonal prize
					</Button>
					<Button 
						width={50}
						height={44}
						palette="green"
						onClick={onOpenSeason7}
					>
						S7
					</Button>
					<div ref={menuRef} style={{ position: 'relative' }}>
						<Button 
							onClick={onToggleMenu}
							iconSrc={chadIcon}
							iconAlt="Chad"
							iconWidth={24}
							iconHeight={25}
							width={44}
							height={44}
							iconOffsetTop={2}
							palette="green"
						/>
					</div>
				</div>
			</div>
		</div>
	);
}
