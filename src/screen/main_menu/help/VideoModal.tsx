import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import CloseButton from '../../../shared/widgets/active_elements/Button';
import { useTranslation } from '../../../localization';
import SkipTutorialConfirm from './SkipTutorialConfirm';
import { Button } from '../../../shared/widgets';
import donationVideo from '../../../assets/video_helps/donation.mp4';
import bambooVideo from '../../../assets/video_helps/bamboo.mp4';

interface TutorialState {
  id: string;
  videoUrl: string;
  titleKey: string;
  descriptionKey: string;
}

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTutorialComplete?: () => Promise<void> | void;
}

interface ModalInstance {
  id: string;
  stateIndex: number;
  zIndex: number;
  translateX: string;
  opacity: number;
}

// Список состояний туториала
const TUTORIAL_STATES: TutorialState[] = [
  {
    id: 'attack',
    videoUrl: donationVideo,
    titleKey: 'player_header/help/capture_enemy_cell',
    descriptionKey: 'player_header/help/capture_enemy_cell_description',
  },
  {
    id: 'immunity',
    videoUrl: bambooVideo,
    titleKey: 'player_header/help/immunity_title',
    descriptionKey: 'player_header/help/immunity_description',
  },
];

export default function VideoModal({ 
  isOpen, 
  onClose,
  onTutorialComplete,
}: VideoModalProps): ReactElement | null {
  const { language } = useTranslation();
  const isRussian = language === 'ru';
  const { t } = useTranslation();
  const [isOpening, setIsOpening] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [currentStateIndex, setCurrentStateIndex] = useState(0);
  const [activeModals, setActiveModals] = useState<ModalInstance[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const isFirstState = currentStateIndex === 0;
  const isLastState = currentStateIndex === TUTORIAL_STATES.length - 1;

  useEffect(() => {
    if (isOpen) {
      // Сбрасываем состояние на первое при открытии
      setCurrentStateIndex(0);
      setActiveModals([{
        id: 'modal-0',
        stateIndex: 0,
        zIndex: 101,
        translateX: '0%',
        opacity: 1,
      }]);
      setIsOpening(true);
      
      // Запускаем анимацию появления
      const timer = setTimeout(() => {
        setIsOpening(false);
      }, 50);
      
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Функция для перехода к следующему состоянию с анимацией
  const handleNext = () => {
    if (isAnimating || isLastState) return;
    
    const nextIndex = currentStateIndex + 1;
    const currentModalId = activeModals[0]?.id;
    setIsAnimating(true);
    
    // Создаем новую модалку в начальном состоянии (в центре)
    const newModal: ModalInstance = {
      id: `modal-${nextIndex}`,
      stateIndex: nextIndex,
      zIndex: 100,
      translateX: '0%',
      opacity: 0,
    };
    
    setActiveModals(prev => [...prev, newModal]);
    
    // Небольшая задержка для гарантии что элемент отрендерен в DOM
    setTimeout(() => {
      // Этап 1: Новая модалка вправо + проявление, старая модалка влево
      setActiveModals(prev => prev.map(m => {
        if (m.id === newModal.id) {
          return { ...m, translateX: '50%', opacity: 1 };
        } else if (m.id === currentModalId) {
          return { ...m, translateX: '-50%' };
        }
        return m;
      }));
      
      // Этап 2: Смена z-index после завершения движения вправо
      setTimeout(() => {
        setActiveModals(prev => prev.map(m => 
          m.id === newModal.id 
            ? { ...m, zIndex: 102 }
            : m
        ));
        
        // Небольшая задержка для применения z-index
        setTimeout(() => {
          // Этап 3: Новая модалка влево в центр, старая модалка вправо + исчезает
          setActiveModals(prev => prev.map(m => {
            if (m.id === newModal.id) {
              return { ...m, translateX: '0%' };
            } else if (m.id === currentModalId) {
              return { ...m, translateX: '0%', opacity: 0 };
            }
            return m;
          }));
          
          // После завершения анимации убираем старые модалки
          setTimeout(() => {
            setActiveModals(prev => prev.filter(m => m.id === newModal.id));
            setCurrentStateIndex(nextIndex);
            setIsAnimating(false);
          }, 400); // 400ms для движения влево
        }, 50); // небольшая задержка для применения z-index
      }, 400); // 400ms для движения вправо
    }, 20); // задержка для рендера в DOM
  };

  // Функция для перехода к предыдущему состоянию с анимацией (инвертированной)
  const handleBack = () => {
    if (isAnimating || isFirstState) return;
    
    const prevIndex = currentStateIndex - 1;
    const currentModalId = activeModals[0]?.id;
    setIsAnimating(true);
    
    // Создаем модалку с предыдущим состоянием в начальном состоянии (в центре)
    const prevModal: ModalInstance = {
      id: `modal-${prevIndex}`,
      stateIndex: prevIndex,
      zIndex: 100,
      translateX: '0%',
      opacity: 0,
    };
    
    setActiveModals(prev => [...prev, prevModal]);
    
    // Небольшая задержка для гарантии что элемент отрендерен в DOM
    setTimeout(() => {
      // Этап 1: Новая модалка влево + проявление, старая модалка вправо
      setActiveModals(prev => prev.map(m => {
        if (m.id === prevModal.id) {
          return { ...m, translateX: '-50%', opacity: 1 };
        } else if (m.id === currentModalId) {
          return { ...m, translateX: '50%' };
        }
        return m;
      }));
      
      // Этап 2: Смена z-index после завершения движения влево
      setTimeout(() => {
        setActiveModals(prev => prev.map(m => 
          m.id === prevModal.id 
            ? { ...m, zIndex: 102 }
            : m
        ));
        
        // Небольшая задержка для применения z-index
        setTimeout(() => {
          // Этап 3: Новая модалка вправо в центр, старая модалка влево + исчезает
          setActiveModals(prev => prev.map(m => {
            if (m.id === prevModal.id) {
              return { ...m, translateX: '0%' };
            } else if (m.id === currentModalId) {
              return { ...m, translateX: '0%', opacity: 0 };
            }
            return m;
          }));
          
          // После завершения анимации убираем старые модалки
          setTimeout(() => {
            setActiveModals(prev => prev.filter(m => m.id === prevModal.id));
            setCurrentStateIndex(prevIndex);
            setIsAnimating(false);
          }, 400); // 400ms для движения вправо
        }, 50); // небольшая задержка для применения z-index
      }, 400); // 400ms для движения влево
    }, 20); // задержка для рендера в DOM
  };

  if (!isOpen) return null;

  // Определяем тип видео по расширению
  const getVideoType = (url: string): string => {
    const extension = url.toLowerCase().split('.').pop();
    switch (extension) {
      case 'mp4':
        return 'video/mp4';
      case 'mov':
        return 'video/quicktime';
      case 'webm':
        return 'video/webm';
      case 'ogg':
        return 'video/ogg';
      default:
        return 'video/mp4';
    }
  };

  // Рендеринг содержимого модалки для конкретного состояния
  const completeTutorialAndClose = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    try {
      await onTutorialComplete?.();
    } finally {
      setIsCompleting(false);
      onClose();
    }
  };

  const renderModalContent = (modal: ModalInstance) => {
    const state = TUTORIAL_STATES[modal.stateIndex];
    const isInitialModal = modal.stateIndex === 0 && activeModals.length === 1;
    
    return (
      <div
        key={modal.id}
        style={{
          position: 'absolute',
          left: '50%',
          transform: isInitialModal && isOpening
            ? 'translateX(-50%) scale(0.9)'
            : `translateX(calc(-50% + ${modal.translateX})) scale(1)`,
          width: 358,
          maxHeight: '100%',
          pointerEvents: 'auto',
          background: colors.blue_dark_container,
          color: colors.white,
          borderRadius: 20,
          padding: 16,
          border: `2px solid ${colors.black}`,
          boxSizing: 'border-box',
          zIndex: modal.zIndex,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          opacity: isInitialModal && isOpening ? 0 : modal.opacity,
          transition: isInitialModal && isOpening
            ? 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out'
            : 'transform 0.4s ease-in-out, opacity 0.4s ease-in-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Шапка с заголовком и кнопкой закрытия */}
        <div style={{
          position: 'relative',
          marginBottom: 16,
          flexShrink: 0,
        }}>
          {/* Невидимый заголовок для определения высоты */}
          <h3 style={{
            margin: 0,
            visibility: 'hidden',
            fontFamily: 'Bowlby One SC, cursive, sans-serif',
            fontWeight: 400,
            fontSize: isRussian ? 18 : 20,
            lineHeight: '28px',
            paddingRight: 50,
            wordWrap: 'break-word',
          }}>{t(state.titleKey)}</h3>

          {/* Контур (stroke) */}
          <h3 style={{
            margin: 0,
            transform: 'translate(-1px, 2px)',
            position: 'absolute',
            top: 0,
            left: 0,
            color: 'transparent',
            WebkitTextStroke: `2.5px ${colors.black}`,
            zIndex: 1,
            fontFamily: 'Bowlby One SC, cursive, sans-serif',
            fontWeight: 400,
            fontSize: isRussian ? 18 : 20,
            lineHeight: '28px',
            paddingRight: 50,
            wordWrap: 'break-word',
          }}>{t(state.titleKey)}</h3>
          
          {/* Заливка (fill) */}
          <h3 style={{
            margin: 0,
            transform: 'translate(-1px, 2px)',
            position: 'absolute',
            top: 0,
            left: 0,
            WebkitTextStroke: '0 transparent',
            textShadow: 'none',
            color: colors.white,
            zIndex: 2,
            fontFamily: 'Bowlby One SC, cursive, sans-serif',
            fontWeight: 400,
            fontSize: isRussian ? 18 : 20,
            lineHeight: '28px',
            paddingRight: 50,
            wordWrap: 'break-word',
          }}>{t(state.titleKey)}</h3>

          {/* Кнопка закрытия */}
          <div style={{ position: 'absolute', top: -2, right: -2 }}>
            <CloseButton
              text="X"
              width={36}
              height={36}
              onClick={() => setShowConfirmModal(true)}
              zIndex={10}
              palette="red"
            />
          </div>
        </div>

        {/* CSS для скрытия scrollbar */}
        <style>{`
          .video-modal-scroll-panel::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Контент с видео и описанием */}
        <div 
          className="video-modal-scroll-panel"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
        >
          {/* Пустой элемент для прижимания контента к низу */}
          <div style={{ flex: 1, minHeight: 0 }} />
          
          {/* Видео */}
          <div style={{
            position: 'relative',
            width: 326,
            height: 326,
            borderRadius: 8,
            overflow: 'hidden',
            marginBottom: 8,
            background: colors.black,
            flexShrink: 0,
          }}>
            {state.videoUrl ? (
              <>
                <video 
                  key={state.id}
                  width="100%" 
                  height="100%"
                  autoPlay={true}
                  loop
                  muted
                  playsInline
                  style={{ 
                    display: 'block',
                    objectFit: 'cover',
                    width: '100%',
                    height: '100%',
                  }}
                >
                  <source src={state.videoUrl} type={getVideoType(state.videoUrl)} />
                  {t('player_header/help/video_not_supported')}
                </video>
                
                {/* Слой с внутренней тенью поверх видео */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  boxShadow: 'inset 0 0 32px rgba(0, 0, 0, 0.8)',
                  pointerEvents: 'none',
                  zIndex: 10,
                }} />
              </>
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: colors.white,
                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                fontSize: 16,
                textAlign: 'center',
                padding: 20,
              }}>
                {t('player_header/help/video_not_supported')}
              </div>
            )}
          </div>

          {/* Описание */}
          <div style={{
            position: 'relative',
            width: 326,
            marginTop: 8,
          }}>
            {/* Контур текста (stroke) */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 2,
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
              {t(state.descriptionKey)}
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
              paddingLeft: 2,
            }}>
              {t(state.descriptionKey)}
            </div>
          </div>
        </div>

        {/* Кнопки навигации */}
        <div style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          marginTop: 16,
          flexShrink: 0,
        }}>
          {/* Кнопка "Назад" */}
          <div style={{ position: 'relative' }}>
            <Button
              text={t('player_header/help/back_button')}
              width={159}
              height={44}
              palette="blue"
              onClick={handleBack}
            />
            {/* Оверлей для первого состояния */}
            {isFirstState && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.5)',
                borderRadius: 8,
                cursor: 'not-allowed',
                zIndex: 10,
              }} />
            )}
          </div>
          
          {/* Кнопка "Дальше" */}
          <Button
            text={isLastState ? t('player_header/help/to_game_button') : t('player_header/help/next_button')}
            width={159}
            height={44}
            palette={isLastState ? 'red' : 'green'}
            onClick={() => {
              if (isLastState) {
                completeTutorialAndClose();
              } else {
                handleNext();
              }
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Overlay */}
      <div 
        style={{ 
          position: 'fixed', 
          inset: 0, 
          background: colors.blackTransparent,
          opacity: isOpening ? 0 : 1,
          transition: 'opacity 0.3s ease-in-out',
          zIndex: 100,
        }} 
        onClick={onClose}
      />

      {/* Контейнер с минимальными отступами для центрирования */}
      <div
        style={{
          position: 'fixed',
          top: 136,
          bottom: 106,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 101,
        }}
      >
        {/* Рендерим все активные модалки */}
        {activeModals.map(modal => renderModalContent(modal))}
      </div>

      {/* Субмодалка подтверждения */}
      {showConfirmModal && (
        <SkipTutorialConfirm
          onClose={() => setShowConfirmModal(false)}
          onConfirm={() => {
            void completeTutorialAndClose();
          }}
        />
      )}
    </>
  );
}
