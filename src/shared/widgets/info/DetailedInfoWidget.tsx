import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';

interface BlockTexts {
	// Режим 1: Простой (по умолчанию)
	topText?: string; // Верхний текст (синий, 12px, top: 0)
	bottomText?: string; // Нижний текст (черно-белый, 18px, top: 20)
	
	// Режим 2: Расширенный (3 текста)
	text1?: string; // Текст 1 (синий, 12px, top: 8, центр)
	value1?: string; // Первое значение для текста 2
	value2?: string; // Второе значение для текста 2
	value2Color?: string; // Цвет для второго значения (по умолчанию черно-белый)
	text3?: string; // Текст 3 (черно-белый, 12px, top: 52, центр)
}

interface InfoBlocksConfig {
	count: 2 | 3 | 4; // Количество блоков
	height?: number; // Высота каждого блока (по умолчанию 58)
	blocks: BlockTexts[]; // Тексты для каждого блока
}

interface TileData {
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	level: number;
	texture: number; // 0, 1, или 2
}

type MineType = 'DEFAULT' | 'IMPROVED' | 'EPIC';

interface MineData {
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	type: MineType;
	output: number;
}

// Vite: нельзя надёжно ссылаться на ассеты как на "/src/assets/...".
// Нужно получать итоговый URL через import.meta.glob(..., query: '?url').
const defaultTileAssets = import.meta.glob('../../../assets/map/illustrations_webp/default_tiles/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

const improvedTileAssets = import.meta.glob('../../../assets/map/illustrations_webp/improoved_tiles/**/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

const capitalTileAssets = import.meta.glob('../../../assets/map/illustrations_webp/capitals/**/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

const mineAssets = import.meta.glob('../../../assets/map/illustrations_webp/mine_tiles/**/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

interface DetailedInfoWidgetProps {
	top?: number;
	left?: number | string;
	bottomText?: string;
	topHeaders?: string | string[]; // Один текст (строка) или два текста (массив)
	infoBlocks?: InfoBlocksConfig;
	tileData?: TileData; // Данные тайла для отображения картинки
	mineData?: MineData; // Данные шахты для отображения картинки
	language?: string; // Язык для динамических размеров шрифтов
	isCapital?: boolean; // Показать метку "столица" поверх картинки
	tileImageOffsetX?: number; // Horizontal offset for center tile image
}

// Компонент для текстов внутри инфоблока
function BlockTextsComponent({ block, blockTop, blockLeft, language }: { block: BlockTexts; blockTop: number; blockLeft: number; language?: string }): ReactElement {
	// Проверяем, какой режим используется
	const isExtendedMode = block.text1 !== undefined || block.value1 !== undefined || block.text3 !== undefined;
	
	// Размер шрифта для text3 с учетом языка
	const isRussian = language === 'ru';
	const text3FontSize = isRussian ? 10 : 12;
	
	if (isExtendedMode) {
		// Режим 2: Расширенный (3 текста)
		return (
			<>
				{/* Текст 1 - синий, размер 12, top: 4 */}
				{block.text1 && (
					<div style={{ position: 'absolute', top: blockTop + 4, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
						<div
							style={{
								...SmallTextStroke({ fontSize: 12 }),
								position: 'absolute',
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
								WebkitTextStroke: `1.5px ${colors.blue_font}`,
								textStroke: `1.5px ${colors.blue_font}`,
							} as React.CSSProperties}
						>
							{block.text1}
						</div>
						<div
							style={{
								...SmallTextFill({ fontSize: 12 }),
								position: 'absolute',
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{block.text1}
						</div>
						<div
							style={{
								...SmallTextFill({ fontSize: 12 }),
								visibility: 'hidden',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{block.text1}
						</div>
					</div>
				)}
				
				{/* Текст 2 - составной (value1 > value2), размер 18, top: 26 */}
				{(block.value1 !== undefined || block.value2 !== undefined) && (
					<div style={{ position: 'absolute', top: blockTop + 26, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
						{/* Черная обводка */}
						<div
							style={{
								...MediumValueTextStroke({ fontSize: 18 }),
								position: 'absolute',
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{block.value1} &gt; {block.value2}
						</div>
						{/* Заливка для value1 и > (белая) + заливка для value2 (цветная) */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 18 }),
								position: 'absolute',
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{block.value1} &gt; <span style={{ color: block.value2Color || colors.white }}>{block.value2}</span>
						</div>
						{/* Невидимый для размера */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 18 }),
								visibility: 'hidden',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{block.value1} &gt; {block.value2}
						</div>
					</div>
				)}
				
				{/* Текст 3 - черно-белый, размер 12, top: 44 */}
				{block.text3 && (
					<div style={{ position: 'absolute', top: blockTop + 44, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
						{/* Черная обводка */}
						<div
							style={{
								...SmallTextStroke({ fontSize: text3FontSize }),
								position: 'absolute',
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
								WebkitTextStroke: `2.5px ${colors.black}`,
								textStroke: `2.5px ${colors.black}`,
							} as React.CSSProperties}
						>
							{block.text3}
						</div>
						{/* Белая заливка */}
						<div
							style={{
								...SmallTextFill({ fontSize: text3FontSize }),
								position: 'absolute',
								left: '50%',
								transform: 'translateX(-50%)',
								whiteSpace: 'nowrap',
								color: colors.white,
							} as React.CSSProperties}
						>
							{block.text3}
						</div>
						{/* Невидимый для размера */}
						<div
							style={{
								...SmallTextFill({ fontSize: text3FontSize }),
								visibility: 'hidden',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{block.text3}
						</div>
					</div>
				)}
			</>
		);
	}
	
	// Режим 1: Простой (по умолчанию)
	return (
		<>
			{/* Верхний текст - синий, размер 12, top: 0 */}
			{block.topText && (
				<div style={{ position: 'absolute', top: blockTop + 0, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
					<div
						style={{
							...SmallTextStroke({ fontSize: 12 }),
							position: 'absolute',
							left: '50%',
							transform: 'translateX(-50%)',
							whiteSpace: 'nowrap',
							WebkitTextStroke: `1.5px ${colors.blue_font}`,
							textStroke: `1.5px ${colors.blue_font}`,
						} as React.CSSProperties}
					>
						{block.topText}
					</div>
					<div
						style={{
							...SmallTextFill({ fontSize: 12 }),
							position: 'absolute',
							left: '50%',
							transform: 'translateX(-50%)',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{block.topText}
					</div>
					<div
						style={{
							...SmallTextFill({ fontSize: 12 }),
							visibility: 'hidden',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{block.topText}
					</div>
				</div>
			)}
			
			{/* Нижний текст - черно-белый, размер 18, top: 20 */}
			{block.bottomText && (
				<div style={{ position: 'absolute', top: blockTop + 20, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
					<div
						style={{
							...MediumValueTextStroke({ fontSize: 18 }),
							position: 'absolute',
							left: '50%',
							transform: 'translateX(-50%)',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{block.bottomText}
					</div>
					<div
						style={{
							...MediumValueTextFill({ fontSize: 18 }),
							position: 'absolute',
							left: '50%',
							transform: 'translateX(-50%)',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{block.bottomText}
					</div>
					<div
						style={{
							...MediumValueTextFill({ fontSize: 18 }),
							visibility: 'hidden',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{block.bottomText}
					</div>
				</div>
			)}
		</>
	);
}

// Функция для получения пути к изображению тайла
function getTileImagePath(tileData: TileData, isCapital?: boolean): string {
	const zoneNames: Record<TileData['zone'], string> = {
		NORTH: 'north',
		EAST: 'east',
		SOUTH: 'south',
		WEST: 'west',
	};
	
	const zoneName = zoneNames[tileData.zone];
	
	if (isCapital) {
		// Capitals: capitals/{zone}/lvl_{level}.webp
		const key = `../../../assets/map/illustrations_webp/capitals/${zoneName}/lvl_${tileData.level}.webp`;
		// fallback на lvl_1 если вдруг пришёл уровень вне диапазона ассетов
		return capitalTileAssets[key] ?? capitalTileAssets[`../../../assets/map/illustrations_webp/capitals/${zoneName}/lvl_1.webp`] ?? '';
	}

	if (tileData.level === 1) {
		// Level 1: default_tiles/{zone}_{texture+1}.webp
		const textureNum = tileData.texture + 1;
		const key = `../../../assets/map/illustrations_webp/default_tiles/${zoneName}_${textureNum}.webp`;
		return defaultTileAssets[key] ?? '';
	} else {
		// Level > 1: improoved_tiles/{zone}/lvl_{level}.webp
		const key = `../../../assets/map/illustrations_webp/improoved_tiles/${zoneName}/lvl_${tileData.level}.webp`;
		return improvedTileAssets[key] ?? '';
	}
}

function getMineImagePath(mineData: MineData): string {
	const zoneNames: Record<MineData['zone'], string> = {
		NORTH: 'north',
		EAST: 'east',
		SOUTH: 'south',
		WEST: 'west',
	};

	const zoneName = zoneNames[mineData.zone];

	// В ассетах есть историческая опечатка: "improoved_mine.webp"
	const fileNameByType: Record<MineType, string> = {
		DEFAULT: 'default_mine.webp',
		IMPROVED: 'improoved_mine.webp',
		EPIC: 'epic_mine.webp',
	};

	const fileName = fileNameByType[mineData.type];
	const key = `../../../assets/map/illustrations_webp/mine_tiles/${zoneName}/${fileName}`;
	return mineAssets[key] ?? '';
}

export default function DetailedInfoWidget({
	top = 100,
	left,
	// Замоканные пропсы
	bottomText,
	topHeaders,
	infoBlocks,
	tileData,
	mineData,
	language,
	isCapital,
	tileImageOffsetX = 0,
}: DetailedInfoWidgetProps): ReactElement {
	// Константы для размеров
	const innerWidth = 314;
	const innerHeight = 160;
	const padding = 6; // Отступ с каждой стороны
	const textGap = 10; // Отступ между прямоугольником и текстом
	const blockWidth = 164; // Ширина инфо-блока
	
	// Высота для topHeaders (если есть)
	// Если передана строка или массив с одним элементом - высота меньше (только один текст)
	// Если массив из двух элементов - полная высота
	const topHeadersHeight = topHeaders 
		? (typeof topHeaders === 'string' || topHeaders.length === 1 ? 40 : 64) 
		: 0;
	
	// Высота для bottomText (если есть)
	const bottomTextHeight = bottomText ? 38 : 0; // Высота под нижний текст
	
	// Высота одного блока (дефолт 58)
	const blockHeight = infoBlocks?.height ?? 58;
	
	// Высота для infoBlocks (если есть)
	const infoBlocksHeight = infoBlocks 
		? (infoBlocks.count === 4 || infoBlocks.count === 3 ? blockHeight + 59 : blockHeight)
		: 0;
	
	// Базовая высота контейнера (прямоугольник + отступы)
	const baseHeight = innerHeight + (padding * 2); // 172
	
	// Общая высота = базовая + верхние заголовки + нижний текст + инфо-блоки
	const totalHeight = baseHeight + topHeadersHeight + bottomTextHeight + infoBlocksHeight;
	
	// Позиция внутреннего прямоугольника (сдвигается вниз если есть topHeaders)
	const innerRectTop = padding + topHeadersHeight;

	return (
		<div
			style={{
				position: 'absolute',
				top,
				...(left !== undefined
					? { left }
					: { left: '50%', transform: 'translateX(-50%)' }),
				width: innerWidth + (padding * 2), // 314 + 6 + 6 = 326
				height: totalHeight,
				zIndex: 50,
			}}
		>
			{/* Основной контейнер с обрезкой */}
			<div
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					background: colors.blue_container,
					borderRadius: 12,
					border: `1px solid ${colors.black}`,
					overflow: 'hidden',
					zIndex: 1,
				}}
			>
				{/* Top Headers - отображается только если передан */}
			{topHeaders && (() => {
				// Нормализуем topHeaders к массиву
				const headersArray = typeof topHeaders === 'string' ? [topHeaders] : topHeaders;
				const isSingleHeader = headersArray.length === 1;
				
				// Уменьшаем шрифт на 4px для русского языка
				const isRussian = language === 'ru';
				const firstHeaderFontSize = isRussian ? 20 : 24;
				const secondHeaderFontSize = isRussian ? 16 : 20;
				
				return (
					<>
						{/* Первый заголовок - fontSize 24 (22 для русского), top 10, left 14 */}
						{headersArray[0] && (
							<div style={{ position: 'absolute', top: isSingleHeader ? 10 : 10, left: 14 }}>
								{/* Черная обводка (stroke) */}
								<div
									style={{
										...MediumValueTextStroke({ fontSize: firstHeaderFontSize }),
										position: 'absolute',
										left: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{headersArray[0]}
								</div>
								{/* Белая заливка (fill) */}
								<div
									style={{
										...MediumValueTextFill({ fontSize: firstHeaderFontSize }),
										position: 'absolute',
										left: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{headersArray[0]}
								</div>
								{/* Невидимый текст для сохранения размера */}
								<div
									style={{
										...MediumValueTextFill({ fontSize: firstHeaderFontSize }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{headersArray[0]}
								</div>
							</div>
						)}
						
						{/* Второй заголовок - fontSize 20 (18 для русского), top 38, left 14, синий шрифт */}
						{/* Отображается только если есть второй элемент в массиве */}
						{!isSingleHeader && headersArray[1] && (
							<div style={{ position: 'absolute', top: 38, left: 14 }}>
								{/* Синяя обводка (stroke) */}
								<div
									style={{
										...SmallTextStroke({ fontSize: secondHeaderFontSize }),
										position: 'absolute',
										left: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{headersArray[1]}
								</div>
								{/* Белая заливка (fill) */}
								<div
									style={{
										...SmallTextFill({ fontSize: secondHeaderFontSize }),
										position: 'absolute',
										left: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{headersArray[1]}
								</div>
								{/* Невидимый текст для сохранения размера */}
								<div
									style={{
										...SmallTextFill({ fontSize: secondHeaderFontSize }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{headersArray[1]}
								</div>
							</div>
						)}
					</>
				);
			})()}
			
			{/* Внутренний прямоугольник 314x160 */}
			<div
				style={{
					position: 'absolute',
					top: innerRectTop,
					left: '50%',
					transform: 'translateX(-50%)',
					width: innerWidth,
					height: innerHeight,
					background: `linear-gradient(to bottom, ${colors.blue_cyan_grad_bright}, ${colors.blue_cyan_grad_dark})`,
					borderRadius: 8,
					border: `1px solid ${colors.blue_outline}`,
					overflow: 'hidden',
				}}
			/>
			
			{/* Bottom Text - отображается только если передан */}
			{bottomText && (
				<div
					style={{
						position: 'absolute',
						top: innerRectTop + innerHeight + textGap - 2, // Позиция относительно внутреннего прямоугольника
						left: 14,
					}}
				>
					{/* Черная обводка (stroke) */}
					<div
						style={{
							...MediumValueTextStroke({ fontSize: 18 }),
							position: 'absolute',
							left: 0,
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{bottomText}
					</div>
					{/* Белая заливка (fill) */}
					<div
						style={{
							...MediumValueTextFill({ fontSize: 18 }),
							position: 'absolute',
							left: 0,
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{bottomText}
					</div>
					{/* Невидимый текст для сохранения размера */}
					<div
						style={{
							...MediumValueTextFill({ fontSize: 18 }),
							visibility: 'hidden',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}
					>
						{bottomText}
					</div>
				</div>
			)}
			
			{/* Внутренние тени - отображаются только если есть infoBlocks */}
			{infoBlocks && (
				<>
					{/* Вторая тень - белая с прозрачностью, z-index меньше */}
					<div
						style={{
							position: 'absolute',
							bottom: 0,
							left: 0,
							right: 0,
							height: blockHeight,
							boxShadow: `inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
							borderRadius: 12,
							pointerEvents: 'none',
							zIndex: 44,
						}}
					/>
					{/* Первая тень - синяя, z-index больше */}
					<div
						style={{
							position: 'absolute',
							bottom: 0,
							left: 0,
							right: 0,
							height: blockHeight,
							boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
							borderRadius: 12,
							pointerEvents: 'none',
							zIndex: 45,
						}}
					/>
				</>
			)}
			
			{/* Info Blocks - отображаются только если переданы */}
			{infoBlocks && infoBlocks.count === 2 && (
				<>
					{/* Первый блок - left, контур с бОльшим z-index */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							left: -1,
							width: blockWidth,
							height: blockHeight,
							background: colors.blue_container,
							zIndex: 43, // Фон блока под тенями
						}}
					/>
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							left: -1,
							width: blockWidth,
							height: blockHeight,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46, // Контур над тенями
						}}
					/>
					
					{/* Второй блок - right, контур с бОльшим z-index */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							right: -1,
							width: blockWidth,
							height: blockHeight,
							background: colors.blue_container,
							zIndex: 43, // Фон блока под тенями
						}}
					/>
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							right: -1,
							width: blockWidth,
							height: blockHeight,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46, // Контур над тенями
						}}
					/>
					
					{/* Вертикальная линия между блоками */}
					<div
						style={{
							position: 'absolute',
							bottom: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: blockHeight - 2,
							background: 'rgba(255, 255, 255, 0.2)',
							zIndex: 46,
						}}
					/>
					
					{/* Тексты для блоков */}
					{infoBlocks.blocks[0] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[0]}
							blockTop={totalHeight - blockHeight}
							blockLeft={blockWidth / 2}
							language={language}
						/>
					)}
					{infoBlocks.blocks[1] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[1]}
							blockTop={totalHeight - blockHeight}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
							language={language}
						/>
					)}
				</>
			)}
			
			{/* Info Blocks для 3 блоков */}
			{infoBlocks && infoBlocks.count === 3 && (
				<>
					{/* Верхний ряд - 2 блока */}
					{/* Первый блок (верхний левый) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							left: -1,
							width: blockWidth,
							height: blockHeight,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Первый блок (верхний левый) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							left: -1,
							width: blockWidth,
							height: blockHeight,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Второй блок (верхний правый) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							right: -1,
							width: blockWidth,
							height: blockHeight,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Второй блок (верхний правый) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							right: -1,
							width: blockWidth,
							height: blockHeight,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Вертикальная линия между верхними блоками */}
					<div
						style={{
							position: 'absolute',
							bottom: 59,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: blockHeight - 2,
							background: 'rgba(255, 255, 255, 0.2)',
							zIndex: 46,
						}}
					/>
					
					{/* Нижний ряд - 1 блок на всю ширину */}
					{/* Третий блок (нижний на всю ширину) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							left: -1,
							right: -1,
							width: innerWidth + (padding * 2) + 2,
							height: 58,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Третий блок (нижний на всю ширину) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							left: -1,
							right: -1,
							width: innerWidth + (padding * 2) + 2,
							height: 58,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Тексты для блоков */}
					{/* Верхний левый блок */}
					{infoBlocks.blocks[0] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[0]}
							blockTop={totalHeight - blockHeight - 59}
							blockLeft={blockWidth / 2}
							language={language}
						/>
					)}
					{/* Верхний правый блок */}
					{infoBlocks.blocks[1] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[1]}
							blockTop={totalHeight - blockHeight - 59}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
							language={language}
						/>
					)}
					{/* Нижний блок на всю ширину */}
					{infoBlocks.blocks[2] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[2]}
							blockTop={totalHeight - 58}
							blockLeft={(innerWidth + (padding * 2)) / 2}
							language={language}
						/>
					)}
				</>
			)}
			
			{/* Info Blocks для 4 блоков */}
			{infoBlocks && infoBlocks.count === 4 && (
				<>
					{/* Верхний ряд - 2 блока */}
					{/* Первый блок (верхний левый) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							left: -1,
							width: blockWidth,
							height: blockHeight,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Первый блок (верхний левый) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							left: -1,
							width: blockWidth,
							height: blockHeight,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Второй блок (верхний правый) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							right: -1,
							width: blockWidth,
							height: blockHeight,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Второй блок (верхний правый) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: 59 - 1,
							right: -1,
							width: blockWidth,
							height: blockHeight,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Вертикальная линия между верхними блоками */}
					<div
						style={{
							position: 'absolute',
							bottom: 59,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: blockHeight - 2,
							background: 'rgba(255, 255, 255, 0.2)',
							zIndex: 46,
						}}
					/>
					
					{/* Нижний ряд - 2 блока */}
					{/* Третий блок (нижний левый) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							left: -1,
							width: blockWidth,
							height: 58,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Третий блок (нижний левый) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							left: -1,
							width: blockWidth,
							height: 58,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Четвёртый блок (нижний правый) - фон */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							right: -1,
							width: blockWidth,
							height: 58,
							background: colors.blue_container,
							zIndex: 43,
						}}
					/>
					{/* Четвёртый блок (нижний правый) - контур */}
					<div
						style={{
							position: 'absolute',
							bottom: -1,
							right: -1,
							width: blockWidth,
							height: 58,
							borderTop: `1px solid rgba(255, 255, 255, 0.2)`,
							pointerEvents: 'none',
							zIndex: 46,
						}}
					/>
					
					{/* Вертикальная линия между нижними блоками */}
					<div
						style={{
							position: 'absolute',
							bottom: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: 58 - 2,
							background: 'rgba(255, 255, 255, 0.2)',
							zIndex: 46,
						}}
					/>
					
					{/* Тексты для блоков */}
					{/* Верхний левый блок */}
					{infoBlocks.blocks[0] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[0]}
							blockTop={totalHeight - blockHeight - 59}
							blockLeft={blockWidth / 2}
							language={language}
						/>
					)}
					{/* Верхний правый блок */}
					{infoBlocks.blocks[1] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[1]}
							blockTop={totalHeight - blockHeight - 59}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
							language={language}
						/>
					)}
					{/* Нижний левый блок */}
					{infoBlocks.blocks[2] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[2]}
							blockTop={totalHeight - 58}
							blockLeft={blockWidth / 2}
							language={language}
						/>
					)}
					{/* Нижний правый блок */}
					{infoBlocks.blocks[3] && (
						<BlockTextsComponent 
							block={infoBlocks.blocks[3]}
							blockTop={totalHeight - 58}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
							language={language}
						/>
					)}
				</>
			)}
			</div>
			
			{/* Картинка тайла в центре - вынесена за пределы контейнера с overflow, чтобы не обрезалась */}
			{(mineData || tileData) && (
				<img
					src={mineData ? getMineImagePath(mineData) : tileData ? getTileImagePath(tileData, isCapital) : ''}
					alt={mineData ? "mine" : "tile"}
					style={{
						position: 'absolute',
						top: innerRectTop + innerHeight / 2 - 15,
						left: '50%',
						transform: `translate(calc(-50% + ${tileImageOffsetX}px), -50%)`,
						width: 190,
						height: 190,
						objectFit: 'contain',
						zIndex: 2,
					}}
				/>
			)}
		</div>
	);
}
