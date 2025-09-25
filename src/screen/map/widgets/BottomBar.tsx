import type { ReactElement, RefObject } from 'react';
import { useState } from 'react';

// Подключаем шрифт напрямую
const fontStyle = `
  @font-face {
    font-family: 'Bowlby One SC';
    src: url('/fonts/BowlbyOneSC-Regular.ttf') format('truetype');
    font-weight: 400;
    font-style: normal;
  }
  
  .mode-switcher {
    position: relative;
    background: #14396f;
    border: 1px solid #000;
    border-radius: 12px;
    width: 209px;
    height: 44px;
  }
  
  .mode-background {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 97px;
    height: 36px;
    background: linear-gradient(180deg, #0078FD 25%, #014ACB 100%);
    border-radius: 12px;
    box-shadow: inset 0 -4px 0 rgba(3,58,152,1);
    border: 1px solid #000;
    transition: transform 0.3s ease-in-out;
  }
  
  .mode-background.defence {
    transform: translateX(104px);
  }
  
  .mode-button {
    position: absolute;
    top: 4px;
    left: 5px;
    width: 97px;
    height: 36px;
    border: none;
    background: transparent;
    color: #fff;
    font-family: 'Bowlby One SC', cursive, sans-serif;
    font-size: 14px;
    font-weight: 400;
    display: flex;
    align-items: center;
    justify-content: center;
    outline: none;
    cursor: pointer;
    z-index: 2;
  }
  
  .mode-button.defence {
    right: 1px;
    left: auto;
    width: 104px;
  }
  
  .green-button {
    position: relative;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    border: 1px solid #000;
    background: #5c8301;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    overflow: hidden;
  }
  
  .green-button::after {
    content: '';
    position: absolute;
    top: -6px;
    left: -1px;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    border: none;
    background: linear-gradient(180deg, #cbfe58 0%, #9ee202 100%);
    z-index: 1;
    transition: top 0.1s ease-in-out;
  }
  
  .green-button.pressed::after {
    top: 0px;
  }
  
`;

// Добавляем стиль в head
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = fontStyle;
  document.head.appendChild(style);
}

export default function BottomBar({ mode, setMode, onOpenClans, menuRef, onToggleMenu }: { mode: 'attack' | 'defence'; setMode: (m: 'attack' | 'defence') => void; onOpenClans: () => void; menuRef: RefObject<HTMLDivElement | null>; onToggleMenu: () => void }): ReactElement {
	const [isGreenButtonPressed, setIsGreenButtonPressed] = useState(false);
	const [isSecondGreenButtonPressed, setIsSecondGreenButtonPressed] = useState(false);
	
	return (
		<div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20, display: 'flex', flexDirection: 'column' }}>
			<div style={{ background: '#0e254d', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.25)', padding: '12px 16px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, borderRadius: '10px 10px 0 0' }}>
				<div className="mode-switcher">
					<div className={`mode-background ${mode === 'defence' ? 'defence' : ''}`} />
					<button onClick={() => setMode('attack')} className="mode-button">Attack</button>
					<button onClick={() => setMode('defence')} className="mode-button defence">Defence</button>
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<button 
						className={`green-button ${isGreenButtonPressed ? 'pressed' : ''}`}
						aria-label="Green Button"
						onClick={onOpenClans}
						onMouseDown={() => setIsGreenButtonPressed(true)}
						onMouseUp={() => setIsGreenButtonPressed(false)}
						onMouseLeave={() => setIsGreenButtonPressed(false)}
					>
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto', position: 'relative', zIndex: 2, transform: 'translateY(-2px)' }}>
							<g filter="url(#filter0_d_325_16173)">
								<path d="M11.9999 2.25C10.3166 2.24963 8.66188 2.68508 7.19679 3.51396C5.7317 4.34285 4.50616 5.53692 3.63947 6.97997C2.77277 8.42301 2.29444 10.0659 2.25104 11.7486C2.20764 13.4314 2.60065 15.0967 3.39181 16.5825L2.32774 19.7747C2.2396 20.039 2.22681 20.3226 2.2908 20.5938C2.35479 20.8649 2.49304 21.1129 2.69004 21.3099C2.88704 21.5069 3.13502 21.6451 3.40618 21.7091C3.67733 21.7731 3.96095 21.7603 4.22524 21.6722L7.41743 20.6081C8.72503 21.3036 10.1739 21.6921 11.654 21.744C13.1342 21.7959 14.6067 21.51 15.9598 20.9079C17.3129 20.3057 18.5111 19.4033 19.4634 18.269C20.4156 17.1346 21.097 15.7983 21.4557 14.3613C21.8144 12.9244 21.841 11.4246 21.5335 9.97578C21.226 8.52701 20.5925 7.16732 19.6811 5.99992C18.7697 4.83253 17.6043 3.88811 16.2733 3.23836C14.9424 2.58861 13.481 2.25061 11.9999 2.25ZM7.87493 13.125C7.65243 13.125 7.43492 13.059 7.24991 12.9354C7.06491 12.8118 6.92071 12.6361 6.83557 12.4305C6.75042 12.225 6.72814 11.9988 6.77155 11.7805C6.81496 11.5623 6.9221 11.3618 7.07944 11.2045C7.23677 11.0472 7.43723 10.94 7.65545 10.8966C7.87368 10.8532 8.09988 10.8755 8.30545 10.9606C8.51102 11.0458 8.68672 11.19 8.81033 11.375C8.93395 11.56 8.99993 11.7775 8.99993 12C8.99993 12.2984 8.8814 12.5845 8.67043 12.7955C8.45945 13.0065 8.1733 13.125 7.87493 13.125ZM11.9999 13.125C11.7774 13.125 11.5599 13.059 11.3749 12.9354C11.1899 12.8118 11.0457 12.6361 10.9606 12.4305C10.8754 12.225 10.8531 11.9988 10.8965 11.7805C10.94 11.5623 11.0471 11.3618 11.2044 11.2045C11.3618 11.0472 11.5622 10.94 11.7805 10.8966C11.9987 10.8532 12.2249 10.8755 12.4304 10.9606C12.636 11.0458 12.8117 11.19 12.9353 11.375C13.059 11.56 13.1249 11.7775 13.1249 12C13.1249 12.2984 13.0064 12.5845 12.7954 12.7955C12.5844 13.0065 12.2983 13.125 11.9999 13.125ZM16.1249 13.125C15.9024 13.125 15.6849 13.059 15.4999 12.9354C15.3149 12.8118 15.1707 12.6361 15.0856 12.4305C15.0004 12.225 14.9781 11.9988 15.0215 11.7805C15.065 11.5623 15.1721 11.3618 15.3294 11.2045C15.4868 11.0472 15.6872 10.94 15.9055 10.8966C16.1237 10.8532 16.3499 10.8755 16.5554 10.9606C16.761 11.0458 16.9367 11.19 17.0603 11.375C17.184 11.56 17.2499 11.7775 17.2499 12C17.2499 12.2984 17.1314 12.5845 16.9204 12.7955C16.7094 13.0065 16.4233 13.125 16.1249 13.125Z" fill="white"/>
								<path d="M11.9998 1.75C13.5568 1.75064 15.0938 2.10599 16.4929 2.78906C17.892 3.47213 19.1168 4.46519 20.075 5.69238C20.9733 6.84302 21.6148 8.17127 21.9578 9.58789L22.0222 9.87207L22.0789 10.1582C22.3407 11.5919 22.2947 13.0662 21.9412 14.4824C21.5641 15.9931 20.8475 17.3983 19.8464 18.5908C18.8454 19.7832 17.5853 20.7313 16.1628 21.3643C14.7403 21.9972 13.1925 22.2987 11.6365 22.2441C10.1527 22.1921 8.69942 21.8169 7.37573 21.1484L4.38354 22.1465C4.03125 22.264 3.6532 22.2806 3.29175 22.1953C2.93021 22.11 2.59934 21.9258 2.33667 21.6631C2.07415 21.4005 1.8898 21.0703 1.80444 20.709C1.71912 20.3474 1.73575 19.9686 1.85327 19.6162L2.85132 16.623C2.0869 15.1107 1.70698 13.4316 1.75073 11.7354C1.79642 9.96649 2.29967 8.23956 3.21069 6.72266C4.12183 5.20561 5.4107 3.95049 6.95093 3.0791C8.49104 2.2078 10.2303 1.74966 11.9998 1.75ZM7.75269 11.3867C7.63173 11.4108 7.52064 11.4705 7.43335 11.5576C7.34595 11.645 7.2856 11.7567 7.26147 11.8779C7.23736 11.9992 7.2503 12.1251 7.29761 12.2393C7.34492 12.3534 7.42533 12.4509 7.52808 12.5195C7.63077 12.5881 7.75128 12.625 7.87476 12.625C8.04047 12.625 8.19994 12.5595 8.31714 12.4424C8.43435 12.3252 8.49976 12.1658 8.49976 12C8.49976 11.8764 8.46296 11.7551 8.39429 11.6523C8.32563 11.5498 8.22805 11.4701 8.11401 11.4229C7.99981 11.3755 7.87393 11.3626 7.75269 11.3867ZM11.8777 11.3867C11.7567 11.4108 11.6456 11.4705 11.5583 11.5576C11.471 11.645 11.4106 11.7567 11.3865 11.8779C11.3624 11.9992 11.3753 12.1251 11.4226 12.2393C11.4699 12.3534 11.5503 12.4509 11.6531 12.5195C11.7558 12.5881 11.8763 12.625 11.9998 12.625C12.1655 12.625 12.3249 12.5595 12.4421 12.4424C12.5593 12.3252 12.6248 12.1658 12.6248 12C12.6248 11.8764 12.588 11.7551 12.5193 11.6523C12.4506 11.5498 12.353 11.4701 12.239 11.4229C12.1248 11.3755 11.9989 11.3626 11.8777 11.3867ZM16.0027 11.3867C15.8817 11.4108 15.7706 11.4705 15.6833 11.5576C15.596 11.645 15.5356 11.7567 15.5115 11.8779C15.4874 11.9992 15.5003 12.1251 15.5476 12.2393C15.5949 12.3534 15.6753 12.4509 15.7781 12.5195C15.8808 12.5881 16.0013 12.625 16.1248 12.625C16.2905 12.625 16.4499 12.5595 16.5671 12.4424C16.6843 12.3252 16.7498 12.1658 16.7498 12C16.7498 11.8764 16.713 11.7551 16.6443 11.6523C16.5756 11.5498 16.478 11.4701 16.364 11.4229C16.2498 11.3755 16.1239 11.3626 16.0027 11.3867Z" stroke="black"/>
							</g>
							<defs>
								<filter id="filter0_d_325_16173" x="1.2478" y="1.25" width="21.498" height="22.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
									<feFlood floodOpacity="0" result="BackgroundImageFix"/>
									<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
									<feOffset dy="1"/>
									<feComposite in2="hardAlpha" operator="out"/>
									<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/>
									<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_325_16173"/>
									<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_325_16173" result="shape"/>
								</filter>
							</defs>
						</svg>
					</button>
					<div ref={menuRef} style={{ position: 'relative' }}>
						<button 
							className={`green-button ${isSecondGreenButtonPressed ? 'pressed' : ''}`}
							aria-label="Green Button"
							onClick={onToggleMenu}
							onMouseDown={() => setIsSecondGreenButtonPressed(true)}
							onMouseUp={() => setIsSecondGreenButtonPressed(false)}
							onMouseLeave={() => setIsSecondGreenButtonPressed(false)}
						>
							<svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto', position: 'relative', zIndex: 2, transform: 'translateY(-2px)' }}>
								<g filter="url(#filter0_d_325_16179)">
									<mask id="path-1-outside-1_325_16179" maskUnits="userSpaceOnUse" x="2.75122" y="0.5" width="19" height="23" fill="black">
										<rect fill="white" x="2.75122" y="0.5" width="19" height="23"/>
										<path fillRule="evenodd" clipRule="evenodd" d="M7.50009 6C7.50009 3.51472 9.51481 1.5 12.0001 1.5C14.4854 1.5 16.5001 3.51472 16.5001 6C16.5001 8.48528 14.4854 10.5 12.0001 10.5C9.51481 10.5 7.50009 8.48528 7.50009 6Z"/>
										<path fillRule="evenodd" clipRule="evenodd" d="M3.75133 20.1053C3.82867 15.6156 7.49207 12 12.0001 12C16.5082 12 20.1717 15.6157 20.2488 20.1056C20.254 20.4034 20.0824 20.676 19.8117 20.8002C17.4328 21.8918 14.7866 22.5 12.0004 22.5C9.21395 22.5 6.56752 21.8917 4.18841 20.7999C3.91774 20.6757 3.7462 20.4031 3.75133 20.1053Z"/>
									</mask>
									<path fillRule="evenodd" clipRule="evenodd" d="M7.50009 6C7.50009 3.51472 9.51481 1.5 12.0001 1.5C14.4854 1.5 16.5001 3.51472 16.5001 6C16.5001 8.48528 14.4854 10.5 12.0001 10.5C9.51481 10.5 7.50009 8.48528 7.50009 6Z" fill="white"/>
									<path fillRule="evenodd" clipRule="evenodd" d="M3.75133 20.1053C3.82867 15.6156 7.49207 12 12.0001 12C16.5082 12 20.1717 15.6157 20.2488 20.1056C20.254 20.4034 20.0824 20.676 19.8117 20.8002C17.4328 21.8918 14.7866 22.5 12.0004 22.5C9.21395 22.5 6.56752 21.8917 4.18841 20.7999C3.91774 20.6757 3.7462 20.4031 3.75133 20.1053Z" fill="white"/>
									<path d="M3.75133 20.1053L4.75118 20.1226L3.75133 20.1053ZM20.2488 20.1056L21.2487 20.0885V20.0885L20.2488 20.1056ZM19.8117 20.8002L20.2288 21.7091V21.7091L19.8117 20.8002ZM4.18841 20.7999L3.77132 21.7088H3.77132L4.18841 20.7999ZM12.0001 1.5V0.5C8.96252 0.5 6.50009 2.96243 6.50009 6H7.50009H8.50009C8.50009 4.067 10.0671 2.5 12.0001 2.5V1.5ZM16.5001 6H17.5001C17.5001 2.96243 15.0377 0.5 12.0001 0.5V1.5V2.5C13.9331 2.5 15.5001 4.067 15.5001 6H16.5001ZM12.0001 10.5V11.5C15.0377 11.5 17.5001 9.03757 17.5001 6H16.5001H15.5001C15.5001 7.933 13.9331 9.5 12.0001 9.5V10.5ZM7.50009 6H6.50009C6.50009 9.03757 8.96252 11.5 12.0001 11.5V10.5V9.5C10.0671 9.5 8.50009 7.933 8.50009 6H7.50009ZM12.0001 12V11C6.94553 11 2.8382 15.0538 2.75148 20.0881L3.75133 20.1053L4.75118 20.1226C4.81914 16.1773 8.03861 13 12.0001 13V12ZM20.2488 20.1056L21.2487 20.0885C21.1622 15.054 17.0548 11 12.0001 11V12V13C15.9617 13 19.1812 16.1775 19.249 20.1228L20.2488 20.1056ZM19.8117 20.8002L20.2288 21.7091C20.8604 21.4193 21.2606 20.7833 21.2487 20.0885L20.2488 20.1056L19.249 20.1228C19.2473 20.0236 19.3045 19.9327 19.3947 19.8913L19.8117 20.8002ZM12.0004 22.5V23.5C14.9334 23.5 17.7217 22.8595 20.2288 21.7091L19.8117 20.8002L19.3947 19.8913C17.1439 20.9241 14.6398 21.5 12.0004 21.5V22.5ZM4.18841 20.7999L3.77132 21.7088C6.27864 22.8594 9.0671 23.5 12.0004 23.5V22.5V21.5C9.3608 21.5 6.8564 20.924 4.60549 19.891L4.18841 20.7999ZM3.75133 20.1053L2.75148 20.0881C2.73951 20.7829 3.13976 21.4189 3.77132 21.7088L4.18841 20.7999L4.60549 19.891C4.69572 19.9324 4.75289 20.0233 4.75118 20.1226L3.75133 20.1053Z" fill="black" mask="url(#path-1-outside-1_325_16179)"/>
								</g>
								<defs>
									<filter id="filter0_d_325_16179" x="2.75122" y="0.5" width="18.4978" height="24" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
										<feFlood floodOpacity="0" result="BackgroundImageFix"/>
										<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
										<feOffset dy="1"/>
										<feComposite in2="hardAlpha" operator="out"/>
										<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/>
										<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_325_16179"/>
										<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_325_16179" result="shape"/>
									</filter>
								</defs>
							</svg>
						</button>
					</div>
				</div>
			</div>
			<div style={{ height: 34, display: 'grid', placeItems: 'center' }}>
				<div style={{ width: 140, height: 5, borderRadius: 2.5, background: '#fff' }} />
			</div>
		</div>
	);
}
