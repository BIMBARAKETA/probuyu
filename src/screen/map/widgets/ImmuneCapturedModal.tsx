import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextFill, MediumValueTextStroke } from '../../../core/text_styles';
import attackIcon from '../../../assets/common/attack.png';
import Button from '../../../shared/widgets/active_elements/Button';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { modalPopStyle } from '../../../shared/widgets/containers/ModalTransitionWrapper';
import { useTranslation } from '../../../localization';
import { getStableLayoutHeightPx } from '../../../utils/stableLayoutViewport';
import type { ApiMine } from '../../../api/map';

interface ImmuneCapturedModalProps {
	onClose: () => void;
	tileData?: { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; level: number; texture: number };
	mineData?: ApiMine;
	battleSummary?: { damage_total: number; defense_contributed: number; max_hp: number; bonus_damage?: number; bonus_heal?: number };
	immunity_expires_at?: number | null; // unix timestamp (seconds)
	isCapital?: boolean;
}

export default function ImmuneCapturedModal({
	onClose,
	tileData,
	mineData,
	battleSummary,
	immunity_expires_at,
	isCapital,
}: ImmuneCapturedModalProps): ReactElement {
	const { t } = useTranslation();

	const PROGRESS_BAR_WIDTH = 187;
	const CIRCLE_RADIUS = 9;
	const TOPBAR_HEIGHT = 122;
	const FOOTER_HEIGHT = 72; // 12 + 44 + 16 (padding + button + padding)
	const MIN_MARGIN = 48; // Минимальный отступ от TopBar и Footer (увеличен для надежности)
	const HEADER_HEIGHT = 100;
	const FOOTER_BUTTON_HEIGHT = 0; // Кнопка удалена
	const DEFAULT_MODAL_HEIGHT = 622 - 60 + 16; // Убрали кнопку (-60) + добавили место для пустого блока (+16)

	// Реальные значения результата боя (приходят с бэка во время иммунитета)
	const attackValue = Number(battleSummary?.damage_total ?? 0);
	const defenseValue = Number(battleSummary?.defense_contributed ?? 0);
	const maxHp = Number(battleSummary?.max_hp ?? 0);
	const bonusDamage = Number(battleSummary?.bonus_damage ?? 0);
	const bonusHeal = Number(battleSummary?.bonus_heal ?? 0);
	const attackWithBonus = attackValue + bonusDamage;
	const defensePlusHpValue = defenseValue + maxHp + bonusHeal;
	const totalValue = attackWithBonus + defensePlusHpValue;

	// Таймер иммунитета (реальный, берём из immunity_expires_at)
	const [immunityTimer, setImmunityTimer] = React.useState<{ minutes: string; seconds: string }>({
		minutes: '00',
		seconds: '00',
	});
	React.useEffect(() => {
		if (!immunity_expires_at) return;
		const tick = () => {
			const now = Math.floor(Date.now() / 1000);
			const remaining = Math.max(0, immunity_expires_at - now);
			const minutes = Math.floor(remaining / 60);
			const seconds = remaining % 60;
			setImmunityTimer({
				minutes: String(minutes).padStart(2, '0'),
				seconds: String(seconds).padStart(2, '0'),
			});
		};
		tick();
		const id = window.setInterval(tick, 1000);
		return () => window.clearInterval(id);
	}, [immunity_expires_at]);

	// Для защиты: зелёная (защита+HP) должна быть СЛЕВА, красная (атака) справа
	const defensePercent = totalValue > 0 ? defensePlusHpValue / totalValue : 0.5;

	// Вычисляем позицию кружка в пикселях (центр), ОТ ЛЕВОГО края прогрессбара
	const circlePos = React.useMemo(() => {
		const minPos = CIRCLE_RADIUS;
		const maxPos = PROGRESS_BAR_WIDTH - CIRCLE_RADIUS;
		return minPos + defensePercent * (maxPos - minPos);
	}, [defensePercent]);

	// Добавляем стили для скрытия скроллбара
	React.useEffect(() => {
		const style = document.createElement('style');
		style.textContent = `
			.immune-captured-modal-scroll::-webkit-scrollbar {
				display: none;
			}
		`;
		document.head.appendChild(style);
		return () => {
			document.head.removeChild(style);
		};
	}, []);

	// Адаптивное масштабирование модалки с учетом размера экрана
	const [maxModalHeight, setMaxModalHeight] = React.useState<number | undefined>(undefined);
	const [safeAreaBottom, setSafeAreaBottom] = React.useState(0);

	React.useEffect(() => {
		const updateHeight = () => {
			// Учитываем safe-area-bottom
			const safeAreaBottomValue = typeof window !== 'undefined' 
				? parseInt(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-bottom') || '0') 
				: 0;
			
			setSafeAreaBottom(safeAreaBottomValue);
			
			// Рассчитываем максимально доступную высоту модалки
			const MIN_MARGIN_TOP = 24;
			const MIN_MARGIN_BOTTOM = 48;
			const availableHeight = getStableLayoutHeightPx() - (TOPBAR_HEIGHT + MIN_MARGIN_TOP + FOOTER_HEIGHT + safeAreaBottomValue + MIN_MARGIN_BOTTOM);
			
			// Устанавливаем max-height только если нужно ограничить
			if (availableHeight < DEFAULT_MODAL_HEIGHT) {
				setMaxModalHeight(availableHeight);
			} else {
				setMaxModalHeight(undefined); // Используем дефолтную высоту
			}
		};

		updateHeight();
		window.addEventListener('resize', updateHeight);

		return () => window.removeEventListener('resize', updateHeight);
	}, []);

	return (
		<div
			style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				backgroundColor: 'rgba(0, 0, 0, 0.5)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				zIndex: 1000,
			}}
			onClick={onClose}
		>
			<div
				style={{
					width: 358,
					height: maxModalHeight !== undefined ? maxModalHeight : DEFAULT_MODAL_HEIGHT,
					maxHeight: maxModalHeight,
					background: colors.blue_dark_container,
					borderRadius: 20,
					border: `2px solid ${colors.black}`,
					margin: `${TOPBAR_HEIGHT + 24}px 0 ${FOOTER_HEIGHT + safeAreaBottom + 48}px 0`,
				position: 'relative',
				boxSizing: 'border-box',
				overflow: 'hidden',
				display: 'flex',
				flexDirection: 'column',
				...modalPopStyle(400),
				}}
				onClick={(e) => e.stopPropagation()}
			>
				{/* Фиксированная шапка */}
				<div style={{ position: 'relative', height: HEADER_HEIGHT, flexShrink: 0 }}>
					{/* Иконка меча */}
					<img
						src={attackIcon}
						alt="Captured"
						style={{
							position: 'absolute',
							top: 16,
							left: 16,
							width: 64,
							height: 64,
						}}
					/>

					{/* Текст CAPTURED */}
					<div style={{ position: 'absolute', top: 22, left: 88 }}>
						{/* Черная обводка */}
						<div
							style={{
								...MediumValueTextStroke({ fontSize: 24 }),
								position: 'absolute',
								left: 0,
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{t('map/immunity/captured')}
						</div>
						{/* Белая заливка */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 24 }),
								position: 'absolute',
								left: 0,
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{t('map/immunity/captured')}
						</div>
						{/* Невидимый для размера */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 24 }),
								visibility: 'hidden',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{t('map/immunity/captured')}
						</div>
					</div>

					{/* Текст The cell will be immune */}
					<div style={{ position: 'absolute', top: 48, left: 88 }}>
						{/* Синяя обводка */}
						<div
							style={{
								...MediumValueTextStroke({ fontSize: 16 }),
								position: 'absolute',
								left: 0,
								whiteSpace: 'nowrap',
								color: 'transparent',
								WebkitTextStroke: `1.5px ${colors.blue_font}`,
								textStroke: `1.5px ${colors.blue_font}`,
							} as React.CSSProperties}
						>
							{t('map/immunity/will_be_immune')}
						</div>
						{/* Синяя заливка */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 16 }),
								position: 'absolute',
								left: 0,
								whiteSpace: 'nowrap',
								color: colors.blue_font_outline,
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
							} as React.CSSProperties}
						>
							{t('map/immunity/will_be_immune')}
						</div>
						{/* Невидимый для размера */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 16 }),
								visibility: 'hidden',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{t('map/immunity/will_be_immune')}
						</div>
					</div>

					{/* Текст for: и таймер - вторая строка */}
					<div style={{ position: 'absolute', top: 67, left: 88, display: 'inline-block', lineHeight: 1 }}>
						{/* Синяя обводка */}
						<div
							style={{
								...MediumValueTextStroke({ fontSize: 16 }),
								position: 'absolute',
								left: 0,
								top: 0,
								whiteSpace: 'nowrap',
								color: 'transparent',
								WebkitTextStroke: `1.5px ${colors.blue_font}`,
								textStroke: `1.5px ${colors.blue_font}`,
							} as React.CSSProperties}
						>
							{t('map/immunity/for')} {immunityTimer.minutes}:{immunityTimer.seconds}
						</div>
						{/* Синяя заливка */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 16 }),
								position: 'absolute',
								left: 0,
								top: 0,
								whiteSpace: 'nowrap',
								color: colors.blue_font_outline,
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
							} as React.CSSProperties}
						>
							{t('map/immunity/for')} {immunityTimer.minutes}:{immunityTimer.seconds}
						</div>
						{/* Невидимый для размера */}
						<div
							style={{
								...MediumValueTextFill({ fontSize: 16 }),
								visibility: 'hidden',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}
						>
							{t('map/immunity/for')} {immunityTimer.minutes}:{immunityTimer.seconds}
						</div>
					</div>

					{/* Кнопка закрытия */}
					<Button
						text="X"
						top={14}
						right={14}
						width={36}
						height={36}
						onClick={onClose}
						zIndex={10}
						palette="red"
					/>
				</div>

				{/* Скролл-панель с контентом */}
				<div
					style={{
						flex: 1,
						overflowY: 'auto',
						overflowX: 'hidden',
						position: 'relative',
						minHeight: 0,
						scrollbarWidth: 'none',
						msOverflowStyle: 'none',
					} as React.CSSProperties}
					className="immune-captured-modal-scroll"
				>
					<div style={{ position: 'relative', minHeight: 452 }}>
						{/* DetailedInfoWidget */}
						<DetailedInfoWidget
							top={0}
							bottomText="Default Cell"
							tileData={tileData ?? { zone: 'WEST', level: 1, texture: 0 }}
							mineData={mineData}
							isCapital={isCapital}
							infoBlocks={{
								count: 2,
								height: 80,
								blocks: [
									{
										text1: t('map/defeat/total_defense_hp'),
										value1: `${defenseValue}`,
										value2: `${defensePlusHpValue}`,
										value2Color: colors.green,
										text3: bonusHeal > 0 ? `+${bonusHeal} ${t('map/immunity/newcomer_buff')}` : undefined,
									},
									{
										text1: t('map/defeat/total_attack'),
										value1: `${attackValue}`,
										value2: `${attackWithBonus}`,
										value2Color: colors.green,
										text3: bonusDamage > 0 ? `+${bonusDamage} ${t('map/immunity/newcomer_buff')}` : undefined,
									},
								],
							}}
						/>

						{/* Контейнер 326x157 */}
						<div
							style={{
								position: 'absolute',
								top: 298,
								left: '50%',
								transform: 'translateX(-50%)',
								width: 326,
								height: 157,
								background: colors.blue_container,
								borderRadius: 12,
								border: `1px solid ${colors.black}`,
							}}
						>
							{/* Вторая тень - белая с прозрачностью, z-index меньше */}
							<div
								style={{
									position: 'absolute',
									bottom: 0,
									left: 0,
									right: 0,
									height: 70,
									boxShadow: `inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
									borderRadius: 12,
									pointerEvents: 'none',
									zIndex: 44,
								}}
							/>
							{/* Первая тень - синяя, z-index больше */}
							<div
								style={{
									position: 'absolute',
									bottom: 0,
									left: 0,
									right: 0,
									height: 70,
									boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
									borderRadius: 12,
									pointerEvents: 'none',
									zIndex: 45,
								}}
							/>

							{/* Горизонтальная линия */}
							<div
								style={{
									position: 'absolute',
									top: 86,
									left: 0,
									width: '100%',
									height: 1,
									background: colors.blue_bright_container,
									zIndex: 46,
								}}
							/>

							{/* Текст "Dfn+hp" */}
							<div style={{ position: 'absolute', top: 45, left: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 16 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/dfn_hp')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 16 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/dfn_hp')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 16 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/dfn_hp')}
								</div>
							</div>

							{/* Текст "Atk" */}
							<div style={{ position: 'absolute', top: 45, right: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 16 }),
										position: 'absolute',
										right: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/atk')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 16 }),
										position: 'absolute',
										right: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/atk')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 16 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/atk')}
								</div>
							</div>

							{/* Прогрессбар + кружок */}
							<div style={{ position: 'absolute', top: 49, right: 54, width: PROGRESS_BAR_WIDTH, height: 18, zIndex: 47 }}>
								<div
									style={{
										position: 'absolute',
										top: 1,
										left: 0,
										width: PROGRESS_BAR_WIDTH,
										height: 16,
										border: `1px solid ${colors.black}`,
										borderRadius: 10,
										overflow: 'hidden',
										zIndex: 47,
									}}
								>
									{/* Зеленое заполнение (защита+HP) - слева */}
									<div
										style={{
											position: 'absolute',
											top: 0,
											left: 0,
											width: `${defensePercent * 100}%`,
											height: '100%',
											background: colors.green_bright_shadow,
											borderRadius: 10,
											overflow: 'hidden',
										}}
									>
										<div
											style={{
												position: 'absolute',
												top: '50%',
												left: 2,
												width: 'calc(100% - 4px)',
												height: '50%',
												background: colors.green,
												borderRadius: '4px 4px 0 0',
											}}
										/>
									</div>

									{/* Красное заполнение (атака) - справа */}
									<div
										style={{
											position: 'absolute',
											top: 0,
											right: 0,
											width: `${(1 - defensePercent) * 100}%`,
											height: '100%',
											background: colors.red,
											borderRadius: 10,
										}}
									>
										<div
											style={{
												position: 'absolute',
												top: 0,
												left: 2,
												width: 'calc(100% - 4px)',
												height: '50%',
												background: colors.red_glare,
												borderRadius: '4px 4px 0 0',
											}}
										/>
									</div>
								</div>

								{/* Кружок на границе */}
								<div
									style={{
										position: 'absolute',
										top: 0,
										left: circlePos - CIRCLE_RADIUS,
										width: 18,
										height: 18,
										borderRadius: '50%',
										background: colors.white,
										border: `1px solid ${colors.black}`,
										zIndex: 48,
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										pointerEvents: 'none',
									}}
								>
									{/* Внутренний красный кружок (захвачено) */}
									<div
										style={{
											width: 8,
											height: 8,
											borderRadius: '50%',
											background: colors.red,
										}}
									/>
								</div>
							</div>

							{/* Текст "battle results" */}
							<div style={{ position: 'absolute', top: 8, left: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 18 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/battle_results')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 18 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/battle_results')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 18 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/battle_results')}
								</div>
							</div>

							{/* Текст "Total defense + HP:" */}
							<div style={{ position: 'absolute', bottom: 34, left: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 14 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/total_defense_hp')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/total_defense_hp')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/total_defense_hp')}
								</div>
							</div>

							{/* Текст "Total attack:" */}
							<div style={{ position: 'absolute', bottom: 10, left: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 14 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/total_attack')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										position: 'absolute',
										left: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/total_attack')}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{t('map/defeat/total_attack')}
								</div>
							</div>

							{/* Значения справа */}
							<div style={{ position: 'absolute', bottom: 34, right: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 14 }),
										position: 'absolute',
										right: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{defensePlusHpValue}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										position: 'absolute',
										right: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{defensePlusHpValue}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{defensePlusHpValue}	
								</div>
							</div>

							<div style={{ position: 'absolute', bottom: 10, right: 12, zIndex: 47, display: 'inline-block', lineHeight: 1 }}>
								<div
									style={{
										...MediumValueTextStroke({ fontSize: 14 }),
										position: 'absolute',
										right: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{attackWithBonus}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										position: 'absolute',
										right: 0,
										top: 0,
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{attackWithBonus}
								</div>
								<div
									style={{
										...MediumValueTextFill({ fontSize: 14 }),
										visibility: 'hidden',
										whiteSpace: 'nowrap',
									} as React.CSSProperties}
								>
									{attackWithBonus}
								</div>
							</div>
						</div>
					</div>
					{/* Пустой блок для дополнительной прокрутки */}
					<div style={{ height: 16 }} />
				</div>
			</div>
		</div>
	);
}


