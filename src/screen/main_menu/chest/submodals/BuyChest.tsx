import type { ReactElement } from 'react';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { colors } from '../../../../core/app_colors';
import { MediumValueTextFill } from '../../../../core/text_styles';
import { useTranslation } from '../../../../localization';

interface BuyChestProps {
	onClose: () => void;
	onConfirm: () => void;
}

export default function BuyChest({ onClose, onConfirm }: BuyChestProps): ReactElement {
	const fillStyles = MediumValueTextFill();
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	const handleConfirm = () => {
		onConfirm();
		// Не закрываем модалку здесь - родительский компонент управляет переходом
	};

	return (
		<ModalContainer
			width={358}
			height={236}
			title={t('footer_menu/chest/buy_modal/title')}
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
			fontSize: isRussian ? 12 : 14,
			lineHeight: '20px',
			color: colors.white,
			WebkitTextStroke: `2px ${colors.black}`,
			textStroke: `2px ${colors.black}`,
			paintOrder: 'stroke fill',
		} as React.CSSProperties}>
			{t('footer_menu/chest/buy_modal/body')}
		</div>
			
			{/* Кнопка "cancel" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 16
			}}>
				<Button
					text={t('footer_menu/chest/buy_modal/cancel')}
					width={159}
					height={44}
					palette="blue"
					fontSize={isRussian ? 14 : undefined}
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
					text={t('footer_menu/chest/buy_modal/continue')}
					width={159}
					height={44}
					palette="green"
					fontSize={isRussian ? 14 : undefined}
					onClick={handleConfirm}
					zIndex={1}
				/>
			</div>
		</ModalContainer>
	);
}

