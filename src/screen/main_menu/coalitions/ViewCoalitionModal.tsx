import type { ReactElement, ReactNode } from 'react';
import React, { useEffect, useState } from 'react';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';
import type { CoalitionListItemResponse, MyCoalitionResponse, CoalitionFactionInfo } from '../../../api/coalitions';
import { fetchCoalitionDetails } from '../../../api/coalitions';
import { BoldTitle, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, DonationThinText } from '../../../core/text_styles';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';
import gerbSimpleIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import Button from '../../../shared/widgets/active_elements/Button';
import pactIcon from '../../../assets/main_menu/pact.png';
import whiteflagIcon from '../../../assets/main_menu/whiteflag.png';
import attackIcon from '../../../assets/common/attack.png';
import defenceIcon from '../../../assets/common/defend.png';
import coinIcon from '../../../assets/common/coin.png';
import mineIcon from '../../../assets/map/illustrations_webp/mine_tiles/east/default_mine.webp';
import { MemberCardContainer } from '../../../shared/widgets';
import ButtonMaskOverlay from '../../../shared/widgets/ButtonMaskOverlay';

// Вспомогательные компоненты
function CoalitionContainer({ width, height, children }: { width: number; height: number; children?: ReactNode }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 0,
			left: '50%',
			transform: 'translateX(-50%)',
			width,
			height,
			background: colors.blue_bright_container,
			borderRadius: 12,
			border: `1px solid ${colors.black}`,
			overflow: 'hidden',
			zIndex: 2
		}}>
			{children}
		</div>
	);
}

function CoalitionGerb(): ReactElement {
	return (
		<img 
			src={gerbIcon} 
			alt="Gerb" 
			style={{
				position: 'absolute',
				top: 5,
				left: 26,
				width: 70,
				height: 84,
				transform: 'scale(1.1)',
				zIndex: 3
			}}
		/>
	);
}

function CoalitionTexts({ name, ownerName }: { name: string; ownerName: string }): ReactElement {
	// Фиксированные размеры шрифта
	const nameFontSize = 22;
	const ownerFontSize = 16;
	const gap = 6;
	
	return (
		<div style={{
			position: 'absolute',
			top: 54,
			left: 112,
			width: 213,
			background: 'transparent',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'flex-start',
			gap: gap,
			transform: 'translateY(-50%)',
			zIndex: 4
		}}>
			{/* Название коалиции - двухслойное */}
			<div style={{ position: 'relative', width: '100%' }}>
				<div style={{
					...BoldTitle(),
					fontSize: nameFontSize,
					marginBottom: 0,
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${nameFontSize}px`,
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{name}
				</div>
				<div style={{
					...BoldTitle(),
					fontSize: nameFontSize,
					marginBottom: 0,
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${nameFontSize}px`,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{name}
				</div>
			</div>
			
			{/* Имя владельца - двухслойное */}
			<div style={{ position: 'relative', width: '100%' }}>
				<div style={{
					...SmallCursiveSubTitle(),
					fontSize: ownerFontSize,
					WebkitTextStroke: `2.5px ${colors.blue_font}`,
					textStroke: `2.5px ${colors.blue_font}`,
					transform: 'translateY(-2px)',
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${ownerFontSize}px`,
					color: 'transparent',
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{ownerName}
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					fontSize: ownerFontSize,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					transform: 'translateY(-2px)',
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					paddingLeft: 1,
					wordWrap: 'break-word',
					overflowWrap: 'break-word',
					lineHeight: `${ownerFontSize}px`,
					color: colors.white,
					letterSpacing: '0.5px'
				} as React.CSSProperties}>
					{ownerName}
				</div>
			</div>
		</div>
	);
}

function CoalitionInfoBlock({ leftLabel, leftValue, rightLabel, rightValue }: { leftLabel: string; leftValue: string; rightLabel: string; rightValue: string }): ReactElement {
	const width = 178.5;
	const height = 58;
	const totalWidth = width * 2 + 1;
	
	return (
		<div style={{
			position: 'absolute',
			bottom: 128,
			left: -1,
			width: totalWidth,
			height,
		}}>
			{/* Единый прямоугольник */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: totalWidth,
				height,
				background: colors.blue_container,
				border: `1px solid ${colors.blue_outline}`,
				zIndex: 43,
			}} />
			
			{/* Вертикальная линия по центру */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 1,
				height,
				background: colors.blue_outline,
				zIndex: 45,
			}} />
			
			{/* Горизонтальная линия снизу */}
			<div style={{
				position: 'absolute',
				bottom: -1,
				left: 0,
				width: totalWidth,
				height: 1,
				background: colors.blue_outline,
				zIndex: 45,
			}} />
			
			{/* Левая часть */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: 46,
			}}>
				{/* Label */}
				<div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
					<div style={{
						...SmallTextStroke(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{leftLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{leftLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
					} as React.CSSProperties}>
						{leftLabel}
					</div>
				</div>
				{/* Value */}
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1
					} as React.CSSProperties}>
						{leftValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 2
					} as React.CSSProperties}>
						{leftValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						visibility: 'hidden'
					} as React.CSSProperties}>
						{leftValue}
					</div>
				</div>
			</div>
			
			{/* Правая часть */}
			<div style={{
				position: 'absolute',
				top: 0,
				right: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: 46,
			}}>
				{/* Label */}
				<div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
					<div style={{
						...SmallTextStroke(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{rightLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{rightLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
					} as React.CSSProperties}>
						{rightLabel}
					</div>
				</div>
				{/* Value */}
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1
					} as React.CSSProperties}>
						{rightValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 2
					} as React.CSSProperties}>
						{rightValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						visibility: 'hidden'
					} as React.CSSProperties}>
						{rightValue}
					</div>
				</div>
			</div>
		</div>
	);
}

// Компонент карточки фракции для коалиции
interface FactionCardProps {
	faction: CoalitionFactionInfo;
	rank: number;
	badgeType: 'gold' | 'silver' | 'bronze' | 'common';
}

function FactionCard({ faction, rank, badgeType }: FactionCardProps): ReactElement {
	// Определяем цвета бейджа
	const getBadgeColors = () => {
		switch (badgeType) {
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
					gradient: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
					solid: colors.blue_container
				};
		}
	};

	const badgeColors = getBadgeColors();

	return (
		<div style={{ position: 'relative', width: '100%', height: 112, marginBottom: 8 }}>
			<MemberCardContainer top={0} width={342} height={112}>
				{/* Бейдж с рангом */}
				<div style={{
					position: 'absolute',
					top: 8,
					left: 12,
					width: 40,
					height: 40,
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
						minWidth: 32,
						minHeight: 32,
						maxWidth: 32,
						maxHeight: 32,
						background: badgeColors.solid,
						borderRadius: 8,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						flexShrink: 0
					}}>
						<div style={{
							fontFamily: 'Bowlby One SC',
							fontSize: 20,
							fontWeight: 400,
							letterSpacing: '-1px',
							textAlign: 'center',
							color: colors.white
						} as React.CSSProperties}>
							{rank}
						</div>
					</div>
				</div>

				{/* Иконка герба БЕЗ флага */}
				<img
					src={gerbSimpleIcon}
					alt="Герб"
					style={{
						position: 'absolute',
						top: 8,
						left: 56,
						width: 40,
						height: 40
					}}
				/>

				{/* Текст name - контур */}
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 10,
					left: 104,
					textTransform: 'none',
					fontSize: 16,
					letterSpacing: '1px',
					color: 'transparent',
					WebkitTextStroke: `1px ${colors.black}`
				} as React.CSSProperties}>
					{faction.name}
				</div>
				{/* Текст name - заливка */}
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: 10,
					left: 104,
					textTransform: 'none',
					fontSize: 16,
					letterSpacing: '1px',
					WebkitTextStroke: '0 transparent',
					textShadow: 'none'
				} as React.CSSProperties}>
					{faction.name}
				</div>

				{/* Текст owner - контур */}
				<div style={{
					...SmallCursiveSubTitle({}),
					position: 'absolute',
					top: 24,
					left: 104,
					fontSize: 14,
					letterSpacing: '1px',
					color: 'transparent',
					WebkitTextStroke: `1px ${colors.black}`
				} as React.CSSProperties}>
					{faction.owner_name}
				</div>
				{/* Текст owner - заливка */}
				<div style={{
					...SmallCursiveSubTitle({}),
					position: 'absolute',
					top: 24,
					left: 104,
					fontSize: 14,
					letterSpacing: '1px',
					WebkitTextStroke: '0 transparent',
					textShadow: 'none'
				} as React.CSSProperties}>
					{faction.owner_name}
				</div>

				{/* Прямоугольник для статистики */}
				<div style={{
					position: 'absolute',
					top: 64,
					left: 12,
					width: 318,
					height: 36,
					background: colors.blue_dark_container,
					borderRadius: 8
				}}>
					{/* Четыре внутренних прямоугольника */}
					{/* Левый прямоугольник - Attack */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 0,
						width: 80,
						height: 32,
						background: colors.blue_grad_medium,
						borderTopLeftRadius: 8,
						borderBottomLeftRadius: 8,
						borderTopRightRadius: 0,
						borderBottomRightRadius: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'flex-start',
						gap: 8,
						paddingLeft: 6
					}}>
						<img src={attackIcon} alt="attack" style={{
							width: 20,
							height: 20,
							transform: 'scaleX(-1)',
						}} />
						{/* Контейнер для текста с обводкой */}
						<div style={{ position: 'relative' }}>
							{/* Контур текста */}
							<div style={{
								...MediumValueTextStroke(),
								fontSize: 16
							} as React.CSSProperties}>
								0
							</div>
							{/* Заливка текста */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 0,
								left: 0,
								fontSize: 16
							} as React.CSSProperties}>
								0
							</div>
						</div>
					</div>
					
					{/* Второй прямоугольник - Defence */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 81,
						width: 79,
						height: 32,
						background: colors.blue_grad_medium,
						borderRadius: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'flex-start',
						gap: 8,
						paddingLeft: 6
					}}>
						<img src={defenceIcon} alt="defence" style={{
							width: 20,
							height: 20,
							objectFit: 'contain',
						}} />
						{/* Контейнер для текста с обводкой */}
						<div style={{ position: 'relative' }}>
							{/* Контур текста */}
							<div style={{
								...MediumValueTextStroke(),
								fontSize: 16
							} as React.CSSProperties}>
								0
							</div>
							{/* Заливка текста */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 0,
								left: 0,
								fontSize: 16
							} as React.CSSProperties}>
								0
							</div>
						</div>
					</div>
					
					{/* Третий прямоугольник - Contribution (Members Count) */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 161,
						width: 79,
						height: 32,
						background: colors.blue_grad_medium,
						borderRadius: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'flex-start',
						gap: 8,
						paddingLeft: 6
					}}>
						<img src={coinIcon} alt="contribution" style={{
							width: 20,
							height: 20,
							transform: 'scaleX(-1)'
						}} />
						{/* Контейнер для текста с обводкой */}
						<div style={{ position: 'relative' }}>
							{/* Контур текста */}
							<div style={{
								...MediumValueTextStroke(),
								fontSize: 16
							} as React.CSSProperties}>
								{faction.members_count}
							</div>
							{/* Заливка текста */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 0,
								left: 0,
								fontSize: 16
							} as React.CSSProperties}>
								{faction.members_count}
							</div>
						</div>
					</div>
					
					{/* Правый прямоугольник - Mine */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 241,
						width: 77,
						height: 32,
						background: colors.blue_grad_medium,
						borderTopLeftRadius: 0,
						borderBottomLeftRadius: 0,
						borderTopRightRadius: 8,
						borderBottomRightRadius: 8,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'flex-start',
						gap: 8,
						paddingLeft: 6
					}}>
						<img src={mineIcon} alt="mine" style={{
							width: 20,
							height: 20
						}} />
						{/* Контейнер для текста с обводкой */}
						<div style={{ position: 'relative' }}>
							{/* Контур текста */}
							<div style={{
								...MediumValueTextStroke(),
								fontSize: 16
							} as React.CSSProperties}>
								0
							</div>
							{/* Заливка текста */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 0,
								left: 0,
								fontSize: 16
							} as React.CSSProperties}>
								0
							</div>
						</div>
					</div>
				</div>
			</MemberCardContainer>
		</div>
	);
}

interface ViewCoalitionModalProps {
    coalition: CoalitionListItemResponse;
    onClose: () => void;
    onJoin: () => void;
    isOwnerWithCoalition?: boolean;
}

function formatTimeRemaining(seconds: number): string {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const secs = seconds % 60;
	
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ViewCoalitionModal({ coalition, onClose, onJoin, isOwnerWithCoalition = false }: ViewCoalitionModalProps): ReactElement {
    const { t, language } = useTranslation();
	const buttonTextFontSize = language === 'ru' ? 14 : 18;
	
	// Состояние для загрузки деталей коалиции
	const [coalitionDetails, setCoalitionDetails] = useState<MyCoalitionResponse | null>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);
	
	// Загружаем детали коалиции при монтировании
	useEffect(() => {
		const abort = new AbortController();
		setLoading(true);
		setError(null);
		
		console.log('🔍 Loading coalition details for:', coalition.id);
		
		fetchCoalitionDetails(coalition.id, abort.signal)
			.then((details) => {
				if (!abort.signal.aborted) {
					console.log('✅ Coalition details loaded:', details);
					if (details === null) {
						console.warn('⚠️ Coalition details returned null (404/400)');
						setError('Coalition not found');
					} else {
						setCoalitionDetails(details);
					}
					setLoading(false);
				}
			})
			.catch((err) => {
				if (!abort.signal.aborted) {
					console.error('❌ Failed to load coalition details:', err);
					setError(err instanceof Error ? err.message : 'Failed to load');
					setLoading(false);
				}
			});
		return () => abort.abort();
	}, [coalition.id]);
	
	// Моковые таймеры для дипломатии
	const timeRemaining1 = 3600; // 1 час
	const timeRemaining2 = 7200; // 2 часа
	const timeRemaining3 = 1800; // 30 минут
    
    return (
        <>
            {/* Затемненный фон */}
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0, 0, 0, 0.7)',
                    zIndex: 100
                }}
                onClick={onClose}
            />
            
            {/* Модальное окно без заголовка */}
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    position: 'fixed',
                    top: 156,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    bottom: 86,
                    width: 366,
                    background: colors.blue_dark_container,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderRadius: 10,
                    zIndex: 101
                }}
            >
                {/* Контент модалки */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    overflowY: 'auto',
                    padding: '0 0 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                    pointerEvents: 'auto'
                } as React.CSSProperties}>
                    <style>{`
                        div::-webkit-scrollbar {
                            display: none;
                        }
                    `}</style>
                    
                    {/* Кнопка закрытия - внутри скроллпанели */}
                    <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 110 }}>
                        <Button
                            text="X"
                            width={32}
                            height={32}
                            palette="red"
                            onClick={onClose}
                        />
                    </div>
                    
                    {/* Обертка для контейнеров коалиции */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, width: 358 }}>
                    {/* Первый контейнер - информация о коалиции */}
                    <div style={{ position: 'relative', width: 358, height: 287, marginBottom: 8 }}>
                        <CoalitionContainer width={358} height={287}>
                            <CoalitionGerb />
                            <CoalitionTexts 
                                name={coalition.name} 
                                ownerName={coalition.owner_name} 
                            />
                            <CoalitionInfoBlock
                                leftLabel={t('map/tile_info/level')}
                                leftValue="1"
                                rightLabel={t('coalitions_list/rank')}
                                rightValue="1"
                            />
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                width: '100%',
                                height: 127,
                                background: colors.blue_container,
                                zIndex: 1
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    bottom: 11,
                                    left: 12,
                                    width: 334,
                                    height: 112,
                                    background: colors.blue_dark_container,
                                    borderRadius: 8,
                                    boxShadow: 'inset 0px 3px 0px rgba(0, 0, 0, 0.2)',
                                    padding: '0 12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-evenly',
                                    overflowY: 'auto',
                                    scrollbarWidth: 'none',
                                    zIndex: 2
                                }}>
                                    {/* Текст 1: Number of cells */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{
                                            fontSize: 18,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 1
                                        }}>
                                            {t('coalitions_list/stats/cells')}: 30
                                        </div>
                                        <div style={{
                                            fontSize: 18,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 2
                                        }}>
                                            {t('coalitions_list/stats/cells')}: 30
                                        </div>
                                        <div style={{ fontSize: 18, opacity: 0 }}>{t('coalitions_list/stats/cells')}: 30</div>
                                    </div>
                                    
                                    {/* Текст 2: Number of mines */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{
                                            fontSize: 18,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 1
                                        }}>
                                            {t('coalitions_list/stats/mines')}: 1/3
                                        </div>
                                        <div style={{
                                            fontSize: 18,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 2
                                        }}>
                                            {t('coalitions_list/stats/mines')}: 1/3
                                        </div>
                                        <div style={{ fontSize: 18, opacity: 0 }}>{t('coalitions_list/stats/mines')}: 1/3</div>
                                    </div>
                                    
                                    {/* Текст 3: Gold */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{
                                            fontSize: 18,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 1
                                        }}>
                                            {t('coalitions_list/stats/gold')}: 400
                                        </div>
                                        <div style={{
                                            fontSize: 18,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 2
                                        }}>
                                            {t('coalitions_list/stats/gold')}: 400
                                        </div>
                                        <div style={{ fontSize: 18, opacity: 0 }}>{t('coalitions_list/stats/gold')}: 400</div>
                                    </div>
                                </div>
                            </div>
                        </CoalitionContainer>
                    </div>
                    
                    {/* Второй контейнер - дипломатический статус */}
                    <div style={{ position: 'relative', width: 358, height: 328, marginBottom: 8 }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 358,
                            height: 328,
                            background: colors.blue_shadow,
                            border: `1px solid ${colors.black}`,
                            borderRadius: 12,
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: 44,
                                background: colors.blue_light_bright_container,
                                zIndex: 5
                            }} />
                            
                            <div style={{
                                position: 'absolute',
                                top: 12,
                                left: 16,
                                fontSize: 16,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.black}`,
                                WebkitTextStroke: `1px ${colors.black}`,
                                zIndex: 20
                            } as React.CSSProperties}>
                                {t('coalitions_list/status')}
                            </div>
                            
                            <div style={{
                                position: 'absolute',
                                top: 52,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 8,
                                width: 342,
                                pointerEvents: 'none'
                            }}>
                                <Button
                                    width={342}
                                    height={84}
                                    palette="darkblue"
                                    onClick={() => {}}
                                >
                                    <>
                                        <img src={attackIcon} alt="Attack" style={{
                                            position: 'absolute',
                                            left: 12,
                                            top: 24,
                                            width: 28,
                                            height: 28,
                                            zIndex: 13
                                        }} />
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/war')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/war')}
                                        </div>
                                        
                                        {/* Таймер - черный контур */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining1) })}
                                        </div>
                                        {/* Таймер - синяя заливка */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: colors.blue_font_outline,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining1) })}
                                        </div>
                                        
                                        <svg
                                            width="15" height="21" viewBox="0 0 15 21"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', zIndex: 11 }}
                                        >
                                            <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                        <svg
                                            width="11" height="17" viewBox="0 0 11 17"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', zIndex: 12 }}
                                        >
                                            <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                    </>
                                </Button>
                                <Button
                                    width={342}
                                    height={84}
                                    palette="darkblue"
                                    onClick={() => {}}
                                >
                                    <>
                                        <img src={pactIcon} alt="Pact" style={{
                                            position: 'absolute',
                                            left: 12,
                                            top: 24,
                                            width: 28,
                                            height: 28,
                                            zIndex: 13
                                        }} />
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/defense_pact')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/defense_pact')}
                                        </div>
                                        
                                        {/* Таймер - черный контур */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining2) })}
                                        </div>
                                        {/* Таймер - синяя заливка */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: colors.blue_font_outline,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining2) })}
                                        </div>
                                        
                                        <svg
                                            width="15" height="21" viewBox="0 0 15 21"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', zIndex: 11 }}
                                        >
                                            <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                        <svg
                                            width="11" height="17" viewBox="0 0 11 17"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', zIndex: 12 }}
                                        >
                                            <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                    </>
                                </Button>
                                <Button
                                    width={342}
                                    height={84}
                                    palette="darkblue"
                                    onClick={() => {}}
                                >
                                    <>
                                        <img src={whiteflagIcon} alt="White Flag" style={{
                                            position: 'absolute',
                                            left: 12,
                                            top: 24,
                                            width: 28,
                                            height: 28,
                                            zIndex: 13
                                        }} />
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/truce')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/truce')}
                                        </div>
                                        
                                        {/* Таймер - черный контур */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining3) })}
                                        </div>
                                        {/* Таймер - синяя заливка */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: colors.blue_font_outline,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining3) })}
                                        </div>
                                        
                                        <svg
                                            width="15" height="21" viewBox="0 0 15 21"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', zIndex: 11 }}
                                        >
                                            <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                        <svg
                                            width="11" height="17" viewBox="0 0 11 17"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', zIndex: 12 }}
                                        >
                                            <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                    </>
                                </Button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Третий контейнер - участники */}
                    <div style={{ 
                        position: 'relative', 
                        width: 358, 
                        height: (() => {
                            if (!coalitionDetails?.factions || coalitionDetails.factions.length === 0) return 380;
                            const cardsCount = coalitionDetails.factions.length;
                            const cardHeight = 112; // без кнопки исключения
                            const padding = 8 + 16; // paddingTop + paddingBottom
                            const topPanel = 62;
                            
                            // Два размера: для 1 карточки и для 2+ карточек
                            if (cardsCount === 1) {
                                return topPanel + cardHeight + padding; // 62 + 112 + 24 = 198
                            } else {
                                return 380; // максимальный размер
                            }
                        })(),
                        marginBottom: 8 
                    }}>
                        <div style={{
                            position: 'relative',
                            width: 358,
                            height: (() => {
                                if (!coalitionDetails?.factions || coalitionDetails.factions.length === 0) return 380;
                                const cardsCount = coalitionDetails.factions.length;
                                const cardHeight = 112;
                                const padding = 8 + 16;
                                const topPanel = 62;
                                
                                if (cardsCount === 1) {
                                    return topPanel + cardHeight + padding;
                                } else {
                                    return 380;
                                }
                            })(),
                            background: colors.blue_shadow,
                            border: `1px solid ${colors.black}`,
                            borderRadius: 12,
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: 62,
                                background: colors.blue_light_bright_container,
                                zIndex: 5
                            }} />
                                
                            <div style={{
                                position: 'absolute',
                                top: 14,
                                left: 16,
                                fontSize: 14,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.black}`,
                                WebkitTextStroke: `1px ${colors.black}`,
                                zIndex: 20
                            } as React.CSSProperties}>
                                {t('coalitions_list/participants')}
                            </div>
                            
                            <div style={{
                                position: 'absolute',
                                top: 30,
                                left: 16,
                                fontSize: 16,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: 'transparent',
                                WebkitTextStroke: `2px ${colors.black}`,
                                zIndex: 20
                            }}>
                                {coalitionDetails?.factions?.length || coalition.members_count || 0}
                            </div>
                            <div style={{
                                position: 'absolute',
                                top: 30,
                                left: 16,
                                fontSize: 16,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: colors.white,
                                WebkitTextStroke: '0 transparent',
                                textShadow: 'none',
                                zIndex: 21
                            }}>
                                {coalitionDetails?.factions?.length || coalition.members_count || 0}
                            </div>
                                
                            <div style={{
                                position: 'absolute',
                                top: 13,
                                right: 16,
                                zIndex: 22
                            }}>
                                <div style={{ 
                                    position: 'relative', 
                                    width: 101, 
                                    height: 36,
                                    borderRadius: 10,
                                    overflow: 'hidden'
                                }}>
                                    <Button
                                        width={101}
                                        height={36}
                                        palette="green"
                                        onClick={onJoin}
                                        text={t('coalitions/modal_join/button_join')}
                                        fontSize={12}
                                    />
                                    
                                    {/* Оверлей для неактивной кнопки, если пользователь уже в коалиции */}
                                    <ButtonMaskOverlay
                                        top={0}
                                        left={0}
                                        width={101}
                                        height={36}
                                        isVisible={isOwnerWithCoalition}
                                        zIndex={50}
                                    />
                                </div>
                            </div>
                            
                            <div style={{
                                position: 'relative',
                                marginTop: 62,
                                width: '100%',
                                height: (() => {
                                    if (!coalitionDetails?.factions || coalitionDetails.factions.length === 0) return 318;
                                    const cardsCount = coalitionDetails.factions.length;
                                    const cardHeight = 112;
                                    const padding = 8 + 16;
                                    
                                    // Два размера: для 1 карточки и для 2+ карточек
                                    if (cardsCount === 1) {
                                        return cardHeight + padding; // 112 + 24 = 136
                                    } else {
                                        return 318; // максимальный размер
                                    }
                                })(),
                                overflowY: 'auto',
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none',
                                padding: '8px',
                                paddingBottom: 16
                            } as React.CSSProperties}>
                                {loading && (
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '100%',
                                        color: colors.white,
                                        fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                        fontSize: 14
                                    }}>
                                        {t('coalitions_list/loading')}...
                                    </div>
                                )}
                                {error && !loading && (
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '100%',
                                        color: '#ff6b6b',
                                        fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                        fontSize: 12,
                                        padding: '0 16px',
                                        textAlign: 'center'
                                    }}>
                                        {error}
                                    </div>
                                )}
                                {!loading && !error && coalitionDetails && (
                                    <>
                                        {coalitionDetails.factions && coalitionDetails.factions.length > 0 ? (
                                            coalitionDetails.factions.map((f, index) => (
                                                <FactionCard
                                                    key={f.id}
                                                    faction={f}
                                                    rank={index + 1}
                                                    badgeType={index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : 'common'}
                                                />
                                            ))
                                        ) : (
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                minHeight: '200px',
                                                color: colors.white,
                                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                                fontSize: 14
                                            }}>
                                                {t('coalitions/no_factions')}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                            <style>{`
                                div::-webkit-scrollbar {
                                    display: none;
                                }
                            `}</style>
                        </div>
                    </div>
                    </div>
                </div>
            </div>
        </>
    );
}

