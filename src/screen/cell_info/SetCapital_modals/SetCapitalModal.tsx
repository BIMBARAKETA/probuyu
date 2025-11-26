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
	const [isLoading, setIsLoading] = useState(false);
	// Конфигурация для каждой зоны
	const capitalConfig = {
		NORTH: {
			name: 'Northern Capital',
			image: capitalNorth,
			bonus: 'Defence',
			bonusValue: '20%',
		},
		EAST: {
			name: 'Eastern Capital',
			image: capitalEast,
			bonus: 'Attack',
			bonusValue: '10%',
		},
		SOUTH: {
			name: 'Southern Capital',
			image: capitalSouth,
			bonus: 'Gold',
			bonusValue: '20%',
		},
		WEST: {
			name: 'Western Capital',
			image: capitalWest,
			bonus: 'Exp',
			bonusValue: '5%',
		},
	};

	const config = capitalConfig[tile.zone];

	const handleConfirm = async () => {
		if (isLoading) return;
		
		setIsLoading(true);
		
		// Очистить предыдущее уведомление
		onSetNotification?.(null);
		
		try {
			console.log('🏰 Confirming capital placement on tile:', tile.id);
			await setCapital(tile.id);
			console.log('✅ Capital set successfully');
			
			// Показать успешное уведомление
			onSetNotification?.({ text: 'Capital set successfully!', palette: 'green' });
			
			// Закрыть модальное окно
			onClose();
			
			// Вызвать callback если он есть
			onConfirm?.();
		} catch (err) {
			console.error('❌ Failed to set capital:', err);
			
			// Показать уведомление об ошибке
			const errorMessage = err instanceof Error ? err.message : 'Failed to set capital';
			onSetNotification?.({ text: errorMessage, palette: 'red' });
		} finally {
			setIsLoading(false);
		}
	};
	
	return (
		<ModalContainer onClose={onClose} width={358} height={424} animateAppear appearDurationMs={400} title="Set the capital">
			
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
			leftLabel="territory" 
			leftValue={tile.zone} 
			rightLabel={config.bonus} 
			rightValue={config.bonusValue} 
		/>
		</div>

			<Button 
				text={isLoading ? "loading..." : "confirm"} 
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

