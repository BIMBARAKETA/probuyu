import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { useTranslation } from '../../../localization';
import background from '../../../assets/main_menu/menu_background.png';
import QnaButton from '../widgets/qna_button';
import VideoModal from './VideoModal';

interface HelpModalProps {
  onClose?: () => void;
}

export default function HelpModal({ onClose }: HelpModalProps): ReactElement {
  void onClose;
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  const [videoModalOpen, setVideoModalOpen] = React.useState(false);
  
  const helpCards = [
    { text: t('player_header/help/map_and_territory'), descriptionText: t('player_header/help/map_and_territory_description') },
    { text: t('player_header/help/capture_and_battle'), descriptionText: t('player_header/help/capture_and_battle_description') },
    { text: t('player_header/help/attack_and_defense'), descriptionText: t('player_header/help/attack_and_defense_description') },
    { text: t('player_header/help/what_is_gold'), descriptionText: t('player_header/help/what_is_gold_description') },
    { 
      text: t('player_header/help/how_to_get_gold'),
      descriptionText: t('player_header/help/how_to_get_gold_description'),
      variant: 'with_video' as const,
      videoButtonText: t('player_header/help/show_video'),
      onVideoClick: () => setVideoModalOpen(true),
    },
    { text: t('player_header/help/how_to_spend_gold'), descriptionText: t('player_header/help/how_to_spend_gold_description') },
    { text: t('player_header/help/xp_and_level'), descriptionText: t('player_header/help/xp_and_level_description') },
    { text: t('player_header/help/talents'), descriptionText: t('player_header/help/talents_description') },
    { text: t('player_header/help/economy_and_income'), descriptionText: t('player_header/help/economy_and_income_description') },
    { text: t('player_header/help/factions'), descriptionText: t('player_header/help/factions_description') },
  ];

  return (
    <>
      {/* Фоновый слой */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: colors.blue_dark_container,
        background: `url(${background}) repeat`,
        backgroundSize: 'auto',
        zIndex: 59,
      }} />

      {/* Main content container с закругленными углами */}
      <div style={{
        position: 'fixed',
        top: 'calc(122px + var(--safe-area-top))',
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        background: colors.blue_dark_container,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 60,
        overflow: 'hidden',
        borderRadius: '10px 10px 0 0',
      }}>
        <SubmenuHeader title={t('player_header/help')} />

        {/* CSS для скрытия scrollbar в скролл-панели */}
        <style>{`
          .help-scroll-panel::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Контентная скролл-панель */}
        <div 
          className="help-scroll-panel"
          style={{
            position: 'absolute',
            top: 64,
            left: 0,
            right: 0,
            bottom: 94, // место под нижний футер (60px) + фоновый блок (34px)
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 24,
            paddingBottom: 0,
          } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
        >
          {helpCards.map((card, idx) => (
            <div key={`${card.text}-${idx}`} style={{ marginTop: idx === 0 ? 0 : 8 }}>
              <QnaButton
                text={card.text}
                descriptionText={card.descriptionText}
                width={358}
                height={52}
                isRussian={isRussian}
                variant={card.variant ?? 'without_video'}
                videoButtonText={card.videoButtonText}
                onVideoClick={card.onVideoClick}
              />
            </div>
          ))}
        </div>
      </div>

      <VideoModal 
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
    </>
  );
}


