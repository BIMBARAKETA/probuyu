import type { ReactElement, ReactNode } from 'react';
import { colors } from '../../../core/app_colors';

// Стили для скрытия полосы прокрутки при сохранении возможности скролла
const scrollPanelCss = `
.scroll-panel { scrollbar-width: none; -ms-overflow-style: none; }
.scroll-panel::-webkit-scrollbar { width: 0; height: 0; }
`;
if (typeof document !== 'undefined' && !document.getElementById('scroll-panel-style')) {
  const style = document.createElement('style');
  style.id = 'scroll-panel-style';
  style.textContent = scrollPanelCss;
  document.head.appendChild(style);
}

interface ScrollPanelProps {
	top: number;
	left: number;
	width: number;
	height: number;
	children: ReactNode;
	headerHeight?: number; // Высота заголовочной панели (если не указана, панель не отображается)
	headerContent?: ReactNode; // Контент для заголовочной панели
	direction?: 'vertical' | 'horizontal'; // Направление скроллинга
	noBorder?: boolean; // Без границ
	noBorderRadius?: boolean; // Без скругления углов
	onWheel?: (e: React.WheelEvent<HTMLDivElement>) => void; // Обработчик события колесика мыши
}

export default function ScrollPanel({
	top,
	left,
	width,
	height,
	children,
	headerHeight,
	headerContent,
	direction = 'vertical',
	noBorder = false,
	noBorderRadius = false,
	onWheel
}: ScrollPanelProps): ReactElement {
	return (
		<>
			{/* Заголовочная панель (если указана высота) */}
			{headerHeight && (
				<div style={{
					position: 'absolute',
					top: top,
					left: left,
					width: width,
					height: headerHeight,
					background: colors.blue_light_bright_container,
					borderRadius: noBorderRadius ? '0' : '11px 11px 0 0',
					border: `1px solid ${colors.black}`,
					borderBottom: 'none',
					zIndex: 49,
				}}>
					<div style={{ position: 'relative', width: '100%', height: '100%' }}>
						{headerContent}
					</div>
				</div>
			)}
			
		{/* Скроллируемый контейнер */}
		<div 
			className="scroll-panel" 
			onWheel={onWheel}
			style={{
				position: 'absolute',
				top: headerHeight ? top + headerHeight : top,
				left,
				width,
				height,
				background: noBorder ? 'transparent' : colors.blue_shadow,
				border: noBorder ? 'none' : `1px solid ${colors.black}`,
				borderRadius: noBorderRadius ? '0' : (headerHeight ? '0 0 11px 11px' : '11px'),
				borderTop: noBorder ? 'none' : (headerHeight ? 'none' : `1px solid ${colors.black}`),
				overflowY: direction === 'vertical' ? 'auto' : 'hidden',
				overflowX: direction === 'horizontal' ? 'auto' : 'hidden',
				zIndex: 50
			}}
		>
			{children}
		</div>
		</>
	);
}

