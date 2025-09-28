import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../core/text_styles';

interface ModalHeaderProps {
  title: string;
}

export default function ModalHeader({ title }: ModalHeaderProps): ReactElement {
  return (
    <h3 style={{ 
      ...BoldTitle(),
      margin: 0,
      transform: 'translate(-1px, 2px)'
    } as React.CSSProperties}>
      {title}
    </h3>
  );
}

