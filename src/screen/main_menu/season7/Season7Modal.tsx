import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, BoldTitle } from '../../../core/text_styles';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png?url';
import stampIcon from '../../../assets/main_menu/stamp.svg?url';
import top1don from '../../../assets/profile_photos/top1don.jpg';
import top2don from '../../../assets/profile_photos/top2don.jpg';
import top3don from '../../../assets/profile_photos/top3don.jpg';
import attackIcon from '../../../assets/tile-info/attack.svg?url';
import pactIcon from '../../../assets/main_menu/pact.svg?url';
import whiteflagIcon from '../../../assets/main_menu/whiteflag.svg?url';
import InfoBlock from '../../../shared/widgets/info/InfoBlock';
import RankBadge, { type RankBadgeType } from '../../../shared/widgets/RankBadge';

interface Season7ModalProps {
    onClose: () => void;
}

export default function Season7Modal({ onClose }: Season7ModalProps): ReactElement {
	const [referralCards] = React.useState([
		{ rank: '1', badgeType: 'gold' as RankBadgeType, photo: top1don },
		{ rank: '2', badgeType: 'silver' as RankBadgeType, photo: top2don },
		{ rank: '3', badgeType: 'bronze' as RankBadgeType, photo: top3don },
		{ rank: '4', badgeType: 'blue' as RankBadgeType, photo: top1don },
	]);

	const winnerTextRef = React.useRef<HTMLDivElement>(null);
	const circleRef = React.useRef<HTMLDivElement>(null);
	const daysTextRef = React.useRef<HTMLDivElement>(null);
	const daysTextFillRef = React.useRef<HTMLDivElement>(null);
	const [daysTextLeft, setDaysTextLeft] = React.useState<number>(67);

	React.useEffect(() => {
		const updatePositions = () => {
			if (winnerTextRef.current && circleRef.current && daysTextRef.current) {
				const textWidth = winnerTextRef.current.offsetWidth;
				const textHeight = winnerTextRef.current.offsetHeight || 16; // fallback если высота не определена
				if (textWidth > 0) {
					// Кружок в 6px правее от конца текста "Seasson 7 Winner"
					// Текст начинается на left: 84, заканчивается на 84 + textWidth
					// Кружок должен начинаться на 84 + textWidth + 6, плюс еще 6px вправо, минус 2px влево
					const circleLeft = 84 + textWidth + 6 + 6 - 2;
					circleRef.current.style.left = `${circleLeft}px`;
					
					// Выравниваем центр кружка с центром текста по вертикали
					// Текст: top: 52, его центр примерно на top + textHeight/2
					// Плюс 6px вниз
					const textCenterY = 52 + textHeight / 2;
					const circleTop = textCenterY - 2.5 + 6; // 2.5 - половина высоты кружка (5px), плюс 6px вниз
					circleRef.current.style.top = `${circleTop}px`;
					
					// "47 days" в 6px правее от кружка (6px + 5px ширина кружка)
					const daysLeft = circleLeft + 6 + 5;
					daysTextRef.current.style.left = `${daysLeft}px`;
					setDaysTextLeft(daysLeft);
				}
			}
		};

		// Выполняем сразу
		updatePositions();

		// И после небольшой задержки, чтобы убедиться, что шрифты загрузились
		const timeout = setTimeout(updatePositions, 100);
		
		// Также слушаем изменения размера окна
		window.addEventListener('resize', updatePositions);

		return () => {
			clearTimeout(timeout);
			window.removeEventListener('resize', updatePositions);
		};
	}, []);

	return (
		<>
			<style>{`
				.season7-scroll-panel::-webkit-scrollbar {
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
						title="Season 7" 
					/>
					
					{/* Скроллпанель */}
					<div 
						className="season7-scroll-panel"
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
							minHeight: '100%',
						}}>
							{/* Контейнер */}
							<div style={{
								position: 'absolute',
								top: 0,
								left: -1,
								width: 359,
								height: 151,
								background: `linear-gradient(to bottom, ${colors.blue_cyan_grad_bright}, ${colors.blue_cyan_grad_dark})`,
								border: `1px solid ${colors.black}`,
								borderRadius: 16,
								overflow: 'hidden',
							}}>
								{/* Картинка stamp */}
								<img
									src={stampIcon}
									alt="Stamp"
									style={{
										position: 'absolute',
										top: 16,
										left: 12,
										width: 60,
										height: 60,
									}}
								/>

								{/* Текст "Name Faction" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 20,
									left: 84,
									fontSize: 24,
								} as React.CSSProperties}>
									Name Faction
								</div>
								{/* Текст "Name Faction" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 20,
									left: 84,
									fontSize: 24,
								} as React.CSSProperties}>
									Name Faction
								</div>

								{/* Текст "Seasson 7 Winner" - контур */}
								<div 
									ref={winnerTextRef}
									style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 52,
										left: 84,
										fontSize: 16,
									} as React.CSSProperties}>
									Seasson 7 Winner
								</div>
								{/* Текст "Seasson 7 Winner" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 52,
									left: 84,
									fontSize: 16,
								} as React.CSSProperties}>
									Seasson 7 Winner
								</div>

								{/* Белый кружок */}
								<div 
									ref={circleRef}
									style={{
										position: 'absolute',
										top: 63.5,
										left: 254,
										width: 5,
										height: 5,
										background: colors.white,
										borderRadius: '50%',
										boxShadow: `0 0 0 1.5px ${colors.black}`,
									}} />

								{/* Текст "47 days" - контур */}
								<div 
									ref={daysTextRef}
									style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 52,
										left: daysTextLeft,
										fontSize: 16,
									} as React.CSSProperties}>
									47 days
								</div>
								{/* Текст "47 days" - заливка */}
								<div 
									ref={daysTextFillRef}
									style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 52,
										left: daysTextLeft,
										fontSize: 16,
									} as React.CSSProperties}>
									47 days
								</div>

								{/* InfoBlock */}
								<InfoBlock
									bottom={0}
									left={-1}
									width={179}
									height={58}
									borderRadius={12}
									leftLabel="Cells Captured"
									leftValue="2,847"
									rightLabel="Active players"
									rightValue="50"
								/>
							</div>

							{/* Контейнер "Top 3 Faction Rewards" */}
							<div style={{
								position: 'absolute',
								top: 175,
								width: 358,
								height: 334,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "Top Factions" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Top Factions
								</div>
								{/* Текст "Top Factions" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Top Factions
								</div>
								{/* Прямоугольник с градиентом */}
								<div 
									className="referal-referrals-scroll-panel"
									style={{
										position: 'absolute',
										bottom: 0,
										left: 0,
										width: 358,
										height: 288,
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
												<RankBadge
													rank={card.rank}
													badgeType={card.badgeType}
												/>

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

												{/* Текст "2,847 cells" - контур */}
												<div style={{
													...SmallTextStroke(),
													position: 'absolute',
													top: 25,
													left: 98,
													fontSize: 14,
												} as React.CSSProperties}>
													2,847 cells
												</div>
												{/* Текст "2,847 cells" - заливка */}
												<div style={{
													...SmallTextFill(),
													position: 'absolute',
													top: 25,
													left: 98,
													fontSize: 14,
												} as React.CSSProperties}>
													2,847 cells
												</div>

												{/* Текст "923,696" - контур */}
												<div style={{
													...MediumValueTextStroke(),
													position: 'absolute',
													top: 14,
													right: 12,
													fontSize: 16,
												} as React.CSSProperties}>
													923,696
												</div>
												{/* Текст "923,696" - заливка */}
												<div style={{
													...MediumValueTextFill(),
													position: 'absolute',
													top: 14,
													right: 12,
													fontSize: 16,
												} as React.CSSProperties}>
													923,696
												</div>
											</div>
										))}
									</div>
								</div>
							</div>

							{/* Второй контейнер "Top 3 Faction Rewards" */}
							<div style={{
								position: 'absolute',
								top: 533,
								width: 358,
								height: 264,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "Top Players" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Top Players
								</div>
								{/* Текст "Top Players" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Top Players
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
												key={`second-${card.rank}`}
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
												<RankBadge
													rank={card.rank}
													badgeType={card.badgeType}
												/>

												{/* Квадрат с фото */}
												<div style={{
													position: 'absolute',
													top: 10,
													left: 54,
													width: 36,
													height: 36,
													border: `2px solid ${colors.blue_elem_shadow_bright}`,
													borderRadius: 10,
													backgroundImage: `url(${card.photo})`,
													backgroundSize: 'cover',
													backgroundPosition: 'center',
													backgroundRepeat: 'no-repeat'
												}} />

												{/* Текст "name" - контур */}
												<div style={{
													...MediumValueTextStroke(),
													position: 'absolute',
													top: 5,
													left: 98,
													fontSize: 16,
												} as React.CSSProperties}>
													name
												</div>
												{/* Текст "name" - заливка */}
												<div style={{
													...MediumValueTextFill(),
													position: 'absolute',
													top: 5,
													left: 98,
													fontSize: 16,
												} as React.CSSProperties}>
													name
												</div>

												{/* Текст "faction name" - контур */}
												<div style={{
													...SmallTextStroke(),
													position: 'absolute',
													top: 23,
													left: 98,
													fontSize: 14,
												} as React.CSSProperties}>
													faction name
												</div>
												{/* Текст "faction name" - заливка */}
												<div style={{
													...SmallTextFill(),
													position: 'absolute',
													top: 23,
													left: 98,
													fontSize: 14,
												} as React.CSSProperties}>
													faction name
												</div>

												{/* Текст "350 Cells" - контур */}
												<div style={{
													...MediumValueTextStroke(),
													position: 'absolute',
													top: 14,
													right: 12,
													fontSize: 16,
												} as React.CSSProperties}>
													350 Cells
												</div>
												{/* Текст "350 Cells" - заливка */}
												<div style={{
													...MediumValueTextFill(),
													position: 'absolute',
													top: 14,
													right: 12,
													fontSize: 16,
												} as React.CSSProperties}>
													350 Cells
												</div>
											</div>
										))}
									</div>
								</div>
							</div>

							{/* Третий контейнер "Top 3 Faction Rewards" */}
							<div style={{
								position: 'absolute',
								top: 821,
								width: 358,
								height: 264,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "History seasson" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									History seasson
								</div>
								{/* Текст "History seasson" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									History seasson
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
										{referralCards.map((card, index) => {
											// Определяем какую картинку показать в зависимости от индекса карточки
											const iconSrc = index === 0 ? attackIcon : index === 1 ? pactIcon : index === 2 ? whiteflagIcon : null;
											// Для флага (index === 2) top: 8
											const iconTop = index === 2 ? 8 : 24;
											
											// Определяем текст в зависимости от индекса карточки
											const cardText = index === 0 
												? "There is a war going on with the X coalition"
												: index === 1 
												? "Mutual Defense Pact with Z coalition"
												: "Truce with the Y Coalition";
											
											// Определяем текст времени в зависимости от индекса карточки
											const timeText = index === 0 
												? "49 minutes ago"
												: index === 1 
												? "56 minutes ago"
												: null;
											
											return (
											<div
												key={`third-${card.rank}`}
												style={{
													position: 'relative',
													width: 342,
													height: 84,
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
												
												{/* Картинка */}
												{iconSrc && (
													<img
														src={iconSrc}
														alt="Icon"
														style={{
															position: 'absolute',
															top: iconTop,
															left: 12,
															width: 28,
															height: 28,
														}}
													/>
												)}

												{/* Текст - контур */}
												<div style={{
													...MediumValueTextStroke(),
													position: 'absolute',
													top: 8,
													left: 48,
													fontSize: 16,
													lineHeight: '20px',
												} as React.CSSProperties}>
													{cardText}
												</div>
												{/* Текст - заливка */}
												<div style={{
													...MediumValueTextFill(),
													position: 'absolute',
													top: 8,
													left: 48,
													fontSize: 16,
													lineHeight: '20px',
												} as React.CSSProperties}>
													{cardText}
												</div>

												{/* Текст времени - контур */}
												{timeText && (
													<>
														<div style={{
															...SmallTextStroke(),
															position: 'absolute',
															top: 46,
															left: 48,
															fontSize: 14,
														} as React.CSSProperties}>
															{timeText}
														</div>
														{/* Текст времени - заливка */}
														<div style={{
															...SmallTextFill(),
															position: 'absolute',
															top: 46,
															left: 48,
															fontSize: 14,
														} as React.CSSProperties}>
															{timeText}
														</div>
													</>
												)}
											</div>
											);
										})}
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

