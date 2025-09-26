import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';

interface ModalContainerTimeLeftProps {
  children: ReactNode;
  onClose: () => void;
  width?: number;
  height?: number;
}

export default function ModalContainer_TimeLeft({ 
  children, 
  onClose, 
  width = 358, 
  height = 302 
}: ModalContainerTimeLeftProps): ReactElement {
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
          background: colors.blue1, 
          color: colors.white, 
          borderRadius: 20, 
          width, 
          height, 
          padding: 16, 
          border: `2px solid ${colors.black}`, 
          position: 'relative',
          boxSizing: 'border-box' 
        }} 
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
