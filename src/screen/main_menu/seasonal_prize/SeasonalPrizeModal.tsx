import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MediumValueTextStroke, MediumValueTextFill, DonationThinText, BoldTitle, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';
import clockIcon from '../../../assets/main_menu/clock.svg?url';
import top1don from '../../../assets/profile_photos/top1don.jpg';
import top2don from '../../../assets/profile_photos/top2don.jpg';
import top3don from '../../../assets/profile_photos/top3don.jpg';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png?url';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg?url';

interface SeasonalPrizeModalProps {
    onClose: () => void;
}

interface TimeBoxProps {
	value: string;
	label: string;
	left: number;
}

function TimeBox({ value, label, left }: TimeBoxProps): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			bottom: 12,
			left,
			width: 73,
			height: 56,
			background: colors.blue_shadow,
			border: `1px solid ${colors.black}`,
			borderRadius: 12,
		}}>
			{/* Цифра - контур */}
			<div style={{
				...MediumValueTextStroke(),
				position: 'absolute',
				top: 6,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 18,
			} as React.CSSProperties}>
				{value}
			</div>
			{/* Цифра - заливка */}
			<div style={{
				...MediumValueTextFill(),
				position: 'absolute',
				top: 6,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 18,
			} as React.CSSProperties}>
				{value}
			</div>
			{/* Текст - контур */}
			<div style={{
				...MediumValueTextStroke(),
				position: 'absolute',
				bottom: 2,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 10,
			} as React.CSSProperties}>
				{label}
			</div>
			{/* Текст - заливка */}
			<div style={{
				...MediumValueTextFill(),
				position: 'absolute',
				bottom: 2,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 10,
			} as React.CSSProperties}>
				{label}
			</div>
		</div>
	);
}

export default function SeasonalPrizeModal({ onClose }: SeasonalPrizeModalProps): ReactElement {
	// Данные карточек рефералов (пока тестовые)
	const referralCards = [
		{ rank: 1, name: "user", owner: "referral", amount: 100, photo: top1don, badgeType: "gold" as const },
		{ rank: 2, name: "user", owner: "referral", amount: 75, photo: top2don, badgeType: "silver" as const },
		{ rank: 3, name: "user", owner: "referral", amount: 50, photo: top3don, badgeType: "bronze" as const },
	];

	return (
		<>
			<style>{`
				.seasonal-prize-scroll-panel::-webkit-scrollbar {
					display: none;
				}
				.referal-referrals-scroll-panel::-webkit-scrollbar {
					display: none;
				}
			`}</style>
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				width: '100%',
				height: '100%',
				zIndex: 39,
			}} onClick={onClose}>
				<div style={{
					position: 'fixed',
					bottom: 0,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 390,
					maxWidth: '100vw',
					height: 'calc(100vh - 0px)',
					background: colors.blue_dark_container,
					display: 'flex',
					flexDirection: 'column',
					zIndex: 40,
					overflow: 'hidden',
				}} onClick={(e) => e.stopPropagation()}>
					{/* Header */}
					<SubmenuHeader 
						title="Seasonal Prize" 
					/>
					
					{/* Скроллпанель */}
					<div 
						className="seasonal-prize-scroll-panel"
						style={{
							position: 'absolute',
							top: 88,
							left: 0,
							right: 0,
							bottom: 27,
							overflowY: 'auto',
							overflowX: 'hidden',
							scrollbarWidth: 'none', // Firefox
							msOverflowStyle: 'none', // IE and Edge
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							paddingBottom: 24,
						} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
					>
						<div style={{
							width: 359,
							background: 'transparent',
							position: 'relative',
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
						}}>
							{/* Прямоугольник сверху (как у ReferalModal) */}
							<div style={{
								position: 'relative',
								width: 359,
								height: 228,
								background: `linear-gradient(to bottom, ${colors.blue_grad_bright}, ${colors.blue_container})`,
								border: `1px solid ${colors.black}`,
								borderRadius: 16,
								boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
								padding: '20px',
								marginTop: 0,
								marginBottom: 24,
							}}>
								{/* Текст "Total Prize Pool" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 16,
									left: '50%',
									transform: 'translateX(-50%)',
									fontSize: 16,
								} as React.CSSProperties}>
									Total Prize Pool
								</div>
								{/* Текст "Total Prize Pool" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 16,
									left: '50%',
									transform: 'translateX(-50%)',
									fontSize: 16,
								} as React.CSSProperties}>
									Total Prize Pool
								</div>

								{/* Текст "$1,999,000" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 44,
									left: '50%',
									transform: 'translateX(-50%)',
									fontSize: 30,
								} as React.CSSProperties}>
									$1,999,000
								</div>
								{/* Текст "$1,999,000" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 44,
									left: '50%',
									transform: 'translateX(-50%)',
									fontSize: 30,
								} as React.CSSProperties}>
									$1,999,000
								</div>

								{/* Прямоугольник внизу */}
								<div style={{
									position: 'absolute',
									bottom: 16,
									left: 12,
									width: 335,
									height: 116,
									background: `linear-gradient(to bottom, ${colors.blue_grad_medium} 0%, ${colors.blue_grad_medium} 45%, ${colors.blue_container} 100%)`,
									border: `1px solid ${colors.black}`,
									borderRadius: 16,
								}}>
									{/* Иконка часов */}
									<img
										src={clockIcon}
										alt="Clock"
										style={{
											position: 'absolute',
											top: 12,
											left: 16,
											width: 20,
											height: 20,
										}}
									/>

									{/* Текст "Seasson Ends in" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 12,
										left: 44,
										fontSize: 16,
									} as React.CSSProperties}>
										Seasson Ends in
									</div>
									{/* Текст "Seasson Ends in" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 12,
										left: 44,
										fontSize: 16,
									} as React.CSSProperties}>
										Seasson Ends in
									</div>

									{/* 4 прямоугольника с цветами из TimeBlock */}
									<TimeBox value="07" label="days" left={16} />
									<TimeBox value="14" label="hours" left={93} />
									<TimeBox value="38" label="minuts" left={170} />
									<TimeBox value="58" label="seconds" left={247} />
								</div>
							</div>

							{/* Контейнер "Your referrals" */}
							<div style={{
								position: 'absolute',
								top: 252,
								width: 358,
								height: 282,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "Top 3 Faction Rewards" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 8,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Top 3 Faction Rewards
								</div>
								{/* Текст "Top 3 Faction Rewards" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 8,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Top 3 Faction Rewards
								</div>

								{/* Текст "Elite tier distribution" - контур */}
								<div style={{
									...SmallTextStroke(),
									position: 'absolute',
									top: 28,
									left: 16,
									fontSize: 12,
								} as React.CSSProperties}>
									Elite tier distribution
								</div>
								{/* Текст "Elite tier distribution" - заливка */}
								<div style={{
									...SmallTextFill(),
									position: 'absolute',
									top: 28,
									left: 16,
									fontSize: 12,
								} as React.CSSProperties}>
									Elite tier distribution
								</div>

								{/* Прямоугольник с градиентом */}
								<div 
									className="referal-referrals-scroll-panel"
									style={{
										position: 'absolute',
										bottom: 0,
										left: 0,
										width: 358,
										height: 218,
										background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
										padding: '8px',
									}}
								>
									{/* Карточки рефералов */}
									<div style={{
										display: 'flex',
										flexDirection: 'column',
										gap: 8,
										width: '100%',
										alignItems: 'center',
									}}>
										{referralCards.map((card) => (
											<div
												key={card.rank}
												style={{
													position: 'relative',
													width: 342,
													height: 62,
													background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
													borderRadius: 8,
													boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
													border: `1px solid ${colors.black}`,
													overflow: 'hidden',
												}}
											>
												{/* Радиальная тень сверху до 40% высоты */}
												<div style={{
													position: 'absolute',
													top: 0,
													left: 0,
													width: '100%',
													height: '40%',
													background: `radial-gradient(ellipse at center top, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 85%, transparent 86%)`,
													pointerEvents: 'none'
												}} />
												
												{/* Бейдж с рангом */}
												{(() => {
													const getBadgeColors = () => {
														switch (card.badgeType) {
															case 'gold':
																return {
																	gradient: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
																	solid: colors.gold
																};
															case 'silver':
																return {
																	gradient: `linear-gradient(180deg, ${colors.silver_bright_grad} 0%, ${colors.silver_dark_grad} 100%)`,
																	solid: colors.silver
																};
															case 'bronze':
																return {
																	gradient: `linear-gradient(180deg, ${colors.bronze_bright_grad} 0%, ${colors.bronze_dark_grad} 100%)`,
																	solid: colors.bronze
																};
															case 'common':
																return {
																	gradient: colors.green,
																	solid: colors.green
																};
														}
													};
													const badgeColors = getBadgeColors();
													return (
														<div style={{
															position: 'absolute',
															top: 10,
															left: 10,
															width: 36,
															height: 36,
															background: badgeColors.gradient,
															border: `2px solid ${colors.blue_elem_shadow_bright}`,
															borderRadius: 10,
															display: 'flex',
															alignItems: 'center',
															justifyContent: 'center'
														}}>
															<div style={{
																width: 32,
																height: 32,
																background: badgeColors.solid,
																borderRadius: 8,
																display: 'flex',
																alignItems: 'center',
																justifyContent: 'center'
															}}>
																<div style={{
																	...BoldTitle(),
																	fontSize: 20,
																	letterSpacing: '-1px',
																	textAlign: 'center'
																} as React.CSSProperties}>
																	{card.rank}
																</div>
															</div>
														</div>
													);
												})()}

												{/* Картинка gerb */}
												<img
													src={gerbIcon}
													alt="Gerb"
													style={{
														position: 'absolute',
														top: 8,
														left: 54,
														width: 32,
														height: 40,
													}}
												/>

												{/* Текст "name team" - контур */}
												<div style={{
													...MediumValueTextStroke(),
													position: 'absolute',
													top: 5,
													left: 98,
													fontSize: 16,
												} as React.CSSProperties}>
													name team
												</div>
												{/* Текст "name team" - заливка */}
												<div style={{
													...MediumValueTextFill(),
													position: 'absolute',
													top: 5,
													left: 98,
													fontSize: 16,
												} as React.CSSProperties}>
													name team
												</div>

												{/* Текст "461,848" - контур */}
												<div style={{
													...MediumValueTextStroke(),
													position: 'absolute',
													top: 5,
													left: 255,
													fontSize: 16,
												} as React.CSSProperties}>
													461,848
												</div>
												{/* Текст "461,848" - заливка */}
												<div style={{
													...MediumValueTextFill(),
													position: 'absolute',
													top: 5,
													left: 255,
													fontSize: 16,
												} as React.CSSProperties}>
													461,848
												</div>

												{/* Текст "Owner name" - контур */}
												<div style={{
													...SmallTextStroke(),
													position: 'absolute',
													top: 25,
													left: 98,
													fontSize: 14,
												} as React.CSSProperties}>
													Owner name
												</div>
												{/* Текст "Owner name" - заливка */}
												<div style={{
													...SmallTextFill(),
													position: 'absolute',
													top: 25,
													left: 98,
													fontSize: 14,
												} as React.CSSProperties}>
													Owner name
												</div>

												{/* Текст "25%" - контур */}
												<div style={{
													...SmallTextStroke(),
													position: 'absolute',
													top: 25,
													left: 255,
													fontSize: 14,
												} as React.CSSProperties}>
													25%
												</div>
												{/* Текст "25%" - заливка */}
												<div style={{
													...SmallTextFill(),
													position: 'absolute',
													top: 25,
													left: 255,
													fontSize: 14,
												} as React.CSSProperties}>
													25%
												</div>
											</div>
										))}
									</div>
								</div>
							</div>

							{/* Новый контейнер */}
							<div style={{
								position: 'absolute',
								top: 558,
								width: 359,
								height: 372,
								background: colors.blue_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "REMAINING FACTION POOL" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 8,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									REMAINING FACTION POOL
								</div>
								{/* Текст "REMAINING FACTION POOL" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 8,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									REMAINING FACTION POOL
								</div>

								{/* Текст "DISTRIBUTION FOR RANKS 4-12" - контур */}
								<div style={{
									...SmallTextStroke(),
									position: 'absolute',
									top: 28,
									left: 16,
									fontSize: 12,
								} as React.CSSProperties}>
									DISTRIBUTION FOR RANKS 4-12
								</div>
								{/* Текст "DISTRIBUTION FOR RANKS 4-12" - заливка */}
								<div style={{
									...SmallTextFill(),
									position: 'absolute',
									top: 28,
									left: 16,
									fontSize: 12,
								} as React.CSSProperties}>
									DISTRIBUTION FOR RANKS 4-12
								</div>

								{/* Прямоугольник */}
								<div style={{
									position: 'absolute',
									top: 72,
									left: 12,
									width: 335,
									height: 104,
									background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
									border: `1px solid ${colors.black}`,
									borderRadius: 12,
								}}>
									{/* Текст "Your faction: Name" - контур */}
									<div style={{
										...SmallTextStroke(),
										position: 'absolute',
										top: 8,
										left: 16,
										fontSize: 16,
									} as React.CSSProperties}>
										Your faction: Name
									</div>
									{/* Текст "Your faction: Name" - заливка */}
									<div style={{
										...SmallTextFill(),
										position: 'absolute',
										top: 8,
										left: 16,
										fontSize: 16,
									} as React.CSSProperties}>
										Your faction: Name
									</div>
									{/* Текст "Currently 8th Place" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 38,
										left: 16,
										fontSize: 24,
									} as React.CSSProperties}>
										Currently 8th Place
									</div>
									{/* Текст "Currently 8th Place" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 38,
										left: 16,
										fontSize: 24,
									} as React.CSSProperties}>
										Currently 8th Place
									</div>
									{/* Контейнер для текста и картинки */}
									<div style={{
										position: 'absolute',
										top: 68,
										left: 16,
									}}>
										{/* Контейнер для текста */}
										<div style={{
											position: 'relative',
											display: 'inline-block',
										}}>
											{/* Текст "Estimated reward: 36, 955" - контур */}
											<div style={{
												...MediumValueTextStroke(),
												position: 'relative',
												fontSize: 16,
											} as React.CSSProperties}>
												Estimated reward: 36, 955
											</div>
											{/* Текст "Estimated reward: 36, 955" - заливка */}
											<div style={{
												...MediumValueTextFill(),
												position: 'absolute',
												top: 0,
												left: 0,
												fontSize: 16,
											} as React.CSSProperties}>
												Estimated reward: 36, 955
											</div>
											{/* Картинка монетки */}
											<img
												src={coinIcon}
												alt="coin"
												style={{
													position: 'absolute',
													top: 2,
													left: 'calc(100% + 4px)',
													width: 20,
													height: 20,
												}}
											/>
										</div>
									</div>
								</div>

								{/* Кнопки */}
								<div style={{
									position: 'absolute',
									left: 12,
									top: 196,
									width: 164,
									height: 48,
									background: colors.blue_container,
									borderRadius: 10,
									border: `1px solid ${colors.black}`,
									boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
									overflow: 'hidden',
								}}>
									{/* Эллипс */}
									<div style={{
										position: 'absolute',
										top: -21,
										left: '50%',
										transform: 'translateX(-50%)',
										width: 196,
										height: 42,
										background: 'rgba(255, 255, 255, 0.07)',
										borderRadius: '50%',
									}} />
									{/* Текст "4th" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										4th
									</div>
									{/* Текст "4th" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										4th
									</div>
									{/* Текст "12%" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										12%
									</div>
									{/* Текст "12%" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										12%
									</div>
								</div>
								<div style={{
									position: 'absolute',
									right: 12,
									top: 196,
									width: 164,
									height: 48,
									background: colors.blue_container,
									borderRadius: 10,
									border: `1px solid ${colors.black}`,
									boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
									overflow: 'hidden',
								}}>
									{/* Эллипс */}
									<div style={{
										position: 'absolute',
										top: -21,
										left: '50%',
										transform: 'translateX(-50%)',
										width: 196,
										height: 42,
										background: 'rgba(255, 255, 255, 0.07)',
										borderRadius: '50%',
									}} />
									{/* Текст "5th" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										5th
									</div>
									{/* Текст "5th" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										5th
									</div>
									{/* Текст "10%" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										10%
									</div>
									{/* Текст "10%" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										10%
									</div>
								</div>
								<div style={{
									position: 'absolute',
									left: 12,
									top: 252,
									width: 164,
									height: 48,
									background: colors.blue_container,
									borderRadius: 10,
									border: `1px solid ${colors.black}`,
									boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
									overflow: 'hidden',
								}}>
									{/* Эллипс */}
									<div style={{
										position: 'absolute',
										top: -21,
										left: '50%',
										transform: 'translateX(-50%)',
										width: 196,
										height: 42,
										background: 'rgba(255, 255, 255, 0.07)',
										borderRadius: '50%',
									}} />
									{/* Текст "6-10th" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										6-10th
									</div>
									{/* Текст "6-10th" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										6-10th
									</div>
									{/* Текст "6%" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										6%
									</div>
									{/* Текст "6%" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										6%
									</div>
								</div>
								<div style={{
									position: 'absolute',
									right: 12,
									top: 252,
									width: 164,
									height: 48,
									background: colors.blue_container,
									borderRadius: 10,
									border: `1px solid ${colors.black}`,
									boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
									overflow: 'hidden',
								}}>
									{/* Эллипс */}
									<div style={{
										position: 'absolute',
										top: -21,
										left: '50%',
										transform: 'translateX(-50%)',
										width: 196,
										height: 42,
										background: 'rgba(255, 255, 255, 0.07)',
										borderRadius: '50%',
									}} />
									{/* Текст "11-15th" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										11-15th
									</div>
									{/* Текст "11-15th" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										11-15th
									</div>
									{/* Текст "4%" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										4%
									</div>
									{/* Текст "4%" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										4%
									</div>
								</div>
								<div style={{
									position: 'absolute',
									left: 12,
									top: 308,
									width: 335,
									height: 48,
									background: colors.blue_container,
									borderRadius: 10,
									border: `1px solid ${colors.black}`,
									boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 rgba(255, 255, 255, 0.2)`,
									overflow: 'hidden',
								}}>
									{/* Эллипс */}
									<div style={{
										position: 'absolute',
										top: -21,
										left: '50%',
										transform: 'translateX(-50%)',
										width: 402,
										height: 42,
										background: 'rgba(255, 255, 255, 0.07)',
										borderRadius: '50%',
									}} />
									{/* Текст "16-20th" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										16-20th
									</div>
									{/* Текст "16-20th" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										left: 8,
										fontSize: 16,
									} as React.CSSProperties}>
										16-20th
									</div>
									{/* Текст "2%" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										2%
									</div>
									{/* Текст "2%" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 8,
										right: 12,
										fontSize: 16,
									} as React.CSSProperties}>
										2%
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

