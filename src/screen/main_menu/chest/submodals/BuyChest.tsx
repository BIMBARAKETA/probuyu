import type { ReactElement } from 'react';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { colors } from '../../../../core/app_colors';
import { MediumValueTextFill } from '../../../../core/text_styles';

interface BuyChestProps {
	onClose: () => void;
	onConfirm: () => void;
}

export default function BuyChest({ onClose, onConfirm }: BuyChestProps): ReactElement {
	const fillStyles = MediumValueTextFill();

	const handleConfirm = () => {
		onConfirm();
		// Не закрываем модалку здесь - родительский компонент управляет переходом
	};

	return (
		<ModalContainer
			width={358}
			height={236}
			title="Confirm Chest Purchase?"
			onClose={onClose}
			showCloseButton={false}
			animateAppear={true}
		>
		{/* Главный текст */}
		<div style={{
			position: 'absolute',
			top: 76,
			left: 16,
			right: 16,
			textAlign: 'left',
			fontFamily: fillStyles.fontFamily,
			fontWeight: fillStyles.fontWeight,
			fontSize: 14,
			lineHeight: '20px',
			color: colors.white,
			WebkitTextStroke: `2px ${colors.black}`,
			textStroke: `2px ${colors.black}`,
			paintOrder: 'stroke fill',
		} as React.CSSProperties}>
			This action will spend your Stars to buy a chest. The chest may contain gold, boosters, or special items. Do you want to continue?
		</div>
			
			{/* Кнопка "cancel" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 16
			}}>
				<Button
					text="cancel"
					width={159}
					height={44}
					palette="blue"
					onClick={onClose}
					zIndex={1}
				/>
			</div>
			
			{/* Кнопка "continue" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				right: 16
			}}>
				<Button
					text="continue"
					width={159}
					height={44}
					palette="green"
					onClick={handleConfirm}
					zIndex={1}
				/>
			</div>
		</ModalContainer>
	);
}

