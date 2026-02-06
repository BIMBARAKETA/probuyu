import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiMine, ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import { initiateMineUpgrade } from '../../../api/game';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { ModalContainer } from '../../../shared/widgets/containers';
import { InfoBlock } from '../../../shared/widgets/info';
import { ProgressBar } from '../../../shared/widgets/progress';
import { Button, LightEffect } from '../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill, ExtremelyLowValueTextStroke, ExtremelyLowValueTextFill, ButtonText } from '../../../core/text_styles';
import defaultMine from '../../../assets/map/illustrations_webp/mine_tiles/east/default_mine.webp';
import epicMine from '../../../assets/map/illustrations_webp/mine_tiles/east/epic_mine.webp';
import arrow from '../../../assets/common/upgrade.png';
import { useTranslation } from '../../../localization';

type MineLevel = 'default' | 'improved' | 'epic';

interface TileModalMineInfoProps {
	tile: ApiTile;
	mineId: string;
	mine?: ApiMine;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info') => void;
	onSetNotification?: (notification: { text: string; palette: 'green' | 'red' } | null) => void;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
}

function formatCompactNumber(value: number): string {
	if (!Number.isFinite(value)) return '0';
	const rounded2 = Math.round(value * 100) / 100;
	return Number.isInteger(rounded2) ? String(rounded2) : rounded2.toFixed(2);
}

function mineTypeToLevel(type: ApiMine['type']): MineLevel {
	switch (type) {
		case 'EPIC':
			return 'epic';
		case 'IMPROVED':
			return 'improved';
		default:
			return 'default';
	}
}

function levelToIndex(level: MineLevel): 0 | 1 | 2 {
	switch (level) {
		case 'improved':
			return 1;
		case 'epic':
			return 2;
		default:
			return 0;
	}
}

// Vite: ассеты нужно получать через import.meta.glob(..., query:'?url')
const mineImagesByPath = import.meta.glob('../../../assets/map/illustrations_webp/mine_tiles/**/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

function getMineImage(zone: ApiMine['zone'], type: ApiMine['type']): string | undefined {
	const zoneLower = zone.toLowerCase();
	const file =
		type === 'EPIC' ? 'epic_mine.webp' :
		type === 'IMPROVED' ? 'improoved_mine.webp' :
		'default_mine.webp';
	const suffix = `/mine_tiles/${zoneLower}/${file}`;
	return Object.entries(mineImagesByPath).find(([k]) => k.endsWith(suffix))?.[1];
}

export default function TileModal_MineInfo({ onClose, mineId, mine, onSetNotification, navigate }: TileModalMineInfoProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [mineLevel, setMineLevel] = useState<MineLevel>('default');
	const [textScale, setTextScale] = useState(1);
	const [imageScale, setImageScale] = useState(1);
	const [isAnimating, setIsAnimating] = useState(false);
	const [showLightEffect, setShowLightEffect] = useState(false);
	const [triggerFade, setTriggerFade] = useState(false);

	// Синхронизируем UI-уровень с фактическим типом шахты (из API)
	useEffect(() => {
		if (!mine) return;
		setMineLevel(mineTypeToLevel(mine.type));
	}, [mine?.id, mine?.type]);

	const currentIndex = levelToIndex(mineLevel);
	const maxIndex = 2;
	const progress = maxIndex > 0 ? (currentIndex / maxIndex) * 100 : 0;

	// Конфигурация для каждого уровня шахты (имена через локализацию)
	const mineConfig = {
		default: {
			name: t('map/mine/level_default'),
		},
		improved: {
			name: t('map/mine/level_improved'),
		},
		epic: {
			name: t('map/mine/level_epic'),
		},
	} as const;

	const mineImage = mine ? getMineImage(mine.zone, mine.type) : undefined;

	// Значения для карточки (из /factions/my/detailed)
	const maxHp = mine?.hp ?? 0;
	const currentHp = (mine?.current_hp ?? mine?.hp ?? 0) as number;
	const earningsPerMinute = mine?.earnings_per_minute ?? mine?.output ?? 0;
	const earningsPerHour = earningsPerMinute * 60;

	// Анимация смены текста и картинки
	const animateTextChange = async (nextLevel: MineLevel) => {
		setIsAnimating(true);
		
		// Проверяем, нужно ли менять картинку (только при переходе на epic)
		const shouldAnimateImage = nextLevel === 'epic';
		
		// Старый текст (и картинка) увеличиваются до 125%
		setTextScale(1.25);
		if (shouldAnimateImage) setImageScale(1.25);
		await new Promise(resolve => setTimeout(resolve, 150));
		
		// Старый текст (и картинка) уменьшаются до 50% и исчезают
		setTextScale(0.5);
		if (shouldAnimateImage) setImageScale(0.5);
		
		// Одновременно меняем уровень (новый текст и картинка появятся с 50%)
		await new Promise(resolve => setTimeout(resolve, 75));
		setMineLevel(nextLevel);
		
		// Запускаем анимацию LightEffect только для epic когда начинает появляться новая шахта
		if (nextLevel === 'epic') {
			setShowLightEffect(true);
		}
		
		await new Promise(resolve => setTimeout(resolve, 75));
		
		// Новый текст (и картинка) увеличиваются до 125%
		setTextScale(1.25);
		if (shouldAnimateImage) setImageScale(1.25);
		await new Promise(resolve => setTimeout(resolve, 150));
		
		// Новый текст (и картинка) возвращаются к 100%
		setTextScale(1);
		if (shouldAnimateImage) setImageScale(1);
		await new Promise(resolve => setTimeout(resolve, 150));
		
		setIsAnimating(false);
		
		// Запускаем исчезновение LightEffect через 5 секунд (только для epic)
		if (nextLevel === 'epic') {
			setTimeout(() => {
				setTriggerFade(true);
			}, 5000); // 5 секунд отображения во второй фазе
		}
	};

	// Проверка на переход к следующему уровню
	useEffect(() => {
		// Прогресс и уровень теперь вычисляются от mine.type (сервер).
		// Здесь оставляем эффект пустым, чтобы не ломать существующую анимацию текста.
	}, [mineLevel, isAnimating]);

	const handleUpgrade = async () => {
		// Очищаем предыдущее уведомление
		onSetNotification?.(null);
		
		try {
			// console.log(`🔧 Initiating mine upgrade for mine ID: ${mineId}`);
			await initiateMineUpgrade(mineId);
			// Переходим на экран доната (как в Contribute для обычного тайла).
			navigate('donation');
	} catch (error: any) {
		console.error('❌ Mine upgrade failed:', error);

		// Извлекаем сообщение об ошибке из разных форматов ответа
		let errorMsg = '';
		if (error) {
			if (typeof error === 'string') {
				errorMsg = error;
			} else if (error.detail) {
				errorMsg = error.detail;
			} else if (error.message) {
				errorMsg = error.message;
			} else if (error.error) {
				errorMsg = typeof error.error === 'string' ? error.error : error.error.message || error.error.detail || '';
			}
		}
		
		// Определяем понятное сообщение в зависимости от типа ошибки
		let userMessage = t('notifications/map/mine_initiate_failed');
		if (errorMsg.includes('Level higher than capital')) {
			userMessage = t('notifications/map/mine_level_higher_than_capital');
		} else if (errorMsg.includes('Neighbors upgrade in progress')) {
			userMessage = t('notifications/map/neighbors_upgrading');
		} else if (errorMsg.includes('not enough gold') || errorMsg.includes('insufficient')) {
			userMessage = t('notifications/map/not_enough_gold');
		} else if (errorMsg.includes('expired') || errorMsg.includes('ended')) {
			userMessage = t('notifications/map/upgrade_time_expired');
		}
		
		onSetNotification?.({
			text: userMessage,
			palette: 'red',
		});
	}
	};
	
		const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;

		return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={537}
			animateAppear
			appearDurationMs={400}
			title={t('map/mine/title')}
			titleFontSize={titleFontSize}
		>
			
		{/* Основной контейнер */}
		<div style={{
			position: 'absolute',
			top: 70,
			left: 15,
			width: 326,
			height: 301,
			background: colors.blue_container,
			borderRadius: 11,
			border: `1px solid ${colors.black}`,
			zIndex: 40,
			overflow: 'hidden',
		}}>
				{/* Фон шахты */}
				<div style={{
					position: 'absolute',
					top: 6,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 314,
					height: 160,
					background: `linear-gradient(180deg, ${colors.blue_cyan_grad_bright} 0%, ${colors.blue_cyan_grad_dark} 100%)`,
					borderRadius: 10,
				}}>
				{/* LightEffect */}
				{showLightEffect && (
					<LightEffect 
						size={225}
						top={-32.5}
						left={44.5}
						animate={true}
						phase1Duration={300}
						triggerFade={triggerFade}
					/>
				)}
					
					{/* Картинка шахты */}
					<img 
						src={mineImage}
						alt="Mine"
						style={{
							position: 'absolute',
							bottom: 6,
							left: '50%',
							transform: `translateX(-50%) scale(${imageScale})`,
							transformOrigin: 'center bottom',
							transition: 'transform 0.15s ease-in-out, opacity 0.15s ease-in-out',
							opacity: imageScale < 0.7 ? 0 : 1,
							width: 174,
							height: 179,
							zIndex: 50,
						}}
					/>
				</div>

				{/* Текст названия шахты */}
				<div style={{ 
					position: 'relative', 
					top: 176, 
					left: 14,
					transform: `scale(${textScale})`,
					transformOrigin: 'left center',
					transition: 'transform 0.15s ease-in-out, opacity 0.15s ease-in-out',
					opacity: textScale < 0.7 ? 0 : 1,
				}}>
				{/* Контур (stroke) */}
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					top: 0,
					left: 0,
				} as React.CSSProperties}>
					{mineConfig[mineLevel].name}
				</div>
				{/* Заливка (fill) */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 0,
					left: 0,
				} as React.CSSProperties}>
					{mineConfig[mineLevel].name}
				</div>
				{/* Невидимая копия для размера */}
				<div style={{
					...MediumValueTextFill(),
					visibility: 'hidden',
				} as React.CSSProperties}>
					{mineConfig[mineLevel].name}
				</div>
			</div>

			{/* Стрелка */}
			<img 
				src={arrow}
				alt="Arrow"
				style={{
					position: 'absolute',
					top: 206,
					left: 10,
					width: 21,
					height: 24,
					zIndex: 60,
				}}
			/>

			{/* Прогресс-бар */}
			<div style={{ position: 'absolute', top: 210, left: 18, width: 298, height: 16 }}>
				<ProgressBar 
					progress={progress} 
					top={0} 
					left={0} 
					length={298} 
					height={16} 
				/>
				
				{/* Текст прогресса */}
				<div style={{ position: 'absolute', top: 'calc(50% + 1px)', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 70 }}>
					{/* Контур (stroke) */}
					<div style={{
						...ExtremelyLowValueTextStroke(),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{currentIndex}\{maxIndex}
					</div>
					{/* Заливка (fill) */}
					<div style={{
						...ExtremelyLowValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{currentIndex}\{maxIndex}
					</div>
					{/* Невидимая копия для размера */}
					<div style={{
						...ExtremelyLowValueTextFill(),
						visibility: 'hidden',
					} as React.CSSProperties}>
						{currentIndex}\{maxIndex}
					</div>
			</div>
		</div>
		
	<InfoBlock 
		top={242} 
		left={-1} 
		width={162.5} 
		height={58} 
		leftLabel={t('map/common/hp')}
		leftValue={String(currentHp || maxHp || 0)} 
		rightLabel={t('map/common/gold_label')}
		rightValue={`+${formatCompactNumber(earningsPerHour)}/hr`}
		labelFontSize={isRussian ? 'calc(var(--font-size-small) + 4px)' : undefined}
	/>
		</div>

			{/* Дополнительный контейнер */}
			<div style={{
				position: 'absolute',
				top: 383,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 326,
				height: 74,
				background: colors.blue_container,
				borderRadius: 11,
				border: `1px solid ${colors.black}`,
				boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
			zIndex: 40,
		}}>
		{/* Текст "capture mines: 1/3" - контур */}
		<div style={{
			...ButtonText({ position: { top: 12, left: 12 } }),
			color: 'transparent',
		} as React.CSSProperties}>
			{t('map/mine/capture_mines', { captured: 1, total: 3 })}
		</div>
		{/* Текст "capture mines: 1/3" - заливка */}
		<div style={{
			...ButtonText({ position: { top: 12, left: 12 } }),
			WebkitTextStroke: '0 transparent',
			textShadow: 'none',
			zIndex: 1,
		} as React.CSSProperties}>
			{t('map/mine/capture_mines', { captured: 1, total: 3 })}
		</div>

		{/* Текст "faction income: +8/hr" - контур */}
		<div style={{
			...ButtonText({ position: { top: 38, left: 12 } }),
			color: 'transparent',
		} as React.CSSProperties}>
			{t('map/mine/faction_income', { income: 8 })}
		</div>
		{/* Текст "faction income: +8/hr" - заливка */}
		<div style={{
			...ButtonText({ position: { top: 38, left: 12 } }),
			WebkitTextStroke: '0 transparent',
			textShadow: 'none',
			zIndex: 1,
		} as React.CSSProperties}>
			{t('map/mine/faction_income', { income: 8 })}
		</div>
			</div>

			<Button 
				text={t('map/mine/button_upgrade')} 
				top={473} 
				left={16} 
				onClick={handleUpgrade} 
				palette="green" 
			/>
		</ModalContainer>
	);
}

