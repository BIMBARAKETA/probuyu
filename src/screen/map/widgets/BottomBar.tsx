import type { ReactElement, RefObject } from 'react';
import React from 'react';
import { ModeText } from '../../../core/text_styles';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { RedButton } from '../../../shared/widgets';
import cloudIcon from '../../../assets/top-bottom-bar-icons/cloud.svg';
import chadIcon from '../../../assets/top-bottom-bar-icons/chad.svg';

// CSS стили для компонента
const componentStyles = `
  .mode-switcher {
    position: relative;
    background: ${colors.blue_panel};
    border: 1px solid ${colors.black};
    border-radius: 12px;
    width: 209px;
    height: 44px;
  }
  
  .mode-background {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 97px;
    height: 36px;
    background: linear-gradient(180deg, ${colors.blue_grad_bright} 25%, ${colors.blue_grad_dark} 100%);
    border-radius: 12px;
    box-shadow: inset 0 -4px 0 rgba(3,58,152,1), inset 0 -5px 0 ${colors.blue_elem_shadow_bright};
    border: 1px solid ${colors.black};
    transition: transform 0.3s ease-in-out;
  }
  
  .mode-background.defence {
    transform: translateX(104px);
  }
  
  .mode-button {
    position: absolute;
    top: 4px;
    left: 5px;
    width: 97px;
    height: 36px;
    border: none;
    background: transparent;
    color: ${colors.white};
    display: flex;
    align-items: center;
    justify-content: center;
    outline: none;
    cursor: pointer;
    z-index: 2;
  }
  
  .mode-button.defence {
    right: 1px;
    left: auto;
    width: 104px;
  }
  
`;

// Добавляем стиль в head
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = componentStyles;
  document.head.appendChild(style);
}

export default function BottomBar({ mode, setMode, onOpenClans, menuRef, onToggleMenu }: { mode: 'attack' | 'defence'; setMode: (m: 'attack' | 'defence') => void; onOpenClans: () => void; menuRef: RefObject<HTMLDivElement | null>; onToggleMenu: () => void }): ReactElement {
	
	return (
		<div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20, display: 'flex', flexDirection: 'column' }}>
			<div style={{ background: colors.blue_panel, boxShadow: `inset 0 2px 0 ${colors.blackShadow}`, padding: '12px 16px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, borderRadius: '10px 10px 0 0' }}>
				<div className="mode-switcher">
					<div className={`mode-background ${mode === 'defence' ? 'defence' : ''}`} />
					<button onClick={() => setMode('attack')} className="mode-button" style={ModeText() as React.CSSProperties}>Attack</button>
					<button onClick={() => setMode('defence')} className="mode-button defence" style={ModeText() as React.CSSProperties}>Defence</button>
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<RedButton 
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
					<div ref={menuRef} style={{ position: 'relative' }}>
						<RedButton 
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
			<div style={{ height: 34, display: 'grid', placeItems: 'center' }}>
				<div style={{ width: 140, height: 5, borderRadius: 2.5, background: colors.white }} />
			</div>
		</div>
	);
}
