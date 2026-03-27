import type { ReactElement, ReactNode, Ref } from 'react';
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
	/** Отступ сверху (игнорируется для скролл-области, если задан bottom) */
	top: number;
	/** Прижать низ панели к низу родителя на bottom px — рост height идёт вверх */
	bottom?: number;
	left: number;
	width: number;
	height: number;
	children: ReactNode;
	headerHeight?: number; // Высота заголовочной панели (если не указана, панель не отображается)
	headerContent?: ReactNode; // Контент для заголовочной панели
	direction?: 'vertical' | 'horizontal'; // Направление скроллинга
	noBorder?: boolean; // Без границ
	borderColor?: string; // Кастомный цвет рамки (перекрывает noBorder)
	noBorderRadius?: boolean; // Без скругления углов
	noTopBorderRadius?: boolean; // Без скругления только верхних углов
	onWheel?: (e: React.WheelEvent<HTMLDivElement>) => void; // Обработчик события колесика мыши
	/** CSS transition для позиции/размера скролл-панели (например синхронизация с анимацией модалки) */
	panelTransition?: string;
	/** Ref на div с overflow (зона прокрутки) */
	viewportRef?: Ref<HTMLDivElement | null>;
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
	borderColor,
	noBorderRadius = false,
	noTopBorderRadius = false,
	onWheel,
	panelTransition,
	bottom,
	viewportRef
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
			ref={viewportRef}
			className="scroll-panel" 
			onWheel={onWheel}
			style={{
				position: 'absolute',
				...(bottom !== undefined
					? { bottom, top: 'auto' as const }
					: { top: headerHeight ? top + headerHeight : top }),
				left,
				width,
				height,
			background: (noBorder && !borderColor) ? 'transparent' : colors.blue_shadow,
			border: (noBorder && !borderColor) ? 'none' : (borderColor ? 'none' : `1px solid ${colors.black}`),
			borderRadius: noBorderRadius ? '0' : (headerHeight ? '0 0 11px 11px' : (noTopBorderRadius ? '0 0 11px 11px' : '11px')),
			borderTop: (noBorder && !borderColor) ? 'none' : (borderColor ? 'none' : (headerHeight ? 'none' : `1px solid ${colors.black}`)),
			boxShadow: borderColor ? `inset 0 0 0 2px ${borderColor}` : undefined,
				overflowY: direction === 'vertical' ? 'auto' : 'hidden',
				overflowX: direction === 'horizontal' ? 'auto' : 'hidden',
				zIndex: 50,
				...(panelTransition ? { transition: panelTransition } : {})
			}}
		>
			{children}
		</div>
		</>
	);
}

