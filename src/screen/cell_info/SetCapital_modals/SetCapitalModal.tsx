import { useState, type ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import { setCapital } from '../../../api/fractions';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { ModalContainer } from '../../../shared/widgets/containers';
import { InfoBlock } from '../../../shared/widgets/info';
import { Button, NotifyBanner } from '../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import capitalEast from '../../../assets/map/illustrations_webp/capitals/east/lvl_1.webp';
import capitalWest from '../../../assets/map/illustrations_webp/capitals/west/lvl_1.webp';
import capitalNorth from '../../../assets/map/illustrations_webp/capitals/north/lvl_1.webp';
import capitalSouth from '../../../assets/map/illustrations_webp/capitals/south/lvl_1.webp';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

interface SetCapitalModalProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onConfirm?: () => void;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	onSetNotification?: (notification: { text: string; palette: 'green' | 'red' } | null) => void;
}

export default function SetCapitalModal({ tile, onClose, onConfirm, notification, onCloseNotification, onSetNotification }: SetCapitalModalProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [isLoading, setIsLoading] = useState(false);
	// Конфигурация для каждой зоны (имена и бонусы через локализацию)
	const capitalConfig = {
		NORTH: {
			name: t('map/set_capital/north_name'),
			image: capitalNorth,
			bonus: t('map/set_capital/bonus_defence'),
			bonusValue: '20%',
		},
		EAST: {
			name: t('map/set_capital/east_name'),
			image: capitalEast,
			bonus: t('map/set_capital/bonus_attack'),
			bonusValue: '10%',
		},
		SOUTH: {
			name: t('map/set_capital/south_name'),
			image: capitalSouth,
			bonus: t('map/set_capital/bonus_gold'),
			bonusValue: '20%',
		},
		WEST: {
			name: t('map/set_capital/west_name'),
			image: capitalWest,
			bonus: t('map/set_capital/bonus_exp'),
			bonusValue: '5%',
		},
	} as const;

	const config = capitalConfig[tile.zone];

	const handleConfirm = async () => {
		if (isLoading) return;
		
		setIsLoading(true);
		
		// Очистить предыдущее уведомление
		onSetNotification?.(null);
		
		try {
			// console.log('🏰 Confirming capital placement on tile:', tile.id);
			await setCapital(tile.id);
			// console.log('✅ Capital set successfully');

			// Показать успешное уведомление
			onSetNotification?.({ text: t('map/set_capital/success'), palette: 'green' });
			
			// Закрыть модальное окно
			onClose();
			
			// Вызвать callback если он есть
			onConfirm?.();
		} catch (err) {
			console.error('❌ Failed to set capital:', err);

			// Показать уведомление об ошибке
			const errorMessage =
				(err instanceof Error && err.message) || t('map/set_capital/error_generic');
			onSetNotification?.({ text: errorMessage, palette: 'red' });
		} finally {
			setIsLoading(false);
		}
	};
	
	const titleFontSize = isRussian ? 'var(--font-size-title)' : undefined;

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={424}
			animateAppear
			appearDurationMs={400}
			title={t('map/set_capital/title')}
			titleFontSize={titleFontSize}
		>
			
		{/* Основной контейнер */}
		<div style={{
			position: 'absolute',
			top: 70,
			left: 15,
			width: 326,
			height: 276,
			background: colors.blue_container,
			borderRadius: 11,
			border: `1px solid ${colors.black}`,
			zIndex: 40,
			overflow: 'visible',
		}}>
				{/* Фон столицы */}
				<div style={{
					position: 'absolute',
					top: 6,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 314,
					height: 160,
					background: `linear-gradient(180deg, ${colors.blue_cyan_grad_bright} 0%, ${colors.blue_cyan_grad_dark} 100%)`,
					borderRadius: 10,
					overflow: 'visible',
				}}>
					
					{/* Картинка столицы */}
					<img 
						src={config.image}
						alt="Capital"
						style={{
							position: 'absolute',
							bottom: -4,
							left: '50%',
							transform: 'translateX(-50%)',
							transformOrigin: 'center bottom',
							width: 200,
							height: 205,
							zIndex: 50,
						}}
					/>
				</div>

				{/* Текст названия столицы */}
				<div style={{ 
					position: 'relative', 
					top: 176, 
					left: 14,
				}}>
				{/* Контур (stroke) */}
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					top: 0,
					left: 0,
				} as React.CSSProperties}>
					{config.name}
				</div>
				{/* Заливка (fill) */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 0,
					left: 0,
				} as React.CSSProperties}>
					{config.name}
				</div>
				{/* Невидимая копия для размера */}
				<div style={{
					...MediumValueTextFill(),
					visibility: 'hidden',
				} as React.CSSProperties}>
					{config.name}
				</div>
			</div>
		
		<InfoBlock 
			top={218} 
			left={-1} 
			width={162.5} 
			height={58} 
			leftLabel={t('map/tile_info/territory')}
			leftValue={getLocalizedZone(tile.zone, t)} 
			rightLabel={config.bonus} 
			rightValue={config.bonusValue} 
		/>
		</div>

			<Button 
				text={isLoading ? t('map/set_capital/button_loading') : t('map/set_capital/button_confirm')} 
				top={358} 
				left={16} 
				onClick={handleConfirm} 
				palette="green" 
			/>

			{notification && (
				<NotifyBanner 
					text={notification.text}
					palette={notification.palette}
					isVisible={true}
					onClose={onCloseNotification}
				/>
			)}
			
		</ModalContainer>
	);
}

