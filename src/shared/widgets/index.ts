// Aggregated grouped exports
export * as containers from './containers';
export * as info from './info';
export * as status from './status';
export * as progress from './progress';

// Keep flat exports for backward compatibility (widgets without subfolders)
export { default as AttackAlert } from './AttackAlert';
export { default as ButtonMaskOverlay } from './ButtonMaskOverlay';
export { default as NotifyBanner } from './NotifyBanner';
export { default as RedButton } from './RedButton';
export { default as LightEffect } from './LightEffect';
export { default as ScrollPanel } from './ScrollPanel';
export { default as DonorCard } from './DonorCard';
export { default as Selector } from './Selector';

// Re-export from subfolders for backward compatibility
export { ModalContainer, ModalHeader, InnerContainerBlue, AdditionalBluePanel } from './containers';
export { TeamInfo, InfoBlock, SecondaryInfoText } from './info';
export { AttackTime, TimeWithBg, TopStatText } from './status';
export { ProgressBarHp, ProgressBar, GoalProgress } from './progress';
