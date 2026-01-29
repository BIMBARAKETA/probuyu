import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiMine, ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { TopStatText, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock, DetailedInfoWidget } from '../../../shared/widgets/info';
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
	const [attackCooldownSeconds, setAttackCooldownSeconds] = useState<number>(0);
	const isCapital = !mineData && factions.some(f => f.capital_tile_id === tile.id);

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

	// Найти фракцию по tile.faction_id
	const faction = factions.find((f) => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? t('map/tile_info/unknown');
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? t('map/tile_info/unknown');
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
			height={tile.is_immune && tile.immunity_expires_at ? 529 : 471}
			animateAppear
			appearDurationMs={400}
			title={t('map/capture/capture_tile_title')}
			titleFontSize={titleFontSize}
		>
				
				{/* Стрелочки перехода убраны по требованию */}
				
				
				<TopStatText text={t('map/capture/attack_tiles_per_hour', { count: 1 })} top={62} left={16} />
				{/* Таймер иммунитета - показываем только если есть иммунитет */}
				{tile.is_immune && tile.immunity_expires_at && (
					<div style={{ position: 'absolute', top: 102, left: 16, zIndex: 100 }}>
						<TimeWithBg 
							hours={immunityTimeRemaining.hours} 
							minutes={immunityTimeRemaining.minutes} 
							seconds={immunityTimeRemaining.seconds} 
							top={0} 
							left={0} 
						/>
					</div>
				)}
				{/* Сдвигаем TeamInfo ниже, если есть таймер иммунитета */}
				<TeamInfo teamName={teamName} ownerName={ownerName} top={tile.is_immune && tile.immunity_expires_at ? 156 : 98}>
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
						<InfoBlock
							bottom={0}
							left={-1}
							width={162.5}
							height={58}
							leftLabel={leftLabel}
							leftValue={leftValue}
							rightLabel={t('map/tile_info/level')}
							rightValue={level}
							valueFontSize={isRussian ? 'calc(var(--font-size-medium) + 2px)' : undefined}
						/>
					</div>
				</TeamInfo>
				
				{/* Новый DetailedInfoWidget поверх TeamInfo */}
				<DetailedInfoWidget 
					top={tile.is_immune && tile.immunity_expires_at ? 156 : 98}
					// topHeaders={[teamName, ownerName]}
					// bottomText={t('map/capture/capture_tile_title')}
					isCapital={isCapital}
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
							top: tile.is_immune && tile.immunity_expires_at ? 465 : 407,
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
						text={
							attackCooldownSeconds > 0
								? `${t('map/capture/button_capture')} (${attackCooldownSeconds}s)`
								: t('map/capture/button_capture')
						}
						top={407} 
						left={14} 
						width={326} 
						height={48} 
						onClick={() => onCapture(tile)} 
						disabled={!tile.is_attackable || attackCooldownSeconds > 0}
					/>
				)}

			</ModalContainer>
	);
}
