// Aggregated grouped exports
export * as containers from './containers';
export * as info from './info';
export * as status from './status';
export * as progress from './progress';

// Keep flat exports for backward compatibility (widgets without subfolders)
export { default as AttackAlert } from './AttackAlert';
export { default as ButtonMaskOverlay } from './ButtonMaskOverlay';
export { default as NotifyBanner } from './active_elements/NotifyBanner';
export { default as Button } from './active_elements/Button';
export { default as LightEffect } from './LightEffect';
export { default as ScrollPanel } from './active_elements/ScrollPanel';
export { default as DonorCard } from './DonorCard';
export { default as RankBadge } from './RankBadge';
export type { RankBadgeType } from './RankBadge';
export { default as Selector } from './active_elements/Selector';
export { default as MemberCardContainer } from './MemberCardContainer';
export { default as NavigationBar } from './NavigationBar';
export { default as UserProfileHeader, currencyIcons } from './UserProfileHeader';
export { BoostCard } from './BoostCard';
export { default as TabSwitcher } from './TabSwitcher';

// Re-export from subfolders for backward compatibility
export { ModalContainer, ModalHeader, InnerContainerBlue, AdditionalBluePanel } from './containers';
export { TeamInfo, InfoBlock, SecondaryInfoText } from './info';
export { AttackTime, TimeWithBg, TopStatText } from './status';
export { ProgressBarHp, ProgressBar, GoalProgress } from './progress';
