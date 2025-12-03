import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button, Selector, ButtonMaskOverlay } from '../../../shared/widgets';
import { colors } from '../../../core/app_colors';
import { MediumValueTextFill } from '../../../core/text_styles';
import coinIcon from '../../../assets/common/coin.png';
import { useTranslation } from '../../../localization';

interface UpdateTaskProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task') => void;
	initialTitle?: string;
	initialCondition?: string;
	initialReward?: string;
}

// Функция для создания панели ввода со стилями как у Selector
function InputPanel({ top, placeholder, value, onChange, label, showCoinIcon }: { top: number; placeholder: string; value: string; onChange: (value: string) => void; label: string; showCoinIcon?: boolean }): ReactElement {
	const fillStyles = MediumValueTextFill();
	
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
					fontSize: 16,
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
						fontSize: 16,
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
							fontSize: 16,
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

export default function UpdateTask({ onClose, navigate, initialTitle = '', initialCondition = '', initialReward = '' }: UpdateTaskProps): ReactElement {
	const { t } = useTranslation();
	const [title, setTitle] = useState(initialTitle ? ' ' + initialTitle : '');
	const [condition, setCondition] = useState(initialCondition ? ' ' + initialCondition : '');
	const [reward, setReward] = useState(initialReward ? ' ' + initialReward : '');
	
	// Проверка заполненности всех полей (убираем пробел в начале при проверке)
	const allFieldsFilled = title.trim() !== '' && condition.trim() !== '' && reward.trim() !== '';
	
	const handleBackToFaction = () => {
		navigate('faction');
	};

	return (
		<ModalContainer
			width={358}
			height={480}
			title={t('map/faction/update_task/title')}
			onClose={onClose}
			showCloseButton={true}
			animateAppear={true}
		>
			{/* Панели ввода */}
			<InputPanel top={80} placeholder={t('map/faction/update_task/placeholder_title')} value={title} onChange={setTitle} label={t('map/faction/update_task/label_title')} />
			<InputPanel top={164} placeholder={t('map/faction/update_task/placeholder_condition')} value={condition} onChange={setCondition} label={t('map/faction/update_task/label_condition')} />
			<InputPanel top={248} placeholder={t('map/faction/update_task/placeholder_reward')} value={reward} onChange={setReward} label={t('map/faction/update_task/label_reward')} showCoinIcon={true} />
			
			{/* Контейнер для селектора */}
			<div style={{ position: 'absolute', top: 352, left: 15 }}>
				{/* Label для селектора */}
				<div style={{
					position: 'absolute',
					top: -20,
					left: 0,
					fontSize: 12,
					color: '#9fccfe',
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					lineHeight: '12px',
				}}>
					{t('map/faction/update_task/label_expiration')}
				</div>
				
				{/* Селектор */}
				<Selector
					top={0}
					left={0}
					width={326}
					height={44}
					text="1H"
					options={['1H', '6H', '12H', '24H']}
				/>
			</div>
			
			{/* Кнопка "update" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 15,
				borderRadius: 10,
				overflow: 'hidden'
			}}>
				<Button
					text={t('map/faction/update_task/button_update')}
					width={326}
					height={44}
					palette="green"
					onClick={handleBackToFaction}
					zIndex={1}
				/>
				{/* Затемняющая маска, пропадает когда все поля заполнены */}
				<ButtonMaskOverlay
					top={0}
					left={0}
					width={326}
					height={44}
					isVisible={!allFieldsFilled}
					zIndex={8}
				/>
			</div>
		</ModalContainer>
	);
}

