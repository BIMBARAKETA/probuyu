import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';

interface NewTileModalProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
}

export default function NewTileModal({ tile, onClose, role }: NewTileModalProps): ReactElement {
	const [isButtonPressed, setIsButtonPressed] = useState(false);
	
	return (
		<div style={{ position: 'fixed', inset: 0, background: '#00000055', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12, zIndex: 40 }} onClick={onClose}>
			<div style={{ background: '#032a70', color: '#fff', borderRadius: 20, width: 358, height: 302, padding: 16, border: '2px solid #000', position: 'relative',boxSizing: 'border-box' }} onClick={(e) => e.stopPropagation()}>
				{/* Здесь будет новая логика модального окна */}
				<h3 style={{ 
					position: 'absolute',
					top: 14,
					left: 16,
					margin: 0,
					fontSize: 24, 
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					WebkitTextStroke: '1px #000'
				}}>
					Tile Info
				</h3>
				
				<img 
					src="/src/assets/tile-info/X.svg" 
					alt="Close" 
					style={{
						position: 'absolute',
						top: 14,
						right: 14,
						width: 36,
						height: 36,
						cursor: 'pointer'
					}}
					onClick={onClose}
				/>
				{/* фон окна */}
				<div style={{
					position: 'absolute',
					top: 68,
					left: 14,
					right: 0,
					bottom: 0,
					display: 'flex',
					justifyContent: 'center',
					width: 324,
					height: 152,
					background: '#70b1f9',
					borderRadius: 12,
					border: '1px solid #000'
				}}>
					{/* Герб внутри фона окна */}
					<img 
						src="/src/assets/tile-info/gerb.svg" 
						alt="Gerb" 
						style={{
							position: 'absolute',
							top: 3,
							left: 19,
							width: 70,
							height: 84,
							transform: 'scale(1.1)'
						}}
					/>
					
					{/* Прозрачный контейнер для текстов */}
					<div style={{
						position: 'absolute',
						top: 22,
						left: 105,
						width: 204,
						height: 50,
						background: 'transparent'
					}}>
						<div style={{
							fontSize: 24,
							fontWeight: 400,
							color: '#fff',
							marginBottom: 0,
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							lineHeight: '28px',
							letterSpacing: '0px',
							WebkitTextStroke: '1px #000'
						}}>
							name team
						</div>
						<div style={{
							fontSize: 20,
							fontWeight: 4000,
							color: '#9fccfe',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							lineHeight: '30px',
							letterSpacing: '-1px',
							WebkitTextStroke: '1px #032d77',
							transform: 'translateY(-2px)'
						}}>
							owner name
						</div>
					</div>
				</div>
				
				<div style={{
					position: 'absolute',
					top: '48.5%',
					left: '50%',
					transform: 'translate(calc(-50% - 81.1px), calc(-50% + 47px))',
					width: 161.5,
					height: 59,
					background: '#0549c2',
					borderRadius: '0 0 0 11px',
					border: 'none',
					boxShadow: 'inset 0 -6px 0 #043690',
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
					alignItems: 'center'
				}}>
					<div style={{
						fontSize: 14,
						fontWeight: 4000,
						color: '#9fccfe',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						lineHeight: '30px',
						letterSpacing: '-1px',
						WebkitTextStroke: '1px #032d77',
						transform: 'translateY(-2px)',
						marginBottom: -6
					}}>
						territory
					</div>
					<div style={{
						fontSize: 20,
						fontWeight: 400,
						color: '#fff',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						lineHeight: '28px',
						letterSpacing: '-1px',
						WebkitTextStroke: '1px #000',
						transform: 'translateY(-6px)'
					}}>
						south
					</div>
				</div>
				
				<div style={{
					position: 'absolute',
					top: '48.5%',
					left: '50%',
					transform: 'translate(calc(-50% + 81.1px), calc(-50% + 47px))',
					width: 161.5,
					height: 59,
					background: '#0549c2',
					borderRadius: '0 0 11px 0',
					border: 'none',
					boxShadow: 'inset 0 -6px 0 #043690',
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
					alignItems: 'center'
				}}>
					<div style={{
						fontSize: 14,
						fontWeight: 4000,
						color: '#9fccfe',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						lineHeight: '30px',
						letterSpacing: '-1px',
						WebkitTextStroke: '1px #032d77',
						transform: 'translateY(-2px)',
						marginBottom: -6
					}}>
						level
					</div>
					<div style={{
						fontSize: 20,
						fontWeight: 400,
						color: '#fff',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						lineHeight: '28px',
						letterSpacing: '-1px',
						WebkitTextStroke: '1px #000',
						transform: 'translateY(-6px)'
					}}>
						1
					</div>
				</div>
				
				{/* Кнопка 326x44 */}
				<button 
					style={{
						position: 'absolute',
						top: 238,
						left: 14,
						width: 326,
						height: 48,
						borderRadius: 10,
						border: '1px solid #000',
						background: '#5c8301',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						cursor: 'pointer',
						overflow: 'hidden',
						outline: 'none'
					}}
					onMouseDown={() => setIsButtonPressed(true)}
					onMouseUp={() => setIsButtonPressed(false)}
					onMouseLeave={() => setIsButtonPressed(false)}
					onClick={() => {
						console.log('Button clicked!');
					}}
				>
					{/* Эффект нажатия */}
					<div style={{
						position: 'absolute',
						top: isButtonPressed ? '0px' : '-6px',
						left: '-1px',
						width: '326px',
						height: '44px',
						borderRadius: '12px',
						border: 'none',
						background: 'linear-gradient(180deg, #cbfe58 0%, #9ee202 100%)',
						zIndex: 1,
						transition: 'top 0.1s ease-in-out'
					}} />
					
					{/* Текст "upgrade" */}
					<span style={{
						fontSize: 15,
						fontWeight: 200,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						lineHeight: '20px',
						letterSpacing: '-0.2px',
						color: '#fff',
						position: 'relative',
						zIndex: 2,
						textTransform: 'uppercase',
						textShadow: `
							-1px -1px 0 #000,
							1px -1px 0 #000,
							-1px 1px 0 #000,
							1px 1px 0 #000,
							0 -1px 0 #000,
							0 1px 0 #000,
							-1px 0 0 #000,
							1px 0 0 #000
						`
					}}>
						upgrade
					</span>
				</button>
			</div>
		</div>
	);
}