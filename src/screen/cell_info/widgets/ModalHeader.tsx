import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../../core/text_styles';
import closeIcon from '../../../assets/tile-info/X.svg';

interface ModalHeaderProps {
  title: string;
  onClose: () => void;
}

export default function ModalHeader({ title, onClose }: ModalHeaderProps): ReactElement {
  return (
    <>
      <h3 style={{ 
        ...BoldTitle(),
        margin: 0,
        transform: 'translate(-1px, 2px)'
      } as React.CSSProperties}>
        {title}
      </h3>
      
      <img 
        src={closeIcon} 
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
    </>
  );
}

