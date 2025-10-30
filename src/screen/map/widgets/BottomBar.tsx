import type { ReactElement, RefObject } from 'react';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { Button, TabSwitcher } from '../../../shared/widgets';
import cloudIcon from '../../../assets/top-bottom-bar-icons/cloud.svg';
import chadIcon from '../../../assets/top-bottom-bar-icons/chad.svg';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';

export default function BottomBar({ mode, setMode, onOpenClans, onOpenEconomy, menuRef, onToggleMenu }: { mode: 'attack' | 'defence'; setMode: (m: 'attack' | 'defence') => void; onOpenClans: () => void; onOpenEconomy: () => void; menuRef: RefObject<HTMLDivElement | null>; onToggleMenu: () => void }): ReactElement {
	
	return (
		<div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20, display: 'flex', flexDirection: 'column' }}>
		<div style={{ background: colors.blue_panel, boxShadow: `inset 0 2px 0 ${colors.blackShadow}`, padding: '12px 16px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
			<TabSwitcher
				width={209}
				height={44}
				leftLabel="Attack"
				rightLabel="Defence"
				leftWidth={97}
				rightWidth={104}
				activeTab={mode === 'attack' ? 'left' : 'right'}
				onTabChange={(tab) => setMode(tab === 'left' ? 'attack' : 'defence')}
				textStyle={{
					fontSize: 14,
					WebkitTextStroke: `0.5px ${colors.black}`,
					letterSpacing: '-0.5px',
				}}
			/>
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
