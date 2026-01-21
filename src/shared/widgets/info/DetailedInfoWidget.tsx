import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';

interface BlockTexts {
	topText: string; // Верхний текст (синий, 12px)
	bottomText: string; // Нижний текст (черно-белый, 18px)
}

interface InfoBlocksConfig {
	count: 2 | 4; // Количество блоков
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

const mineAssets = import.meta.glob('../../../assets/map/illustrations_webp/mine_tiles/**/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

interface DetailedInfoWidgetProps {
	top?: number;
	bottomText?: string;
	topHeaders?: string[];
	infoBlocks?: InfoBlocksConfig;
	tileData?: TileData; // Данные тайла для отображения картинки
	mineData?: MineData; // Данные шахты для отображения картинки
}

// Компонент для текстов внутри инфоблока
function BlockTextsComponent({ topText, bottomText, blockTop, blockLeft }: { topText: string; bottomText: string; blockTop: number; blockLeft: number }): ReactElement {
	return (
		<>
			{/* Верхний текст - синий, размер 12 */}
			<div style={{ position: 'absolute', top: blockTop + 0, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
				{/* Синяя обводка */}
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
					{topText}
				</div>
				{/* Белая заливка */}
				<div
					style={{
						...SmallTextFill({ fontSize: 12 }),
						position: 'absolute',
						left: '50%',
						transform: 'translateX(-50%)',
						whiteSpace: 'nowrap',
					} as React.CSSProperties}
				>
					{topText}
				</div>
				{/* Невидимый для размера */}
				<div
					style={{
						...SmallTextFill({ fontSize: 12 }),
						visibility: 'hidden',
						whiteSpace: 'nowrap',
					} as React.CSSProperties}
				>
					{topText}
				</div>
			</div>
			
			{/* Нижний текст - черно-белый, размер 18 */}
			<div style={{ position: 'absolute', top: blockTop + 20, left: blockLeft, transform: 'translateX(-50%)', textAlign: 'center', zIndex: 47 }}>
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
					{bottomText}
				</div>
				{/* Белая заливка */}
				<div
					style={{
						...MediumValueTextFill({ fontSize: 18 }),
						position: 'absolute',
						left: '50%',
						transform: 'translateX(-50%)',
						whiteSpace: 'nowrap',
					} as React.CSSProperties}
				>
					{bottomText}
				</div>
				{/* Невидимый для размера */}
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
		</>
	);
}

// Функция для получения пути к изображению тайла
function getTileImagePath(tileData: TileData): string {
	const zoneNames: Record<TileData['zone'], string> = {
		NORTH: 'north',
		EAST: 'east',
		SOUTH: 'south',
		WEST: 'west',
	};
	
	const zoneName = zoneNames[tileData.zone];
	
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
	// Замоканные пропсы
	bottomText,
	topHeaders,
	infoBlocks,
	tileData,
	mineData
}: DetailedInfoWidgetProps): ReactElement {
	// Константы для размеров
	const innerWidth = 314;
	const innerHeight = 160;
	const padding = 6; // Отступ с каждой стороны
	const textGap = 10; // Отступ между прямоугольником и текстом
	const blockWidth = 164; // Ширина инфо-блока
	
	// Высота для topHeaders (если есть)
	const topHeadersHeight = (topHeaders && topHeaders.length > 0) ? 64 : 0; // Высота под верхние заголовки
	
	// Высота для bottomText (если есть)
	const bottomTextHeight = bottomText ? 38 : 0; // Высота под нижний текст
	
	// Высота одного блока (дефолт 58)
	const blockHeight = infoBlocks?.height ?? 58;
	
	// Высота для infoBlocks (если есть)
	const infoBlocksHeight = infoBlocks 
		? (infoBlocks.count === 4 ? blockHeight + 59 : blockHeight)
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
				left: '50%',
				transform: 'translateX(-50%)',
				width: innerWidth + (padding * 2), // 314 + 6 + 6 = 326
				height: totalHeight,
				background: colors.blue_container,
				borderRadius: 12,
				border: `1px solid ${colors.black}`,
				overflow: 'hidden',
				zIndex: 50,
			}}
		>
			{/* Top Headers - отображается только если передан */}
			{topHeaders && topHeaders.length > 0 && (
				<>
					{/* Первый заголовок - fontSize 24, top 10, left 14 */}
					{topHeaders[0] && (
						<div style={{ position: 'absolute', top: 10, left: 14 }}>
							{/* Черная обводка (stroke) */}
							<div
								style={{
									...MediumValueTextStroke({ fontSize: 24 }),
									position: 'absolute',
									left: 0,
									whiteSpace: 'nowrap',
								} as React.CSSProperties}
							>
								{topHeaders[0]}
							</div>
							{/* Белая заливка (fill) */}
							<div
								style={{
									...MediumValueTextFill({ fontSize: 24 }),
									position: 'absolute',
									left: 0,
									whiteSpace: 'nowrap',
								} as React.CSSProperties}
							>
								{topHeaders[0]}
							</div>
							{/* Невидимый текст для сохранения размера */}
							<div
								style={{
									...MediumValueTextFill({ fontSize: 24 }),
									visibility: 'hidden',
									whiteSpace: 'nowrap',
								} as React.CSSProperties}
							>
								{topHeaders[0]}
							</div>
						</div>
					)}
					
					{/* Второй заголовок - fontSize 20, top 38, left 14, синий шрифт */}
					{topHeaders[1] && (
						<div style={{ position: 'absolute', top: 38, left: 14 }}>
							{/* Синяя обводка (stroke) */}
							<div
								style={{
									...SmallTextStroke({ fontSize: 20 }),
									position: 'absolute',
									left: 0,
									whiteSpace: 'nowrap',
								} as React.CSSProperties}
							>
								{topHeaders[1]}
							</div>
							{/* Белая заливка (fill) */}
							<div
								style={{
									...SmallTextFill({ fontSize: 20 }),
									position: 'absolute',
									left: 0,
									whiteSpace: 'nowrap',
								} as React.CSSProperties}
							>
								{topHeaders[1]}
							</div>
							{/* Невидимый текст для сохранения размера */}
							<div
								style={{
									...SmallTextFill({ fontSize: 20 }),
									visibility: 'hidden',
									whiteSpace: 'nowrap',
								} as React.CSSProperties}
							>
								{topHeaders[1]}
							</div>
						</div>
					)}
				</>
			)}
			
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
			>
				{/* Картинка тайла в центре */}
				{(mineData || tileData) && (
					<img
						src={mineData ? getMineImagePath(mineData) : tileData ? getTileImagePath(tileData) : ''}
						alt={mineData ? "mine" : "tile"}
						style={{
							position: 'absolute',
							top: 'calc(50% - 15px)',
							left: '50%',
							transform: 'translate(-50%, -50%)',
							width: 190,
							height: 190,
							objectFit: 'contain',
						}}
					/>
				)}
			</div>
			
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
							borderTop: `1px solid ${colors.blue_bright_container}`,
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
							borderTop: `1px solid ${colors.blue_bright_container}`,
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
							background: colors.blue_bright_container,
							zIndex: 46,
						}}
					/>
					
					{/* Тексты для блоков */}
					{infoBlocks.blocks[0] && (
						<BlockTextsComponent 
							topText={infoBlocks.blocks[0].topText} 
							bottomText={infoBlocks.blocks[0].bottomText}
							blockTop={totalHeight - blockHeight}
							blockLeft={blockWidth / 2}
						/>
					)}
					{infoBlocks.blocks[1] && (
						<BlockTextsComponent 
							topText={infoBlocks.blocks[1].topText} 
							bottomText={infoBlocks.blocks[1].bottomText}
							blockTop={totalHeight - blockHeight}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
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
							borderTop: `1px solid ${colors.blue_bright_container}`,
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
							borderTop: `1px solid ${colors.blue_bright_container}`,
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
							background: colors.blue_bright_container,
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
							borderTop: `1px solid ${colors.blue_bright_container}`,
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
							borderTop: `1px solid ${colors.blue_bright_container}`,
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
							background: colors.blue_bright_container,
							zIndex: 46,
						}}
					/>
					
					{/* Тексты для блоков */}
					{/* Верхний левый блок */}
					{infoBlocks.blocks[0] && (
						<BlockTextsComponent 
							topText={infoBlocks.blocks[0].topText} 
							bottomText={infoBlocks.blocks[0].bottomText}
							blockTop={totalHeight - blockHeight - 59}
							blockLeft={blockWidth / 2}
						/>
					)}
					{/* Верхний правый блок */}
					{infoBlocks.blocks[1] && (
						<BlockTextsComponent 
							topText={infoBlocks.blocks[1].topText} 
							bottomText={infoBlocks.blocks[1].bottomText}
							blockTop={totalHeight - blockHeight - 59}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
						/>
					)}
					{/* Нижний левый блок */}
					{infoBlocks.blocks[2] && (
						<BlockTextsComponent 
							topText={infoBlocks.blocks[2].topText} 
							bottomText={infoBlocks.blocks[2].bottomText}
							blockTop={totalHeight - 58}
							blockLeft={blockWidth / 2}
						/>
					)}
					{/* Нижний правый блок */}
					{infoBlocks.blocks[3] && (
						<BlockTextsComponent 
							topText={infoBlocks.blocks[3].topText} 
							bottomText={infoBlocks.blocks[3].bottomText}
							blockTop={totalHeight - 58}
							blockLeft={innerWidth + (padding * 2) - blockWidth / 2}
						/>
					)}
				</>
			)}
		</div>
	);
}
