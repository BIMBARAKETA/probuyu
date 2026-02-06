import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { useTranslation } from '../../../localization';
import background from '../../../assets/main_menu/menu_background.png';
import QnaButton from '../widgets/qna_button';
import Button from '../../../shared/widgets/active_elements/Button';
// import workoutVideo from '../../../assets/video_helps/workout.mp4'; // TODO: add video file

interface HelpModalProps {
  onClose?: () => void;
}

export default function HelpModal({ onClose }: HelpModalProps): ReactElement {
  void onClose;
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  const [videoModalOpen, setVideoModalOpen] = React.useState(false);
  const [videoModalTitle, setVideoModalTitle] = React.useState('');
  const [videoUrl, setVideoUrl] = React.useState('');
  const [videoDescription, setVideoDescription] = React.useState('');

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
                setVideoModalTitle(t('player_header/help/how_to_get_gold'));
                setVideoUrl(''); // TODO: add video file
                setVideoDescription(t('player_header/help/how_to_get_gold_description'));
                setVideoModalOpen(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* Модалка с видео */}
      {videoModalOpen && (
        <>
          {/* Overlay */}
          <div 
            style={{ 
              position: 'fixed', 
              inset: 0, 
              background: colors.blackTransparent, 
              zIndex: 100 
            }} 
            onClick={() => setVideoModalOpen(false)}
          />

          {/* Модалка */}
          <div
            style={{
              position: 'fixed',
              top: 156,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 358,
              height: `calc(100vh - 156px - 88px)`,
              minHeight: 200,
              background: colors.blue_dark_container,
              color: colors.white,
              borderRadius: 20,
              padding: 16,
              border: `2px solid ${colors.black}`,
              boxSizing: 'border-box',
              zIndex: 101,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Заголовок */}
            {/* Контур (stroke) */}
            <h3 style={{
              margin: 0,
              transform: 'translate(-1px, 2px)',
              position: 'absolute',
              top: 16,
              left: 16,
              color: 'transparent',
              WebkitTextStroke: `2.5px ${colors.black}`,
              zIndex: 1,
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontWeight: 400,
              fontSize: isRussian ? 18 : 20,
              lineHeight: '28px',
            } as React.CSSProperties}>{videoModalTitle}</h3>
            
            {/* Заливка (fill) */}
            <h3 style={{
              margin: 0,
              transform: 'translate(-1px, 2px)',
              position: 'absolute',
              top: 16,
              left: 16,
              WebkitTextStroke: '0 transparent',
              textShadow: 'none',
              color: colors.white,
              zIndex: 2,
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontWeight: 400,
              fontSize: isRussian ? 18 : 20,
              lineHeight: '28px',
            } as React.CSSProperties}>{videoModalTitle}</h3>

            {/* Кнопка закрытия */}
            <Button
              text="X"
              top={14}
              right={14}
              width={36}
              height={36}
              onClick={() => setVideoModalOpen(false)}
              zIndex={10}
              palette="red"
            />

            {/* CSS для скрытия scrollbar */}
            <style>{`
              .video-modal-scroll-panel::-webkit-scrollbar {
                display: none;
              }
            `}</style>

            {/* Скроллпанель */}
            <div 
              className="video-modal-scroll-panel"
              style={{
                position: 'absolute',
                top: 60,
                left: 0,
                right: 0,
                bottom: 8,
                overflowY: 'auto',
                overflowX: 'hidden',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                paddingLeft: 16,
                paddingRight: 16,
                paddingTop: 0,
                paddingBottom: 0,
                boxSizing: 'border-box',
              } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
            >
            {/* Видео */}
            <div style={{
              position: 'relative',
              width: 326,
              height: 326,
              borderRadius: 8,
              overflow: 'hidden',
              marginBottom: 8,
            }}>
              <video 
                width="100%" 
                height="100%"
                autoPlay={true}
                loop
                muted
                playsInline
                style={{ 
                  display: 'block',
                  objectFit: 'contain',
                }}
              >
                <source src={videoUrl} type="video/mp4" />
                {t('player_header/help/video_not_supported')}
              </video>
              
              {/* Слой с внутренней тенью поверх видео */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                boxShadow: 'inset 0 0 32px rgba(0, 0, 0, 0.8)',
                borderRadius: 8,
                pointerEvents: 'none',
                zIndex: 10,
              }} />
            </div>

            {/* Описание */}
            <div style={{
              position: 'relative',
              width: 326,
            }}>
              {/* Контур текста (stroke) */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: 326,
                fontFamily: '"Bowlby One SC", cursive, sans-serif',
                fontWeight: 400,
                WebkitTextStroke: `1.5px ${colors.black}`,
                fontSize: '15px',
                lineHeight: '1.4',
                letterSpacing: '1px',
                wordWrap: 'break-word',
                whiteSpace: 'normal',
                color: 'transparent',
                zIndex: 1,
              }}>
                {videoDescription}
              </div>
              
              {/* Заливка текста (fill) */}
              <div style={{
                position: 'relative',
                width: 326,
                fontFamily: '"Bowlby One SC", cursive, sans-serif',
                fontWeight: 400,
                WebkitTextStroke: '0 transparent',
                textShadow: 'none',
                fontSize: '15px',
                lineHeight: '1.4',
                letterSpacing: '1px',
                wordWrap: 'break-word',
                whiteSpace: 'normal',
                color: colors.white,
                zIndex: 2,
              }}>
                {videoDescription}
              </div>
            </div>
          </div>
        </div>
      </>
      )}
    </>
  );
}


