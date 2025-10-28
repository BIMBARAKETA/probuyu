import type { ReactElement } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';

interface TileModalTileInfoProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_list' | 'boosts' | 'talent') => void;
}

export default function TileModal_TileInfo({ tile, factions, onClose, navigate }: TileModalTileInfoProps): ReactElement {
	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? 'Unknown';
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? 'Unknown';
	const territory = tile.zone?.toUpperCase() ?? 'UNKNOWN';
	const level = tile.level?.toString() ?? '1';
	
	return (
		<ModalContainer onClose={onClose} width={358} height={302} animateAppear appearDurationMs={400} title="Tile info">
			
			{/* Стрелочка для перехода к Contribute (синяя) */}
            {
                <div 
                    onClick={() => navigate('contribute')}
					style={{
						position: 'absolute',
						top: 14,
						right: -40,
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.white,
						background: colors.blue_container,
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					→
				</div>
            }
			
			{/* Стрелочка для перехода к Donation (желтая) */}
            {
                <div 
                    onClick={() => navigate('donation')}
					style={{
						position: 'absolute',
						top: 50, // Прям под синей стрелкой (14 + 36 = 50, без отступа)
						right: -40, // Та же позиция по горизонтали что и синяя стрелка
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.black,
						background: '#FFD700',
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					→
				</div>
            }

			{/* Желтая кнопка Mine */}
			<div
				onClick={() => navigate('mine_info')}
				style={{
					position: 'absolute',
					top: 86, // Под желтой стрелкой (50 + 36 = 86)
					right: -40,
					width: 36,
					height: 36,
					cursor: 'pointer',
					zIndex: 10,
				}}
			>
				{/* Фон кнопки */}
				<div style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					background: 'linear-gradient(180deg, #FFD700 0%, #FFC700 100%)',
					borderRadius: 8,
					boxShadow: `inset 0 -2px 0 #B8860B, inset 0 -3px 0 #FFE55C`,
					overflow: 'hidden',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}>
					{/* Внутренняя тень полукругом */}
					<div style={{
						position: 'absolute',
						top: '-10%',
						left: '0px',
						width: '100%',
						height: 'calc(70% - 2px)',
						background: 'radial-gradient(ellipse at center top, #FFE55C80 0%, #FFE55C80 85%, transparent 86%)',
						pointerEvents: 'none',
					}} />
				</div>
				
				{/* Текст кнопки - контур */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					fontSize: 10,
					fontWeight: 600,
					letterSpacing: '-0.2px',
					color: 'transparent',
					WebkitTextStroke: `1.5px ${colors.black}`,
					textTransform: 'uppercase',
					zIndex: 10,
					textAlign: 'center',
					width: '100%',
				}}>
					mine
				</div>
				
				{/* Текст кнопки - заливка */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					fontSize: 10,
					fontWeight: 600,
					letterSpacing: '-0.2px',
					color: '#000000',
					textTransform: 'uppercase',
					zIndex: 11,
					textAlign: 'center',
					width: '100%',
				}}>
					mine
				</div>
			</div>

			{/* Зеленая кнопка Test */}
			<div
				onClick={() => navigate('test')}
				style={{
					position: 'absolute',
					top: 122, // Под желтой кнопкой mine (86 + 36 = 122)
					right: -40,
					width: 36,
					height: 36,
					cursor: 'pointer',
					zIndex: 10,
				}}
			>
				{/* Фон кнопки */}
				<div style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					background: 'linear-gradient(180deg, #aef607 0%, #9fe403 100%)',
					borderRadius: 8,
					boxShadow: `inset 0 -2px 0 #5c8301, inset 0 -3px 0 #cef080`,
					overflow: 'hidden',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}>
					{/* Внутренняя тень полукругом */}
					<div style={{
						position: 'absolute',
						top: '-10%',
						left: '0px',
						width: '100%',
						height: 'calc(70% - 2px)',
						background: 'radial-gradient(ellipse at center top, #c1f05480 0%, #c1f05480 85%, transparent 86%)',
						pointerEvents: 'none',
					}} />
				</div>
				
				{/* Текст кнопки - контур */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					fontSize: 10,
					fontWeight: 600,
					letterSpacing: '-0.2px',
					color: 'transparent',
					WebkitTextStroke: `1.5px ${colors.black}`,
					textTransform: 'uppercase',
					zIndex: 10,
					textAlign: 'center',
					width: '100%',
				}}>
					test
				</div>
				
				{/* Текст кнопки - заливка */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					fontSize: 10,
					fontWeight: 600,
					letterSpacing: '-0.2px',
					color: '#ffffff',
					textTransform: 'uppercase',
					zIndex: 11,
					textAlign: 'center',
					width: '100%',
				}}>
					test
				</div>
			</div>

			{/* Кнопка "Faction" */}
			<div 
				onClick={() => navigate('faction')}
				style={{
					position: 'absolute',
					top: 158,
					right: -40,
					width: 36,
					height: 36,
					cursor: 'pointer',
					zIndex: 100,
				}}>
				{/* Фон кнопки */}
				<div style={{
					position: 'absolute',
					width: '100%',
					height: '100%',
					border: `2px solid ${colors.black}`,
					background: 'linear-gradient(180deg, #9C27B0 0%, #6A1B9A 100%)',
					borderRadius: 8,
					boxShadow: `inset 0 -2px 0 #4A148C, inset 0 -3px 0 #BA68C8`,
					overflow: 'hidden',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}>
					{/* Внутренняя тень полукругом */}
					<div style={{
						position: 'absolute',
						top: '-10%',
						left: '0px',
						width: '100%',
						height: 'calc(70% - 2px)',
						background: 'radial-gradient(ellipse at center top, #BA68C880 0%, #BA68C880 85%, transparent 86%)',
						pointerEvents: 'none',
					}} />
				</div>
				
				{/* Текст кнопки - контур */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					fontSize: 9,
					fontWeight: 600,
					letterSpacing: '-0.2px',
					color: 'transparent',
					WebkitTextStroke: `1.5px ${colors.black}`,
					textTransform: 'uppercase',
					zIndex: 10,
					textAlign: 'center',
					width: '100%',
				}}>
					fact
				</div>
				
				{/* Текст кнопки - заливка */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					fontSize: 9,
					fontWeight: 600,
					letterSpacing: '-0.2px',
					color: '#ffffff',
					textTransform: 'uppercase',
					zIndex: 11,
					textAlign: 'center',
					width: '100%',
				}}>
					fact
				</div>
		</div>

		{/* Кнопка "Boosts" */}
		<div 
			onClick={() => navigate('boosts')}
			style={{
				position: 'absolute',
				top: 194, // Под кнопкой Faction (158 + 36 = 194)
				right: -40,
				width: 36,
				height: 36,
				cursor: 'pointer',
				zIndex: 100,
			}}>
			{/* Фон кнопки */}
			<div style={{
				position: 'absolute',
				width: '100%',
				height: '100%',
				border: `2px solid ${colors.black}`,
				background: 'linear-gradient(180deg, #FF9800 0%, #F57C00 100%)',
				borderRadius: 8,
				boxShadow: `inset 0 -2px 0 #E65100, inset 0 -3px 0 #FFB300`,
				overflow: 'hidden',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}>
				{/* Внутренняя тень полукругом */}
				<div style={{
					position: 'absolute',
					top: '-10%',
					left: '0px',
					width: '100%',
					height: 'calc(70% - 2px)',
					background: 'radial-gradient(ellipse at center top, #FFB30080 0%, #FFB30080 85%, transparent 86%)',
					pointerEvents: 'none',
				}} />
			</div>
			
			{/* Текст кнопки - контур */}
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				fontSize: 9,
				fontWeight: 600,
				letterSpacing: '-0.2px',
				color: 'transparent',
				WebkitTextStroke: `1.5px ${colors.black}`,
				textTransform: 'uppercase',
				zIndex: 10,
				textAlign: 'center',
				width: '100%',
			}}>
				boos
			</div>
			
			{/* Текст кнопки - заливка */}
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				fontSize: 9,
				fontWeight: 600,
				letterSpacing: '-0.2px',
				color: '#ffffff',
				textTransform: 'uppercase',
				zIndex: 11,
				textAlign: 'center',
				width: '100%',
			}}>
				boos
			</div>
		</div>

		{/* Кнопка "Talent" */}
		<div 
			onClick={() => navigate('talent')}
			style={{
				position: 'absolute',
				top: 230, // Под Boosts (194 + 36 = 230)
				right: -40,
				width: 36,
				height: 36,
				cursor: 'pointer',
				zIndex: 100,
			}}>
			{/* Фон кнопки */}
			<div style={{
				position: 'absolute',
				width: '100%',
				height: '100%',
				border: `2px solid ${colors.black}`,
				background: 'linear-gradient(180deg, #96C6FB 0%, #6CAFF9 100%)',
				borderRadius: 8,
				boxShadow: `inset 0 -2px 0 ${colors.blue_shadow}, inset 0 -3px 0 ${colors.blue_elem_shadow_bright}`,
				overflow: 'hidden',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}>
				{/* Внутренняя тень полукругом */}
				<div style={{
					position: 'absolute',
					top: '-10%',
					left: '0px',
					width: '100%',
					height: 'calc(70% - 2px)',
					background: 'radial-gradient(ellipse at center top, #96C6FB80 0%, #96C6FB80 85%, transparent 86%)',
					pointerEvents: 'none',
				}} />
			</div>
			
			{/* Текст кнопки - контур */}
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				fontSize: 9,
				fontWeight: 600,
				letterSpacing: '-0.2px',
				color: 'transparent',
				WebkitTextStroke: `1.5px ${colors.black}`,
				textTransform: 'uppercase',
				zIndex: 10,
				textAlign: 'center',
				width: '100%',
			}}>
				tal
			</div>
			
			{/* Текст кнопки - заливка */}
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				fontSize: 9,
				fontWeight: 600,
				letterSpacing: '-0.2px',
				color: '#ffffff',
				textTransform: 'uppercase',
				zIndex: 11,
				textAlign: 'center',
				width: '100%',
			}}>
				tal
			</div>
		</div>

		{/* Красная стрелка (All Widgets) удалена */}
			
			<TeamInfo teamName={teamName} ownerName={ownerName}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue={territory} rightLabel="level" rightValue={level} />
				</div>
			</TeamInfo>
            <Button text="upgrade" top={238} left={14} onClick={() => navigate('upgrade')} palette="green" />
		</ModalContainer>
	);
}
