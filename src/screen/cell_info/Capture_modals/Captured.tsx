import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import type { ApiMine, ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { ButtonMaskOverlay, Button, ScrollPanel } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { TimeWithBg } from '../../../shared/widgets/status';
import { useTranslation } from '../../../localization';

interface TileModalCapturedProps {
        tile: ApiTile;
        onClose: () => void;
        role: Role;
	totalDamage?: number;
	currentHp?: number; // Текущее HP из tileDamage или боевого статуса
	userAttack: number;
	mineData?: ApiMine;
	onCapture?: (tile: ApiTile) => void;
	battleTimeRemaining?: number; // Оставшееся время в секундах (end_time - server_time)
	isCapital?: boolean;
	factions: FactionListItem[]; // Список фракций для отображения названия фракции и владельца
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	onBattleEnd?: () => void; // Коллбэк при истечении таймера боя
}

export default function TileModal_Captured({ onClose, tile, totalDamage = 0, currentHp, userAttack, mineData, onCapture, battleTimeRemaining, isCapital, factions, onBattleEnd }: TileModalCapturedProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [attackCooldownSeconds, setAttackCooldownSeconds] = useState<number>(0);
	const modalContentRef = React.useRef<HTMLDivElement>(null);
	const [modalRenderedHeight, setModalRenderedHeight] = useState<number>(474 - 4);
	const [modalRenderedWidth, setModalRenderedWidth] = useState<number>(358 - 4);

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

	useEffect(() => {
		setAttackCooldownSeconds(Math.max(0, Number((tile as any).attack_cooldown_seconds ?? 0)));
	}, [tile.id, (tile as any).attack_cooldown_seconds]);

	useEffect(() => {
		if (attackCooldownSeconds <= 0) return;
		const id = window.setInterval(() => {
			setAttackCooldownSeconds(prev => Math.max(0, prev - 1));
		}, 1000);
		return () => window.clearInterval(id);
	}, [attackCooldownSeconds]);

	// tile.hp - это максимальное HP из данных карты (приходит сразу с картой из /api/game/map)
	const maxHp = tile.hp; // Максимальное HP из данных карты
	// currentHp должен приходить из пропсов (combatStatus.current_hp из эндпоинта /api/combat/tile/...)
	// ВАЖНО: maxHp всегда из данных карты, currentHp всегда из эндпоинта боевки
	// Если currentHp === undefined, значит данные еще не загружены - используем maxHp как fallback
	// Если currentHp === 0, это валидное значение (клетка полностью разрушена)
	const actualCurrentHp = currentHp !== undefined ? currentHp : maxHp;
	const [isMaskActive, setIsMaskActive] = useState(false);
	
	// State для таймера
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });

	// Рассчитываем оставшееся время
	useEffect(() => {
		if (battleTimeRemaining === undefined) return;

		// Инициализируем таймер значением с сервера
		let remaining = battleTimeRemaining;

		const updateTimer = () => {
			const hours = Math.floor(remaining / 3600);
			const minutes = Math.floor((remaining % 3600) / 60);
			const seconds = remaining % 60;
			
			setTimeRemaining({ hours, minutes, seconds });
			
			// Проверяем, достиг ли таймер нуля
			if (remaining === 0) {
				// Результат захвата будет показан через CaptureReportWidget в MapScreen
				// при получении WebSocket события
				if (onBattleEnd) {
					onBattleEnd();
				}
			}
			
			remaining = Math.max(0, remaining - 1);
		};

		// Обновляем сразу
		updateTimer();

		// Обновляем каждую секунду
		const interval = setInterval(updateTimer, 1000);

		return () => clearInterval(interval);
	}, [battleTimeRemaining, onBattleEnd, actualCurrentHp]);

	const handleCaptureClick = () => {
		if (isMaskActive) return;
		setIsMaskActive(true);
		setTimeout(() => setIsMaskActive(false), 300);
		
		// Call onCapture if provided
		if (onCapture) {
			onCapture(tile);
		}
	};
	
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;
	const CONTENT_TOP_OFFSET = 50;
	const BASE_MODAL_HEIGHT = 474;
	const desiredScrollHeight = (BASE_MODAL_HEIGHT - 4) - CONTENT_TOP_OFFSET;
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

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={474}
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
						<TimeWithBg
							hours={timeRemaining.hours}
							minutes={timeRemaining.minutes}
							seconds={timeRemaining.seconds}
							top={62 - CONTENT_TOP_OFFSET}
							left={16}
						/>
						
						<DetailedInfoWidget
							top={116 - CONTENT_TOP_OFFSET}
							topHeaders={topHeaders}
							isCapital={isCapital}
							language={language}
							tileData={{
								zone: tile.zone,
								level: tile.level,
								texture: tile.texture,
							}}
							mineData={mineData}
							infoBlocks={{
								count: 2,
								blocks: [
									{ topText: 'Урон', bottomText: String(totalDamage) },
									{ topText: 'ХП', bottomText: String(maxHp) },
								],
							}}
						/>

						<Button 
							text={
								attackCooldownSeconds > 0
									? `${t('map/capture/button_capture')} (${attackCooldownSeconds}s)`
									: t('map/capture/button_capture')
							}
							top={410 - CONTENT_TOP_OFFSET} 
							left={14} 
							width={326} 
							height={48} 
							onClick={handleCaptureClick} 
							disabled={!tile.is_attackable || attackCooldownSeconds > 0}
						/>
						<ButtonMaskOverlay
							top={410 - CONTENT_TOP_OFFSET}
							left={14}
							width={326}
							height={48}
							isVisible={isMaskActive}
							zIndex={35}
						/>
					</div>
				</ScrollPanel>
			</div>
		</ModalContainer>
	);
}
