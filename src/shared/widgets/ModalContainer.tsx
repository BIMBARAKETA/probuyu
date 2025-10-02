import type { ReactElement, ReactNode } from 'react';
import { colors } from '../../core/app_colors';
import closeIcon from '../../assets/tile-info/X.svg';

interface ModalContainerProps {
  children: ReactNode;
  onClose: () => void;
  width?: number;
  height?: number;
  heightTransitionDuration?: number;
}

export default function ModalContainer({ 
  children, 
  onClose,
  width = 358,
  height = 302,
  heightTransitionDuration = 0
}: ModalContainerProps): ReactElement {
  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        background: colors.blackTransparent, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: 12, 
        zIndex: 40 
      }} 
      onClick={onClose}
    >
      <div 
        style={{ 
          background: colors.blue_dark_container, 
          color: colors.white, 
          borderRadius: 20, 
          width, 
          height, 
          padding: 16, 
          border: `2px solid ${colors.black}`, 
          position: 'relative',
          boxSizing: 'border-box',
          transition: heightTransitionDuration > 0 ? `height ${heightTransitionDuration}s ease-in-out` : 'none'
        }} 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Кнопка закрытия */}
        <img 
          src={closeIcon} 
          alt="Close" 
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 36,
            height: 36,
            cursor: 'pointer',
            zIndex: 10
          }}
          onClick={onClose}
        />
        
        {children}
      </div>
    </div>
  );
}
