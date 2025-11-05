import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';

interface ContentContainerProps {
	title: string;
	width?: number;
	height?: number;
	minHeight?: number;
	variant?: 'type1' | 'type2'; // type1: темно-синий с полоской, type2: светло-синий с градиентом
	top?: number;
	left?: number;
	right?: number;
	position?: 'relative' | 'absolute';
	marginTop?: number;
	marginBottom?: number;
	enableScroll?: boolean;
	innerContentTop?: number; // Для variant type1, где внутренний контент не занимает весь размер
	innerContentHeight?: number; // Для variant type1, явная высота внутреннего контента
	flexShrink?: number;
	headerExtra?: ReactNode; // Дополнительные элементы поверх заголовка
	children: ReactNode;
	className?: string;
}

export default function ContentContainer({
	title,
	width = 358,
	height,
	minHeight,
	variant = 'type2',
	top,
	left,
	right,
	position = 'absolute',
	marginTop,
	marginBottom,
	enableScroll = false,
	innerContentTop,
	innerContentHeight,
	flexShrink,
	headerExtra,
	children,
	className,
}: ContentContainerProps): ReactElement {
	// Определяем стили в зависимости от варианта
	const isType1 = variant === 'type1';
	const headerHeight = isType1 ? 44 : undefined;
	const headerTop = isType1 ? 8 : 10;
	const headerLeft = 16;
	const headerFontSize = 18;

	// Внешний контейнер
	const outerContainerStyle: React.CSSProperties = {
		position,
		...(top !== undefined && { top }),
		...(left !== undefined && { left }),
		...(right !== undefined && { right }),
		width,
		...(height !== undefined && { height }),
		...(minHeight !== undefined && { minHeight }),
		background: isType1 ? '#0549C2' : colors.blue_light_bright_container,
		border: `1px solid ${colors.black}`,
		borderRadius: 12,
		overflow: 'hidden',
		...(marginTop !== undefined && { marginTop }),
		...(marginBottom !== undefined && { marginBottom }),
		...(flexShrink !== undefined && { flexShrink }),
	};

	// Внутренний контейнер (для type2)
	// Высота внутреннего контейнера = общая высота - заголовок (примерно 44px с учетом отступов)
	// Если используется minHeight, то внутренний контейнер должен растягиваться
	const innerContainerHeight = height ? Math.max(0, height - 44) : (minHeight ? `calc(100% - 44px)` : undefined);
	
	const innerContainerStyle: React.CSSProperties = isType1
		? {}
		: {
				position: 'absolute',
				bottom: 0,
				left: 0,
				width,
				height: innerContainerHeight,
				background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
				padding: '8px',
				...(enableScroll && {
					overflowY: 'auto',
					overflowX: 'hidden',
					scrollbarWidth: 'none',
					msOverflowStyle: 'none',
				}),
			};

	// Для type1, если указан innerContentTop - создаем обертку
	// Иначе children рендерятся напрямую (для абсолютного позиционирования)
	const hasType1Wrapper = isType1 && innerContentTop !== undefined;
	const type1InnerStyle: React.CSSProperties = hasType1Wrapper
		? {
				position: 'absolute',
				top: innerContentTop,
				left: 8,
				right: 8,
				...(innerContentHeight !== undefined && { height: innerContentHeight }),
			}
		: {};

	return (
		<>
			<div style={outerContainerStyle} className={className}>
				{/* Верхняя полоска для type1 */}
				{isType1 && (
					<div
						style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: headerHeight,
							background: colors.blue_light_bright_container,
							zIndex: 5,
						}}
					/>
				)}

				{/* Заголовок */}
				<div
					style={{
						...MediumValueTextStroke(),
						position: 'absolute',
						top: headerTop,
						left: headerLeft,
						fontSize: headerFontSize,
						zIndex: 20,
					} as React.CSSProperties}
				>
					{title}
				</div>
				<div
					style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: headerTop,
						left: headerLeft,
						fontSize: headerFontSize,
						zIndex: 20,
					} as React.CSSProperties}
				>
					{title}
				</div>

				{/* Дополнительные элементы поверх заголовка */}
				{headerExtra}

				{/* Внутренний контейнер для type2 */}
				{!isType1 && (
					<div
						className={enableScroll ? 'content-container-scroll-panel' : undefined}
						style={innerContainerStyle}
					>
						{children}
					</div>
				)}

				{/* Внутренний контент для type1 - с оберткой или без */}
				{isType1 && hasType1Wrapper && (
					<div style={type1InnerStyle}>
						{children}
					</div>
				)}
				{isType1 && !hasType1Wrapper && children}
			</div>

			{/* CSS для скрытия scrollbar */}
			{enableScroll && (
				<style>{`
					.content-container-scroll-panel::-webkit-scrollbar {
						display: none;
					}
				`}</style>
			)}
		</>
	);
}

