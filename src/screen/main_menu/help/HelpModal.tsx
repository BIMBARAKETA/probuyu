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
          {/* Кнопка "Что такое золото?" */}
          <QnaButton
            text={t('player_header/help/what_is_gold')}
            descriptionText={t('player_header/help/what_is_gold_description')}
            width={358}
            height={52}
            isRussian={isRussian}
            variant="without_video"
            onClick={() => {
              // TODO: Добавить логику открытия информации о золоте
              console.log('What is gold clicked');
            }}
          />

          {/* Кнопка "Как получить золото?" */}
          <div style={{ marginTop: 8 }}>
            <QnaButton
              text={t('player_header/help/how_to_get_gold')}
              descriptionText={t('player_header/help/how_to_get_gold_description')}
              width={358}
              height={52}
              isRussian={isRussian}
              variant="with_video"
              videoButtonText={t('player_header/help/show_video')}
              onClick={() => {
                // TODO: Добавить логику открытия информации о получении золота
                console.log('How to get gold clicked');
              }}
              onVideoClick={() => {
                setVideoModalOpen(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* Модалка с видео */}
      <VideoModal 
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
    </>
  );
}


