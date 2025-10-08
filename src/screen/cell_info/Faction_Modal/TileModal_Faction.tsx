import type { ReactElement } from 'react';
import React from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, ButtonText } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ScrollPanel, DonorCard, RedButton } from '../../../shared/widgets';
import coin from '../../../assets/top-bottom-bar-icons/coin.svg';
import top1don from '../../../assets/profile_photos/top1don.jpg';
import top2don from '../../../assets/profile_photos/top2don.jpg';
import top3don from '../../../assets/profile_photos/top3don.jpg';

interface TileModalFactionProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction') => void;
}

export default function TileModal_Faction({ onClose }: TileModalFactionProps): ReactElement {
	const [isGoldButton1Pressed, setIsGoldButton1Pressed] = React.useState(false);
	const [isGoldButton2Pressed, setIsGoldButton2Pressed] = React.useState(false);
	const [isGoldButton3Pressed, setIsGoldButton3Pressed] = React.useState(false);
	
	return (
		<ModalContainer onClose={onClose} width={358} height={600} animateAppear appearDurationMs={400} title="Faction">
			
			{/* Невидимый контейнер со скроллингом */}
			<div style={{
				position: 'absolute',
				top: 62,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 358,
				height: 535,
				overflowY: 'auto',
				overflowX: 'hidden',
				// Прячем scrollbar
				scrollbarWidth: 'none', // Firefox
				msOverflowStyle: 'none', // IE/Edge
			}}>
				{/* Скрыть scrollbar для webkit браузеров */}
				<style>{`
					div::-webkit-scrollbar {
						display: none;
					}
				`}</style>
				
				{/* Контент */}
				<TeamInfo 
					teamName="Team Name" 
					ownerName="Owner Name"
					top={16}
					width={326}
					height={304}
				>
					{/* InfoBlock на TeamInfo */}
					<InfoBlock
						top={94}
						left={-1}
						width={162.5}
						height={58}
						leftLabel="territory"
						leftValue="south"
						rightLabel="level"
						rightValue="1"
						borderRadius={0}
					/>
					
					{/* Дополнительный прямоугольник */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 326,
						height: 157,
						background: colors.blue_container,
						boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
						borderRadius: '0 0 12px 12px',
						zIndex: 46,
					}}>
						{/* Вертикальная линия */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: 7,
							background: colors.blue_outline,
						}} />
						
						{/* Горизонтальная линия */}
						<div style={{
							position: 'absolute',
							top: 7,
							left: 0,
							width: '100%',
							height: 1,
							background: colors.blue_outline,
						}} />
						
						{/* Внутренний прямоугольник */}
						<div style={{
							position: 'absolute',
							top: 12,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 302,
							height: 122,
							background: colors.blue_dark_container,
							boxShadow: 'inset 0 4px 0 rgba(0, 0, 0, 0.25)',
							borderRadius: 12,
						}}>
							{/* Текст "main cell: ???" - контур */}
							<div style={{
								position: 'absolute',
								top: 16,
								left: 12,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: 16,
								lineHeight: '12px',
								color: 'transparent',
								WebkitTextStroke: `2px ${colors.black}`,
								textStroke: `2px ${colors.black}`,
							} as React.CSSProperties}>
								main cell: ???
							</div>
							{/* Текст "main cell: ???" - заливка */}
							<div style={{
								position: 'absolute',
								top: 16,
								left: 12,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: 16,
								lineHeight: '12px',
								color: colors.white,
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textShadow: 'none',
								zIndex: 1,
							} as React.CSSProperties}>
								main cell: ???
							</div>

							{/* Текст "number of cells: 40" - контур */}
							<div style={{
								position: 'absolute',
								top: 42,
								left: 12,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: 16,
								lineHeight: '12px',
								color: 'transparent',
								WebkitTextStroke: `2px ${colors.black}`,
								textStroke: `2px ${colors.black}`,
							} as React.CSSProperties}>
								number of cells: 40
							</div>
							{/* Текст "number of cells: 40" - заливка */}
							<div style={{
								position: 'absolute',
								top: 42,
								left: 12,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: 16,
								lineHeight: '12px',
								color: colors.white,
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textShadow: 'none',
								zIndex: 1,
							} as React.CSSProperties}>
								number of cells: 40
							</div>

							{/* Текст "number of mines: 1/3" - контур */}
							<div style={{
								position: 'absolute',
								top: 68,
								left: 12,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: 16,
								lineHeight: '12px',
								color: 'transparent',
								WebkitTextStroke: `2px ${colors.black}`,
								textStroke: `2px ${colors.black}`,
							} as React.CSSProperties}>
								number of mines: 1/3
							</div>
							{/* Текст "number of mines: 1/3" - заливка */}
							<div style={{
								position: 'absolute',
								top: 68,
								left: 12,
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: 16,
								lineHeight: '12px',
								color: colors.white,
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textShadow: 'none',
								zIndex: 1,
							} as React.CSSProperties}>
								number of mines: 1/3
							</div>

							{/* Контейнер для текста "treasury" и монетки */}
							<div style={{
								position: 'absolute',
								top: 90,
								left: 12,
								display: 'flex',
								alignItems: 'center',
								gap: 4,
							}}>
								{/* Обёртка для текста с двумя слоями */}
								<div style={{
									position: 'relative',
								}}>
									{/* Текст "treasury: 220210" - контур */}
									<div style={{
										position: 'relative',
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontWeight: 400,
										fontSize: 16,
										lineHeight: '12px',
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
									} as React.CSSProperties}>
										treasury: 220210
									</div>
									{/* Текст "treasury: 220210" - заливка */}
									<div style={{
										position: 'absolute',
										top: 0,
										left: 0,
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontWeight: 400,
										fontSize: 16,
										lineHeight: '12px',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										zIndex: 1,
									} as React.CSSProperties}>
										treasury: 220210
									</div>
								</div>
								{/* Монетка */}
								<img 
									src={coin}
									alt="Coin"
									style={{
										width: 20,
										height: 20,
									}}
								/>
							</div>
						</div>
					</div>
				</TeamInfo>
				
				{/* Новый контейнер с инфоблоком */}
				<div style={{
					position: 'absolute',
					top: 336,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 326,
					height: 58,
					border: `1px solid ${colors.black}`,
					borderRadius: 12,
					overflow: 'hidden',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}>
					<div style={{
						position: 'relative',
						width: 326,
						height: 58,
					}}>
						<InfoBlock
							top={0}
							left={0}
							width={162.5}
							height={58}
							leftLabel="attack"
							leftValue="1000"
							rightLabel="defence"
							rightValue="1200"
						/>
					</div>
				</div>
				
				{/* Скроллируемая панель */}
				<ScrollPanel
					top={410}
					left={16}
					width={326}
					height={180}
					headerHeight={60}
					headerContent={
						<>
							{/* Текст "participants" - контур */}
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 2,
								left: 16,
							} as React.CSSProperties}>
								participants
							</div>
							{/* Текст "participants" - заливка */}
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 2,
								left: 16,
							} as React.CSSProperties}>
								participants
							</div>
							
							{/* Текст "38/40" - контур */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 24,
								left: 16,
							} as React.CSSProperties}>
								38/40
							</div>
							{/* Текст "38/40" - заливка */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 24,
								left: 16,
							} as React.CSSProperties}>
								38/40
							</div>
						</>
					}
				>
						<div style={{ 
							padding: 8,
							display: 'flex',
							flexDirection: 'column',
							gap: 8
						}}>
							<DonorCard
								rank={1}
								name="Player Name"
								owner="Owner Name"
								amount={100}
								photo={top1don}
								badgeType="gold"
							/>
							<DonorCard
								rank={2}
								name="Player Name"
								owner="Owner Name"
								amount={75}
								photo={top2don}
								badgeType="silver"
							/>
							<DonorCard
								rank={3}
								name="Player Name"
								owner="Owner Name"
								amount={50}
								photo={top3don}
								badgeType="bronze"
							/>
						</div>
				</ScrollPanel>
				
				{/* Кнопка View list */}
				<RedButton
					palette="blue"
					top={422}
					right={32}
					width={113}
					height={36}
					zIndex={100}
					onClick={() => {}}
				>
					View list
				</RedButton>
				
				{/* Новый контейнер под скролл панелью */}
				<div style={{
					position: 'absolute',
					top: 666,
					left: 16,
					width: 326,
					height: 156,
					background: colors.blue_light_bright_container,
					border: `1px solid ${colors.black}`,
					borderRadius: 12,
					overflow: 'hidden',
				}}>
					{/* Текст "tasks" - контур */}
					<div style={{
						...SmallTextStroke(),
						position: 'absolute',
						top: 0,
						left: 16,
					} as React.CSSProperties}>
						tasks
					</div>
					{/* Текст "tasks" - заливка */}
					<div style={{
						...SmallTextFill(),
						position: 'absolute',
						top: 0,
						left: 16,
					} as React.CSSProperties}>
						tasks
					</div>
					
					{/* Текст "0" - контур */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 18,
						position: 'absolute',
						top: 22,
						left: 16,
					} as React.CSSProperties}>
						0
					</div>
					{/* Текст "0" - заливка */}
					<div style={{
						...MediumValueTextFill(),
						fontSize: 18,
						position: 'absolute',
						top: 22,
						left: 16,
					} as React.CSSProperties}>
						0
					</div>
					
					{/* Внутренний прямоугольник */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 0,
						width: 326,
						height: 102,
						background: colors.blue_shadow,
					}}>
						{/* Текст "no contributions yet" - контур */}
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 10,
							left: '50%',
							transform: 'translateX(-50%)',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}>
							no contributions yet
						</div>
						{/* Текст "no contributions yet" - заливка */}
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 10,
							left: '50%',
							transform: 'translateX(-50%)',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}>
							no contributions yet
						</div>
						
						{/* Обёртка для кнопки с центрированием */}
						<div style={{
							position: 'absolute',
							bottom: 12,
							left: '50%',
							transform: 'translateX(-50%)',
						}}>
							<RedButton
								palette="blue"
								width={115}
								height={44}
								onClick={() => {}}
							>
								add task
						</RedButton>
					</div>
				</div>
			</div>
				
				{/* Кнопка gold distribution */}
				<div 
					style={{ position: 'absolute', top: 838, left: 16 }}
					onMouseDown={() => setIsGoldButton1Pressed(true)}
					onMouseUp={() => setIsGoldButton1Pressed(false)}
					onMouseLeave={() => setIsGoldButton1Pressed(false)}
					onTouchStart={() => setIsGoldButton1Pressed(true)}
					onTouchEnd={() => setIsGoldButton1Pressed(false)}
				>
					<RedButton
						palette="blue"
						width={326}
						height={52}
						onClick={() => {}}
					>
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: '100%',
							display: 'flex',
							alignItems: 'center',
							paddingLeft: 12,
							zIndex: 12,
						}}>
							{/* Контур текста */}
							<div style={{ 
								...ButtonText(),
								color: 'transparent',
								position: 'absolute',
								top: '50%',
								left: 12,
								transform: isGoldButton1Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
								transition: 'transform 0.35s ease-in-out',
							} as React.CSSProperties}>
								gold distribution
							</div>
							{/* Заливка текста */}
							<div style={{ 
								...ButtonText(),
								color: '#ffffff',
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textShadow: 'none',
								position: 'absolute',
								top: '50%',
								left: 12,
								transform: isGoldButton1Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
								transition: 'transform 0.15s ease-in-out',
							} as React.CSSProperties}>
								gold distribution
							</div>
						</div>
						
						{/* Треугольник - черный контур (больший) */}
						<svg
							width="15"
							height="21"
							viewBox="0 0 15 21"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton1Pressed ? 9 : 15,
								transform: 'translateY(-50%)',
								transition: 'right 0.4s ease-in-out',
								zIndex: 11,
							}}
						>
							<polygon
								points="2,2 13,10.5 2,19"
								fill={colors.black}
								stroke={colors.black}
								strokeWidth="3"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</svg>
						
						{/* Треугольник - белая заливка (меньший) */}
						<svg
							width="11"
							height="17"
							viewBox="0 0 11 17"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton1Pressed ? 11 : 17,
								transform: 'translateY(-50%)',
								transition: 'right 0.3s ease-in-out',
								zIndex: 12,
							}}
						>
							<polygon
								points="2,2 10,8.5 2,15"
								fill="#ffffff"
								stroke="#ffffff"
								strokeWidth="2"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</svg>
					</RedButton>
				</div>
				
				{/* Кнопка Tax management */}
				<div 
					style={{ position: 'absolute', top: 898, left: 16 }}
					onMouseDown={() => setIsGoldButton2Pressed(true)}
					onMouseUp={() => setIsGoldButton2Pressed(false)}
					onMouseLeave={() => setIsGoldButton2Pressed(false)}
					onTouchStart={() => setIsGoldButton2Pressed(true)}
					onTouchEnd={() => setIsGoldButton2Pressed(false)}
				>
					<RedButton
						palette="blue"
						width={326}
						height={52}
						onClick={() => {}}
					>
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: '100%',
							display: 'flex',
							alignItems: 'center',
							paddingLeft: 12,
							zIndex: 12,
						}}>
							{/* Контур текста */}
							<div style={{ 
								...ButtonText(),
								color: 'transparent',
								position: 'absolute',
								top: '50%',
								left: 12,
								transform: isGoldButton2Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
								transition: 'transform 0.35s ease-in-out',
							} as React.CSSProperties}>
								Tax management
							</div>
							{/* Заливка текста */}
							<div style={{ 
								...ButtonText(),
								color: '#ffffff',
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textShadow: 'none',
								position: 'absolute',
								top: '50%',
								left: 12,
								transform: isGoldButton2Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
								transition: 'transform 0.15s ease-in-out',
							} as React.CSSProperties}>
								Tax management
							</div>
						</div>
						
						{/* Треугольник - черный контур (больший) */}
						<svg
							width="15"
							height="21"
							viewBox="0 0 15 21"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton2Pressed ? 9 : 15,
								transform: 'translateY(-50%)',
								transition: 'right 0.4s ease-in-out',
								zIndex: 11,
							}}
						>
							<polygon
								points="2,2 13,10.5 2,19"
								fill={colors.black}
								stroke={colors.black}
								strokeWidth="3"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</svg>
						
						{/* Треугольник - белая заливка (меньший) */}
						<svg
							width="11"
							height="17"
							viewBox="0 0 11 17"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton2Pressed ? 11 : 17,
								transform: 'translateY(-50%)',
								transition: 'right 0.3s ease-in-out',
								zIndex: 12,
							}}
						>
							<polygon
								points="2,2 10,8.5 2,15"
								fill="#ffffff"
								stroke="#ffffff"
								strokeWidth="2"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</svg>
					</RedButton>
				</div>
				
				{/* Кнопка Appointment of officers */}
				<div 
					style={{ position: 'absolute', top: 958, left: 16 }}
					onMouseDown={() => setIsGoldButton3Pressed(true)}
					onMouseUp={() => setIsGoldButton3Pressed(false)}
					onMouseLeave={() => setIsGoldButton3Pressed(false)}
					onTouchStart={() => setIsGoldButton3Pressed(true)}
					onTouchEnd={() => setIsGoldButton3Pressed(false)}
				>
					<RedButton
						palette="blue"
						width={326}
						height={52}
						onClick={() => {}}
					>
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '100%',
							height: '100%',
							display: 'flex',
							alignItems: 'center',
							paddingLeft: 12,
							zIndex: 12,
						}}>
							{/* Контур текста */}
							<div style={{ 
								...ButtonText(),
								color: 'transparent',
								position: 'absolute',
								top: '50%',
								left: 12,
								transform: isGoldButton3Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
								transition: 'transform 0.35s ease-in-out',
							} as React.CSSProperties}>
								Appointment of officers
							</div>
							{/* Заливка текста */}
							<div style={{ 
								...ButtonText(),
								color: '#ffffff',
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textShadow: 'none',
								position: 'absolute',
								top: '50%',
								left: 12,
								transform: isGoldButton3Pressed ? 'translate(0, -50%)' : 'translate(0, calc(-50% - 4px))',
								transition: 'transform 0.15s ease-in-out',
							} as React.CSSProperties}>
								Appointment of officers
							</div>
						</div>
						
						{/* Треугольник - черный контур (больший) */}
						<svg
							width="15"
							height="21"
							viewBox="0 0 15 21"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton3Pressed ? 9 : 15,
								transform: 'translateY(-50%)',
								transition: 'right 0.4s ease-in-out',
								zIndex: 11,
							}}
						>
							<polygon
								points="2,2 13,10.5 2,19"
								fill={colors.black}
								stroke={colors.black}
								strokeWidth="3"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</svg>
						
						{/* Треугольник - белая заливка (меньший) */}
						<svg
							width="11"
							height="17"
							viewBox="0 0 11 17"
							style={{
								position: 'absolute',
								top: 'calc(50% - 4px)',
								right: isGoldButton3Pressed ? 11 : 17,
								transform: 'translateY(-50%)',
								transition: 'right 0.3s ease-in-out',
								zIndex: 12,
							}}
						>
							<polygon
								points="2,2 10,8.5 2,15"
								fill="#ffffff"
								stroke="#ffffff"
								strokeWidth="2"
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</svg>
					</RedButton>
				</div>
				
				{/* Пустой блок для возможности прокрутки на 16 пикселей ниже последней кнопки */}
				<div style={{ height: 16, position: 'relative', top: 1010 }} />
			
			</div>
			
		</ModalContainer>
	);
}

