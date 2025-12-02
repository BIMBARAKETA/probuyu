import type { ReactElement } from 'react';
import { useState } from 'react';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { colors } from '../../../../core/app_colors';
import { MediumValueTextFill } from '../../../../core/text_styles';
import coinIcon from '../../../../assets/common/coin.png';
import { useTranslation } from '../../../../localization';

interface CreateFactionProps {
	onClose: () => void;
	onCreate: (factionName: string) => void;
	username?: string;
}

function InputPanel({ top, placeholder, value, onChange, label, showCoinIcon }: { top: number; placeholder: string; value: string; onChange: (value: string) => void; label: string; showCoinIcon?: boolean }): ReactElement {
	const fillStyles = MediumValueTextFill();
	const { language } = useTranslation();
	const isRussian = language === 'ru';
	
	const handleChange = (newValue: string) => {
		// Если остался только пробел, удаляем его
		if (newValue === ' ') {
			onChange('');
		}
		// Если текст не начинается с пробела и не пустой, добавляем пробел в начало
		else if (newValue.length > 0 && !newValue.startsWith(' ')) {
			onChange(' ' + newValue);
		} else {
			onChange(newValue);
		}
	};
	
	return (
		<div style={{ position: 'relative' }}>
			{/* Label над полем ввода */}
			<div style={{
				position: 'absolute',
				top: top - 20,
				left: 0,
				fontSize: 12,
				color: '#9fccfe',
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				lineHeight: '12px',
			}}>
				{label}
			</div>
			<style>{`
				.input-field-${top}::-webkit-credentials-auto-fill-button {
					visibility: hidden;
				}
				.input-field-${top}:-webkit-autofill,
				.input-field-${top}:-webkit-autofill:hover,
				.input-field-${top}:-webkit-autofill:focus,
				.input-field-${top}:-webkit-autofill:active {
					-webkit-box-shadow: 0 0 0 100px ${colors.blue_shadow} inset !important;
					-webkit-text-fill-color: ${colors.white} !important;
					transition: background-color 5000s ease-in-out 0s;
				}
				.input-field-${top}:invalid {
					box-shadow: none !important;
					border: 1px solid ${colors.black} !important;
				}
				.input-field-${top}:-webkit-autofill:invalid {
					box-shadow: 0 0 0 100px ${colors.blue_shadow} inset !important;
				}
			`}</style>
			{/* Иконка монетки для reward */}
			{showCoinIcon && value && (
				<div style={{ position: 'absolute', top, left: '50%', transform: 'translateX(-50%)', width: 326, height: 44, pointerEvents: 'none', zIndex: 100 }}>
					<img 
						src={coinIcon}
						alt="Coin"
						style={{
							position: 'absolute',
							top: 12,
							left: 12,
							transform: 'scaleX(-1)',
							width: 20,
							height: 20,
						}}
					/>
				</div>
			)}
			
			<input
				type="text"
				value={value}
				onChange={(e) => handleChange(e.target.value)}
				autoComplete="off"
				spellCheck={false}
				autoCorrect="off"
				autoCapitalize="off"
				className={`input-field-${top}`}
				style={{
					position: 'absolute',
					top,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 326,
					height: 44,
					background: `linear-gradient(180deg, ${colors.blue_shadow} 0%, ${colors.blue_grad_medium} 100%)`,
					border: `1px solid ${colors.black}`,
					borderRadius: 12,
					boxShadow: 'inset 0 2px 0 rgba(0, 0, 0, 0.25)',
					padding: (showCoinIcon && value) ? '0 12px 0 36px' : '0 12px',
					fontFamily: fillStyles.fontFamily,
					fontWeight: fillStyles.fontWeight,
					fontSize: isRussian ? 14 : 16,
					lineHeight: '24px',
					color: colors.white,
					outline: 'none',
					boxSizing: 'border-box',
					WebkitTextStroke: `3px ${colors.black}`,
					textStroke: `3px ${colors.black}`,
					paintOrder: 'stroke fill',
					textShadow: 'none',
					WebkitBoxShadow: 'inset 0 2px 0 rgba(0, 0, 0, 0.25)',
					WebkitAppearance: 'none',
				} as React.CSSProperties}
			/>
			
			{/* Placeholder с белой заливкой и черным контуром */}
			{!value && (
				<>
					{/* Текст placeholder */}
					<div style={{
						position: 'absolute',
						top: top + 10,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 326,
						paddingLeft: 14,
						fontFamily: fillStyles.fontFamily,
						fontWeight: fillStyles.fontWeight,
						fontSize: isRussian ? 14 : 16,
						lineHeight: '24px',
						color: colors.white,
						WebkitTextStroke: `3px ${colors.black}`,
						textStroke: `3px ${colors.black}`,
						paintOrder: 'stroke fill',
						pointerEvents: 'none',
						zIndex: 1,
					} as React.CSSProperties}>
						{placeholder}
					</div>
					{/* Прямоугольник фона поверх текста */}
					<div style={{
						position: 'absolute',
						top: top + 10,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 326,
						paddingLeft: 14,
						background: `linear-gradient(180deg, ${colors.blue_shadow} 0%, ${colors.blue_grad_medium} 100%)`,
						opacity: 0.5,
						borderRadius: 4,
						height: 24,
						display: 'inline-block',
						pointerEvents: 'none',
						zIndex: 2,
					}}>
						{/* Невидимый текст для определения размера */}
						<span style={{
							fontFamily: fillStyles.fontFamily,
							fontWeight: fillStyles.fontWeight,
							fontSize: isRussian ? 14 : 16,
							lineHeight: '24px',
							visibility: 'hidden',
						}}>
							{placeholder}
						</span>
					</div>
				</>
			)}
		</div>
	);
}

export default function CreateFaction({ onClose, onCreate, username }: CreateFactionProps): ReactElement {
	void username;
		const { t } = useTranslation();
	const fillStyles = MediumValueTextFill();
	const [factionName, setFactionName] = useState('');

	return (
		<ModalContainer
			width={358}
			height={278}
			title={t('footer_menu/faction/create_faction_modal/title')}
			onClose={onClose}
			showCloseButton={false}
			animateAppear={true}
		>
			{/* Кнопка закрытия с крестиком */}
			<Button
				text="X"
				top={16}
				right={16}
				width={34}
				height={34}
				onClick={onClose}
				zIndex={10}
				palette="red"
			/>
			
			{/* Главный текст */}
			<div style={{
				position: 'absolute',
				top: 58,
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
				{t('footer_menu/faction/create_faction_modal/description')}
			</div>
			
			{/* Панель ввода */}
			<InputPanel
				top={278 - 84 - 44 - 16}
				placeholder={t('footer_menu/faction/create_faction_modal/placeholder')}
				value={factionName}
				onChange={setFactionName}
				label={t('footer_menu/faction/create_faction_modal/label')}
			/>
			
			{/* Кнопка "create" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 16,
				right: 16,
				display: 'flex',
				justifyContent: 'center',
			}}>
				<Button
					text={t('footer_menu/faction/create_faction_modal/button')}
					width={326}
					height={44}
					palette="green"
					onClick={() => {
						if (factionName.trim()) {
							onCreate(factionName.trim());
						}
					}}
					zIndex={1}
				/>
			</div>
		</ModalContainer>
	);
}

