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
	innerRectWidth?: number; // Ширина внутреннего прямоугольника с градиентом
	innerRectHeight?: number; // Высота внутреннего прямоугольника с градиентом
	innerRectLeft?: number; // Позиция left для внутреннего прямоугольника (по умолчанию 0)
	innerRectShadows?: ReactNode; // Внутренние тени для внутреннего прямоугольника
	flexShrink?: number;
	headerExtra?: ReactNode; // Дополнительные элементы поверх заголовка
	headerFontSize?: number; // Размер шрифта заголовка
	headerLeft?: number; // Отступ заголовка слева (по умолчанию 16)
	headerAreaHeight?: number; // Высота области заголовка (по умолчанию 44)
	headerTop?: number; // Отступ заголовка сверху (по умолчанию 10 для type2, 8 для type1)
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
	innerRectWidth,
	innerRectHeight,
	innerRectLeft = 0,
	innerRectShadows,
	flexShrink,
	headerExtra,
	headerFontSize = 18,
	headerLeft = 16,
	headerAreaHeight = 44,
	headerTop: headerTopProp,
	children,
	className,
}: ContentContainerProps): ReactElement {
	// Определяем стили в зависимости от варианта
	const isType1 = variant === 'type1';
	const headerHeight = isType1 ? 44 : undefined;
	const headerTop = headerTopProp ?? (isType1 ? 8 : 10);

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
		// Убеждаемся, что для relative позиционирования создается правильный контекст
		...(position === 'relative' && { position: 'relative' }),
	};

	// Проверяем, переданы ли кастомные размеры внутреннего прямоугольника
	const hasCustomInnerRect = innerRectWidth !== undefined && innerRectHeight !== undefined;

	// Внутренний контейнер (для type2)
	// Высота внутреннего контейнера = общая высота - заголовок (примерно 44px с учетом отступов)
	// Если используется minHeight, то внутренний контейнер должен растягиваться
	// Если переданы кастомные размеры внутреннего прямоугольника, не создаем автоматический контейнер
	const innerContainerHeight = height ? Math.max(0, height - headerAreaHeight) : (minHeight ? `calc(100% - ${headerAreaHeight}px)` : undefined);
	
	const innerContainerStyle: React.CSSProperties = isType1 || hasCustomInnerRect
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

				{/* Внутренний прямоугольник с кастомными размерами */}
				{hasCustomInnerRect && (
					<div
						style={{
							position: 'absolute',
							bottom: 0,
							left: innerRectLeft,
							width: innerRectWidth,
							height: innerRectHeight,
							background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
							borderBottomLeftRadius: 12,
							borderBottomRightRadius: 12,
							overflow: 'hidden',
							boxShadow: innerRectShadows ? undefined : `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
						}}
					>
						{innerRectShadows}
					</div>
				)}

				{/* Внутренний контейнер для type2 (если не используются кастомные размеры) */}
				{!isType1 && !hasCustomInnerRect && (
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
				{isType1 && !hasType1Wrapper && !hasCustomInnerRect && children}
				
				{/* Контент для кастомного внутреннего прямоугольника (type1 и type2 с кастомными размерами) */}
				{/* Обертка для children, позиционированная относительно внутреннего прямоугольника */}
				{hasCustomInnerRect && height && (
					<div
						style={{
							position: 'absolute',
							top: height - innerRectHeight!,
							left: innerRectLeft,
							width: innerRectWidth,
							height: innerRectHeight,
							pointerEvents: 'auto',
							overflow: 'hidden',
							borderBottomLeftRadius: 12,
							borderBottomRightRadius: 12,
						}}
					>
						{children}
					</div>
				)}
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

