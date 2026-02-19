import type { ReactElement } from 'react';
import { useState, useEffect, useRef } from 'react';
import type { ApiMine, ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { Button, ScrollPanel } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { TimeWithBg } from '../../../shared/widgets/status';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
	 	navigate?: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	onCapture: (tile: ApiTile) => void;
	userAttack: number;
	mineData?: ApiMine;
	totalDamage: number;
	currentHp?: number; // Текущее HP из tileDamage или боевого статуса
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
}

function formatCompactNumber(value: number): string {
	if (!Number.isFinite(value)) return '0';
	const rounded2 = Math.round(value * 100) / 100;
	return Number.isInteger(rounded2) ? String(rounded2) : rounded2.toFixed(2);
}

export default function TileModal_AbleToCapture({ onClose, tile, factions, onCapture, userAttack, mineData, totalDamage, currentHp, navigate: _navigate }: TileModalAbleToCaptureProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const isCapital = !mineData && factions.some(f => f.capital_tile_id === tile.id);

	// Вычисляем высоту DetailedInfoWidget
	const calculateWidgetHeight = () => {
		const baseHeight = 172; // innerHeight + padding * 2
		const blockHeight = 58; // Высота одного блока
		const infoBlocksHeight = blockHeight + 59; // Для 4 блоков
		
		// Найти фракцию для определения количества заголовков
		const factionId = (tile as any).defending_faction_id || tile.faction_id;
		const faction = factions.find((f) => f.id === factionId);
		const topHeadersHeight = faction ? 64 : 40; // 64 для двух текстов, 40 для одного
		
		const bottomTextHeight = 0; // Нет bottomText
		
		return baseHeight + topHeadersHeight + bottomTextHeight + infoBlocksHeight;
	};

	const widgetHeight = calculateWidgetHeight();
	
	// Рассчитываем высоту модалки
	const hasImmunityTimer = tile.is_immune && tile.immunity_expires_at;
	const timerHeight = hasImmunityTimer ? 58 : 0; // Таймер + отступ
	const widgetTop = hasImmunityTimer ? 116 : 58;
	const buttonTop = widgetTop + widgetHeight + 12; // 12px отступ между виджетом и кнопкой
	const buttonHeight = 48;
	const bottomMargin = 14; // Отступ снизу
	const modalHeight = buttonTop + buttonHeight + bottomMargin;

	// ScrollPanel sizing (adaptive)
	const CONTENT_TOP_OFFSET = 50; // оставляем зону под заголовок/крестик
	const modalContentRef = useRef<HTMLDivElement>(null);
	const [modalRenderedHeight, setModalRenderedHeight] = useState<number>(modalHeight - 4);
	const [modalRenderedWidth, setModalRenderedWidth] = useState<number>(358 - 4);

	const desiredScrollHeight = (modalHeight - 4) - CONTENT_TOP_OFFSET;
	const availableScrollHeight = modalRenderedHeight - CONTENT_TOP_OFFSET;
	const scrollPanelHeight = Math.min(desiredScrollHeight, Math.max(100, availableScrollHeight));

	useEffect(() => {
		const el = modalContentRef.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			setModalRenderedHeight(entry.contentRect.height);
			setModalRenderedWidth(entry.contentRect.width);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);


	// Найти фракцию по tile.faction_id (владелец клетки)
	// Если клетка в бою, используем defending_faction_id, иначе faction_id
	const factionId = (tile as any).defending_faction_id || tile.faction_id;
	const faction = factions.find((f) => f.id === factionId);
	
	// Определяем заголовки для инфовиджета
	// Если фракция найдена - показываем название и владельца (два текста)
	// Если нет - показываем "Нейтральная клетка" (один текст)
	const topHeaders = faction 
		? [
			faction.name.length > 12 ? faction.name.substring(0, 12) : faction.name, 
			faction.owner_name
		  ]
		: t('map/tile_info/neutral_tile');
	const territory = getLocalizedZone(tile.zone, t);
	const level = (mineData?.level ?? tile.level ?? 1).toString();
	const maxHp = tile.hp;
	// const actualCurrentHp = currentHp ?? maxHp;

	// Для шахт меняем отображение
	const leftLabel = mineData ? t('map/tile_info/gold') : t('map/tile_info/territory');
	const leftValue = mineData
		? `+${formatCompactNumber(((mineData.earnings_per_minute ?? mineData.output ?? 0) as number) * 60)}/hr`
		: territory;

	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;
	
	// Таймер иммунитета
	const [immunityTimeRemaining, setImmunityTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
	
	useEffect(() => {
		if (!tile.is_immune || !tile.immunity_expires_at) {
			setImmunityTimeRemaining({ hours: 0, minutes: 0, seconds: 0 });
			return;
		}
		
		const updateTimer = () => {
			const now = Math.floor(Date.now() / 1000); // Текущее время в секундах (Unix timestamp)
			const expiresAt = tile.immunity_expires_at!;
			const remaining = Math.max(0, expiresAt - now);
			
			const hours = Math.floor(remaining / 3600);
			const minutes = Math.floor((remaining % 3600) / 60);
			const seconds = remaining % 60;
			
			setImmunityTimeRemaining({ hours, minutes, seconds });
		};
		
		// Обновляем сразу
		updateTimer();
		
		// Обновляем каждую секунду
		const interval = setInterval(updateTimer, 1000);
		
		return () => clearInterval(interval);
	}, [tile.is_immune, tile.immunity_expires_at]);
	
	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={modalHeight}
			animateAppear
			appearDurationMs={400}
			title={t('map/capture/capture_tile_title')}
			titleFontSize={titleFontSize}
		>
			<div ref={modalContentRef} style={{ position: 'absolute', inset: 0 }}>
				<ScrollPanel
					top={CONTENT_TOP_OFFSET}
					left={0}
					width={modalRenderedWidth}
					height={scrollPanelHeight}
					noBorder
				>
					<div style={{ position: 'relative', height: desiredScrollHeight }}>
						{/* Таймер иммунитета - показываем только если есть иммунитет */}
						{hasImmunityTimer && (
							<div style={{ position: 'absolute', top: 62 - CONTENT_TOP_OFFSET, left: 16, zIndex: 100 }}>
								<TimeWithBg 
									hours={immunityTimeRemaining.hours} 
									minutes={immunityTimeRemaining.minutes} 
									seconds={immunityTimeRemaining.seconds} 
									top={0} 
									left={0} 
								/>
							</div>
						)}

						{/* DetailedInfoWidget заменяет TeamInfo */}
						<DetailedInfoWidget 
							top={widgetTop - CONTENT_TOP_OFFSET}
							topHeaders={topHeaders}
							// bottomText={t('map/capture/capture_tile_title')}
							isCapital={isCapital}
							language={language}
							tileData={{
								zone: tile.zone,
								level: tile.level,
								texture: tile.texture
							}}
							mineData={mineData}
							infoBlocks={{ 
								count: 4,
								blocks: [							
									{ topText: leftLabel, bottomText: leftValue },
									{ topText: t('map/tile_info/level'), bottomText: level },
									{ topText: t('map/tile_info/your_attack'), bottomText: `${userAttack}` },
									{ topText: t('map/tile_info/hp'), bottomText: `${maxHp}` }
								]
							}}
						/>
						
						{/* Показываем иммунитет вместо кнопки захвата, если клетка в иммунитете */}
						{tile.is_immune ? (
							<div
								style={{
									position: 'absolute',
									top: buttonTop - CONTENT_TOP_OFFSET,
									left: 14,
									width: 326,
									height: 48,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									background: 'rgba(128, 128, 128, 0.3)',
									borderRadius: '8px',
									color: '#808080',
									fontSize: isRussian ? 'calc(var(--font-size-medium) + 2px)' : 'var(--font-size-medium)',
									fontWeight: 'bold',
									textAlign: 'center',
								}}
							>
								{(() => {
									const immunityText = t('map/capture/immunity');
									// Если функция вернула сам ключ (перевод не найден), используем fallback
									return immunityText === 'map/capture/immunity' ? 'Иммунитет' : immunityText;
								})()}
							</div>
						) : (
							<Button 
								text={isRussian ? "Инициировать захват" : "Initiate capture"}
								top={buttonTop - CONTENT_TOP_OFFSET}
								left={14} 
								width={326} 
								height={48} 
								onClick={() => onCapture(tile)} 
								disabled={!tile.is_attackable}
							/>
						)}
					</div>
				</ScrollPanel>
			</div>

			</ModalContainer>
	);
}
