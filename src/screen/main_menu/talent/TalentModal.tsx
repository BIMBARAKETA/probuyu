import type { ReactElement } from 'react';
import React from 'react';
import { createPortal } from 'react-dom';
import { fetchUserProfile, fetchLevelProgression, distributeTalentPoints, fetchTalentPointsStatus, type LevelProgressionItem, type UserProfile } from '../../../api/game';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { ModalContainer, ContentContainer } from '../../../shared/widgets/containers';
import Button from '../../../shared/widgets/active_elements/Button';
import ButtonMaskOverlay from '../../../shared/widgets/ButtonMaskOverlay';
import { NotifyBanner } from '../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';
import background from '../../../assets/main_menu/menu_background.png';
import { tokenManager } from '../../../mock/tokens';
import { useTranslation } from '../../../localization';
import { getStableLayoutHeightPx } from '../../../utils/stableLayoutViewport';

interface TalentModalProps {
  onClose?: () => void;
}


function ConfirmDistributeModal({
  onClose,
  onConfirm,
  getBody,
}: {
  onClose: () => void;
  onConfirm: (body: { attack: number; defense: number }) => void;
  getBody: () => { attack: number; defense: number };
}): ReactElement {
  const { t } = useTranslation();
  const lines = [
    t('player_header/talent/redistribute_text_1'),
    t('player_header/talent/redistribute_text_2'),
  ];
  return (
    <ModalContainer width={358} height={174} title={t('player_header/talent/distribute_points')} onClose={onClose} showCloseButton={false} animateAppear>
      <div style={{ position: 'absolute', top: 60, left: 16 }}>
        {lines.map((text, i) => (
          <div key={i} style={{ position: 'relative', height: 24, marginBottom: -6 }}>
            <div style={{ ...MediumValueTextStroke(), fontSize: 14, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' } as React.CSSProperties}>{text}</div>
            <div style={{ ...MediumValueTextFill(), fontSize: 14, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' } as React.CSSProperties}>{text}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
        <Button text={t('player_header/talent/cancel')} width={159} height={44} palette="blue" onClick={onClose} />
      </div>
      <div style={{ position: 'absolute', bottom: 16, right: 16 }}>
        <Button text={t('player_header/talent/apply')} width={159} height={44} palette="green" onClick={() => onConfirm(getBody())} />
      </div>
    </ModalContainer>
  );
}

// Функция для рендеринга группы элементов (3 текста + линия)
function renderLevelGroup(
  levelText: string,
  xpText: string,
  pointsText: string,
  groupTop: number,
  lineTop: number
): ReactElement {
  return (
    <>
      {/* Текст уровня - контур (черный) */}
      <div style={{
        ...MediumValueTextStroke(),
        position: 'absolute',
        top: groupTop,
        left: 8,
        fontSize: 14,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {levelText}
      </div>
      {/* Текст уровня - заливка (белый) */}
      <div style={{
        ...MediumValueTextFill(),
        position: 'absolute',
        top: groupTop,
        left: 8,
        fontSize: 14,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {levelText}
      </div>

      {/* Текст XP - контур (черный) */}
      <div style={{
        ...MediumValueTextStroke(),
        position: 'absolute',
        top: groupTop,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 14,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {xpText}
      </div>
      {/* Текст XP - заливка (белый) */}
      <div style={{
        ...MediumValueTextFill(),
        position: 'absolute',
        top: groupTop,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 14,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {xpText}
      </div>

      {/* Текст points - контур (черный) */}
      <div style={{
        ...MediumValueTextStroke(),
        position: 'absolute',
        top: groupTop,
        right: 8,
        fontSize: 14,
        whiteSpace: 'nowrap',
        textAlign: 'right',
      } as React.CSSProperties}>
        {pointsText}
      </div>
      {/* Текст points - заливка (белый) */}
      <div style={{
        ...MediumValueTextFill(),
        position: 'absolute',
        top: groupTop,
        right: 8,
        fontSize: 14,
        whiteSpace: 'nowrap',
        textAlign: 'right',
      } as React.CSSProperties}>
        {pointsText}
      </div>

      {/* Горизонтальная линия */}
      <div
        style={{
          position: 'absolute',
          top: lineTop,
          left: 8,
          width: 342,
          height: 0,
          borderTop: `1px solid ${colors.blue_light_bright_container}`,
          transform: 'translateZ(0)',
        }}
      />
    </>
  );
}

export default function TalentModal({ onClose }: TalentModalProps): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  const [attack, setAttack] = React.useState(0);
  const [defence, setDefence] = React.useState(0);
  const [initialAttack, setInitialAttack] = React.useState(0);
  const [initialDefence, setInitialDefence] = React.useState(0);
  const [levelItems, setLevelItems] = React.useState<LevelProgressionItem[]>([]);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [_levelCardHeight, setLevelCardHeight] = React.useState<number>(300);
  const [nextChangeTimeMs, setNextChangeTimeMs] = React.useState<number | null>(null);
  const [nowMs, setNowMs] = React.useState<number>(Date.now());
  const [showLockedNotification, setShowLockedNotification] = React.useState(false);
  
  // Позиции кругов на прогрессбарах (в пикселях от начала прогрессбара)
  const PROGRESS_BAR_LEFT = 12;
  const PROGRESS_BAR_RIGHT = 12; // позиция текста справа
  const PROGRESS_BAR_GAP = 8; // отступ между прогрессбаром и текстом
  const CIRCLE_RADIUS = 9; // половина от 18px
  const INITIAL_PROGRESS_BAR_WIDTH = 270; // начальная ширина прогрессбара
  
  // Refs для измерения ширины текста
  const attackTextRef = React.useRef<HTMLDivElement>(null);
  const defenceTextRef = React.useRef<HTMLDivElement>(null);
  const attackBarRef = React.useRef<HTMLDivElement>(null);
  const defenceBarRef = React.useRef<HTMLDivElement>(null);
  
  // Динамическая ширина прогрессбаров
  const [attackProgressBarWidth, setAttackProgressBarWidth] = React.useState(INITIAL_PROGRESS_BAR_WIDTH);
  const [defenceProgressBarWidth, setDefenceProgressBarWidth] = React.useState(INITIAL_PROGRESS_BAR_WIDTH);
  
  const [attackCirclePos, setAttackCirclePos] = React.useState(INITIAL_PROGRESS_BAR_WIDTH / 2); // позиция от начала прогрессбара (по умолчанию 50%)
  const [defenceCirclePos, setDefenceCirclePos] = React.useState(INITIAL_PROGRESS_BAR_WIDTH / 2); // автоматически синхронизируется с attack (сумма всегда 100%)
  
  // Вычисляем totalPoints из профиля: attack + defense + talent_points
  const totalPoints = React.useMemo(() => {
    if (!profile) return 0;
    const attackVal = profile.attack ?? 0;
    const defenseVal = profile.defense ?? 0;
    const talentPointsVal = profile.talent_points ?? 0;
    return attackVal + defenseVal + talentPointsVal;
  }, [profile]);
  
  const [isDraggingAttack, setIsDraggingAttack] = React.useState(false);
  const [isDraggingDefence, setIsDraggingDefence] = React.useState(false);
  const [dragStartX, setDragStartX] = React.useState(0);
  const [dragStartPos, setDragStartPos] = React.useState(0);
  const [_hasProgressChanged, setHasProgressChanged] = React.useState(false); // флаг изменения прогрессбара

  // Локальный эффект для будущей логики закрытия (пока ничего не делает)
  React.useEffect(() => {
    void onClose;
  }, [onClose]);
  
  // Проверяем, изменились ли значения относительно начальных
  const isSaveDisabled = React.useMemo(() => {
    return attack === initialAttack && defence === initialDefence;
  }, [attack, defence, initialAttack, initialDefence]);
  const isLocked = React.useMemo(() => {
    if (!nextChangeTimeMs) return false;
    return nowMs < nextChangeTimeMs;
  }, [nowMs, nextChangeTimeMs]);
  const isSaveButtonDisabled = isSaveDisabled || isLocked;
  
  // Вычисляем оставшееся время до разблокировки
  const timeUntilUnlock = React.useMemo(() => {
    if (!nextChangeTimeMs || !isLocked) return null;
    const remainingMs = nextChangeTimeMs - nowMs;
    if (remainingMs <= 0) return null;
    
    const totalSeconds = Math.floor(remainingMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }, [nowMs, nextChangeTimeMs, isLocked]);
  
  // Используем значения attack и defence напрямую для отображения
  const attackValue = attack;
  const defenceValue = defence;
  
  // Вычисляем количество символов в текстах
  const attackTextLength = String(attackValue).length;
  const defenceTextLength = String(defenceValue).length;
  
  // Вычисление динамической ширины прогрессбаров на основе ширины текста
  React.useEffect(() => {
    const updateProgressBarWidths = () => {
      if (attackTextRef.current && defenceTextRef.current) {
        // const attackTextWidth = attackTextRef.current.offsetWidth;
        // const defenceTextWidth = defenceTextRef.current.offsetWidth;
        const containerWidth = 358; // ширина контейнера
        
        // Вычисляем доступную ширину для каждого прогрессбара
        // const attackAvailableWidth = containerWidth - PROGRESS_BAR_LEFT - PROGRESS_BAR_RIGHT - PROGRESS_BAR_GAP - attackTextWidth;
        // const defenceAvailableWidth = containerWidth - PROGRESS_BAR_LEFT - PROGRESS_BAR_RIGHT - PROGRESS_BAR_GAP - defenceTextWidth;
        const attackAvailableWidth = containerWidth - PROGRESS_BAR_LEFT - PROGRESS_BAR_RIGHT - PROGRESS_BAR_GAP - 50
        const defenceAvailableWidth = containerWidth - PROGRESS_BAR_LEFT - PROGRESS_BAR_RIGHT - PROGRESS_BAR_GAP - 50
        const newAttackWidth = Math.max(100, attackAvailableWidth);
        const newDefenceWidth = Math.max(100, defenceAvailableWidth);
        
        // Обновляем только если значения изменились
        if (Math.abs(newAttackWidth - attackProgressBarWidth) > 0.5) {
          setAttackProgressBarWidth(newAttackWidth);
        }
        if (Math.abs(newDefenceWidth - defenceProgressBarWidth) > 0.5) {
          setDefenceProgressBarWidth(newDefenceWidth);
        }
      }
    };
    
    // Используем requestAnimationFrame для более точного измерения после рендера
    const rafId = requestAnimationFrame(() => {
      updateProgressBarWidths();
    });
    
    return () => cancelAnimationFrame(rafId);
  }, [attackTextLength, defenceTextLength, totalPoints]); // Обновляем только при изменении количества символов
  
  // Синхронизация позиций кругов при изменении ширины прогрессбаров
  React.useEffect(() => {
    // Пропускаем синхронизацию при начальной инициализации или если ширина еще не установлена
    if (attackProgressBarWidth === INITIAL_PROGRESS_BAR_WIDTH && defenceProgressBarWidth === INITIAL_PROGRESS_BAR_WIDTH) {
      return;
    }
    
    const attackMinPos = CIRCLE_RADIUS;
    const attackMaxPos = attackProgressBarWidth - CIRCLE_RADIUS;
    const defenceMinPos = CIRCLE_RADIUS;
    const defenceMaxPos = defenceProgressBarWidth - CIRCLE_RADIUS;
    
    // Проверяем, что диапазоны валидны
    if (attackMaxPos <= attackMinPos || defenceMaxPos <= defenceMinPos) {
      return;
    }
    
    // Ограничиваем текущие позиции допустимыми границами
    const currentAttackPos = Math.max(attackMinPos, Math.min(attackMaxPos, attackCirclePos));
    const currentDefencePos = Math.max(defenceMinPos, Math.min(defenceMaxPos, defenceCirclePos));
    
    // Вычисляем проценты от доступного диапазона
    const attackRange = attackMaxPos - attackMinPos;
    const defenceRange = defenceMaxPos - defenceMinPos;
    const attackPercent = (currentAttackPos - attackMinPos) / attackRange;
    const defencePercent = (currentDefencePos - defenceMinPos) / defenceRange;
    
    // Нормализуем до 100%
    const totalPercent = attackPercent + defencePercent;
    if (totalPercent > 0.01) { // избегаем деления на ноль
      const normalizedAttackPercent = attackPercent / totalPercent;
      const normalizedDefencePercent = defencePercent / totalPercent;
      
      const newAttackPos = attackMinPos + normalizedAttackPercent * attackRange;
      const newDefencePos = defenceMinPos + normalizedDefencePercent * defenceRange;
      
      // Обновляем только если позиции существенно изменились
      if (Math.abs(newAttackPos - attackCirclePos) > 0.5) {
        setAttackCirclePos(newAttackPos);
      }
      if (Math.abs(newDefencePos - defenceCirclePos) > 0.5) {
        setDefenceCirclePos(newDefencePos);
      }
    }
  }, [attackProgressBarWidth, defenceProgressBarWidth]);

  const loadProfile = React.useCallback((signal: AbortSignal) => {
    fetchUserProfile(signal)
      .then((profile) => {
        setProfile(profile);
        if (typeof profile.attack === 'number') {
          const a = Math.max(0, profile.attack);
          setAttack(a);
          setInitialAttack(a);
        }
        if (typeof profile.defense === 'number') {
          const d = Math.max(0, profile.defense);
          setDefence(d);
          setInitialDefence(d);
        }
      })
      .catch(() => {});
  }, []);

  // Тикер текущего времени для блокировки до next_change_time
  React.useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Синхронизация позиций кругов с реальными значениями attack и defense
  // Выполняется только когда не происходит перетаскивание
  React.useEffect(() => {
    if (isDraggingAttack || isDraggingDefence || totalPoints === 0 || attackProgressBarWidth === INITIAL_PROGRESS_BAR_WIDTH) {
      return;
    }

    const attackMinPos = CIRCLE_RADIUS;
    const attackMaxPos = attackProgressBarWidth - CIRCLE_RADIUS;
    const defenceMinPos = CIRCLE_RADIUS;
    const defenceMaxPos = defenceProgressBarWidth - CIRCLE_RADIUS;

    const attackRange = attackMaxPos - attackMinPos;
    const defenceRange = defenceMaxPos - defenceMinPos;

    if (attackRange > 0 && totalPoints > 0) {
      const attackPercent = attack / totalPoints;
      const newAttackPos = attackMinPos + attackPercent * attackRange;
      // Обновляем позицию круга
      setAttackCirclePos(prevPos => {
        // Обновляем только если позиция существенно изменилась
        if (Math.abs(newAttackPos - prevPos) > 0.5) {
          return newAttackPos;
        }
        return prevPos;
      });
    }

    if (defenceRange > 0 && totalPoints > 0) {
      const defencePercent = defence / totalPoints;
      const newDefencePos = defenceMinPos + defencePercent * defenceRange;
      // Обновляем позицию круга
      setDefenceCirclePos(prevPos => {
        // Обновляем только если позиция существенно изменилась
        if (Math.abs(newDefencePos - prevPos) > 0.5) {
          return newDefencePos;
        }
        return prevPos;
      });
    }
  }, [attack, defence, totalPoints, attackProgressBarWidth, defenceProgressBarWidth, isDraggingAttack, isDraggingDefence]);

  React.useEffect(() => {
    const abort = new AbortController();
    loadProfile(abort.signal);
    fetchLevelProgression(abort.signal)
      .then(items => setLevelItems(items))
      .catch(() => setLevelItems([]));
    // Загружаем статус талантов (total_points и время следующего изменения)
    fetchTalentPointsStatus(abort.signal)
      .then(status => {
        const t = status.next_change_time;
        if (t === null || t === undefined) {
          setNextChangeTimeMs(null);
        } else {
          // Поддержка секунд/миллисекунд
          setNextChangeTimeMs(t > 1e12 ? t : t * 1000);
        }
      })
      .catch(() => setNextChangeTimeMs(null));
    return () => abort.abort();
  }, [loadProfile]);

  // Listen for token changes and reload profile
  React.useEffect(() => {
    const unsubscribe = tokenManager.onTokenChange(() => {
      // console.log('🔄 [TalentModal] Token changed, reloading profile...');
      const abort = new AbortController();
      
      loadProfile(abort.signal);
      fetchLevelProgression(abort.signal)
        .then(items => setLevelItems(items))
        .catch(() => setLevelItems([]));
      fetchTalentPointsStatus(abort.signal)
        .then(status => {
          const t = status.next_change_time;
          if (t === null || t === undefined) {
            setNextChangeTimeMs(null);
          } else {
            setNextChangeTimeMs(t > 1e12 ? t : t * 1000);
          }
        })
        .catch(() => setNextChangeTimeMs(null));
      
      return () => abort.abort();
    });

    return unsubscribe;
  }, [loadProfile]);

  // Resize-aware height for Level Progression card – always up to top of footer
  React.useEffect(() => {
    const FOOTER_HEIGHT = 60; // Main nav bar height
    const FOOTER_PADDING = 16; // Bottom padding in footer container
    const CONTENT_TOP = 84; // Content area offset from top (under UserProfileHeader)
    const CARD_TOP_IN_CONTENT = 372 - 84; // Current card top within content area
    const EXTRA_GAP = 12; // visual gap above footer

    const updateHeight = () => {
      const cardTopFromViewport = CONTENT_TOP + CARD_TOP_IN_CONTENT; // 372px
      const footerTop = getStableLayoutHeightPx() - (FOOTER_HEIGHT + FOOTER_PADDING);
      const computed = Math.max(160, footerTop - cardTopFromViewport - EXTRA_GAP);
      setLevelCardHeight(computed);
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Обработчики для перетаскивания кругов (мышь и тач)
  const handleMouseDown = (e: React.MouseEvent, isAttack: boolean) => {
    e.preventDefault();
    if (isLocked) {
      console.log('🔒 Talents locked! Time until unlock:', timeUntilUnlock);
      setShowLockedNotification(true);
      return;
    }
    if (isAttack) {
      setIsDraggingAttack(true);
      setDragStartX(e.clientX);
      setDragStartPos(attackCirclePos);
    } else {
      setIsDraggingDefence(true);
      setDragStartX(e.clientX);
      setDragStartPos(defenceCirclePos);
    }
  };

  // Установка значений по клику/тапу по прогрессбару
  const setFromClientX = (clientX: number, isAttack: boolean): number | null => {
    if (totalPoints <= 0) return null;
    const ref = isAttack ? attackBarRef : defenceBarRef;
    const width = isAttack ? attackProgressBarWidth : defenceProgressBarWidth;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return null;
    const relativeX = clientX - rect.left;
    const minPos = CIRCLE_RADIUS;
    const maxPos = width - CIRCLE_RADIUS;
    const newPos = Math.max(minPos, Math.min(maxPos, relativeX));
    if (isAttack) {
      setAttackCirclePos(newPos);
      const range = maxPos - minPos;
      const attackPercent = range > 0 ? (newPos - minPos) / range : 0;
      const newAttackValue = Math.round(attackPercent * totalPoints);
      const newDefenceValue = totalPoints - newAttackValue;
      setAttack(newAttackValue);
      setDefence(newDefenceValue);
      // Синхронизация второго прогрессбара
      const defenceMaxPos = defenceProgressBarWidth - CIRCLE_RADIUS;
      const defenceMinPos = CIRCLE_RADIUS;
      const defenceRange = defenceMaxPos - defenceMinPos;
      const defencePercent = newDefenceValue / totalPoints;
      const newDefencePos = defenceMinPos + defencePercent * defenceRange;
      setDefenceCirclePos(newDefencePos);
    } else {
      setDefenceCirclePos(newPos);
      const range = maxPos - minPos;
      const defencePercent = range > 0 ? (newPos - minPos) / range : 0;
      const newDefenceValue = Math.round(defencePercent * totalPoints);
      const newAttackValue = totalPoints - newDefenceValue;
      setDefence(newDefenceValue);
      setAttack(newAttackValue);
      // Синхронизация первого прогрессбара
      const attackMaxPos = attackProgressBarWidth - CIRCLE_RADIUS;
      const attackMinPos = CIRCLE_RADIUS;
      const attackRange = attackMaxPos - attackMinPos;
      const attackPercent = newAttackValue / totalPoints;
      const newAttackPos = attackMinPos + attackPercent * attackRange;
      setAttackCirclePos(newAttackPos);
    }
    setHasProgressChanged(true);
    return newPos;
  };

  const handleBarMouseDown = (e: React.MouseEvent, isAttack: boolean) => {
    if (isLocked) {
      setShowLockedNotification(true);
      return;
    }
    e.preventDefault();
    const newPos = setFromClientX(e.clientX, isAttack);
    if (newPos !== null) {
      if (isAttack) {
        setIsDraggingAttack(true);
      } else {
        setIsDraggingDefence(true);
      }
      setDragStartX(e.clientX);
      setDragStartPos(newPos);
    }
  };

  const handleBarTouchStart = (e: React.TouchEvent, isAttack: boolean) => {
    if (isLocked) {
      setShowLockedNotification(true);
      return;
    }
    e.preventDefault();
    const touch = e.touches && e.touches[0];
    if (!touch) return;
    const newPos = setFromClientX(touch.clientX, isAttack);
    if (newPos !== null) {
      if (isAttack) {
        setIsDraggingAttack(true);
      } else {
        setIsDraggingDefence(true);
      }
      setDragStartX(touch.clientX);
      setDragStartPos(newPos);
    }
  };

  const handleTouchStart = (e: React.TouchEvent, isAttack: boolean) => {
    if (isLocked) {
      setShowLockedNotification(true);
      return;
    }
    // Отключаем прокрутку во время начала жеста перетаскивания
    e.preventDefault();
    const touch = e.touches && e.touches[0];
    const clientX = touch ? touch.clientX : 0;
    if (isAttack) {
      setIsDraggingAttack(true);
      setDragStartX(clientX);
      setDragStartPos(attackCirclePos);
    } else {
      setIsDraggingDefence(true);
      setDragStartX(clientX);
      setDragStartPos(defenceCirclePos);
    }
  };

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingAttack && totalPoints > 0) {
        const deltaX = e.clientX - dragStartX;
        // Ограничиваем движение круга границами прогрессбара (с учетом радиуса)
        // minPos: центр круга на левом краю (CIRCLE_RADIUS от начала)
        // maxPos: центр круга на правом краю (CIRCLE_RADIUS от конца, т.е. attackProgressBarWidth - CIRCLE_RADIUS)
        const minPos = CIRCLE_RADIUS;
        const maxPos = attackProgressBarWidth - CIRCLE_RADIUS;
        const newAttackPos = Math.max(minPos, Math.min(maxPos, dragStartPos + deltaX));
        setAttackCirclePos(newAttackPos);
        // Вычисляем процент от максимальной доступной позиции
        const range = maxPos - minPos;
        const attackPercent = range > 0 ? (newAttackPos - minPos) / range : 0;
        const newAttackValue = Math.round(attackPercent * totalPoints);
        const newDefenceValue = totalPoints - newAttackValue;
        setAttack(newAttackValue);
        setDefence(newDefenceValue);
        
        // Второй прогрессбар автоматически обновляется: сумма всегда 100%
        const defenceMaxPos = defenceProgressBarWidth - CIRCLE_RADIUS;
        const defenceMinPos = CIRCLE_RADIUS;
        const defenceRange = defenceMaxPos - defenceMinPos;
        const defencePercent = newDefenceValue / totalPoints;
        const newDefencePos = defenceMinPos + defencePercent * defenceRange;
        setDefenceCirclePos(newDefencePos);
        
        // Отмечаем, что прогрессбар был изменен
        setHasProgressChanged(true);
      } else if (isDraggingDefence && totalPoints > 0) {
        const deltaX = e.clientX - dragStartX;
        // Ограничиваем движение круга границами прогрессбара (с учетом радиуса)
        const minPos = CIRCLE_RADIUS;
        const maxPos = defenceProgressBarWidth - CIRCLE_RADIUS;
        const newDefencePos = Math.max(minPos, Math.min(maxPos, dragStartPos + deltaX));
        setDefenceCirclePos(newDefencePos);
        // Вычисляем процент от максимальной доступной позиции
        const range = maxPos - minPos;
        const defencePercent = range > 0 ? (newDefencePos - minPos) / range : 0;
        const newDefenceValue = Math.round(defencePercent * totalPoints);
        const newAttackValue = totalPoints - newDefenceValue;
        setDefence(newDefenceValue);
        setAttack(newAttackValue);
        
        // Первый прогрессбар автоматически обновляется: сумма всегда 100%
        const attackMaxPos = attackProgressBarWidth - CIRCLE_RADIUS;
        const attackMinPos = CIRCLE_RADIUS;
        const attackRange = attackMaxPos - attackMinPos;
        const attackPercent = newAttackValue / totalPoints;
        const newAttackPos = attackMinPos + attackPercent * attackRange;
        setAttackCirclePos(newAttackPos);
        
        // Отмечаем, что прогрессбар был изменен
        setHasProgressChanged(true);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingAttack(false);
      setIsDraggingDefence(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
      // предотвращаем прокрутку страницы во время перетаскивания
      e.preventDefault();
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const clientX = touch.clientX;
      if (isDraggingAttack && totalPoints > 0) {
        const deltaX = clientX - dragStartX;
        const minPos = CIRCLE_RADIUS;
        const maxPos = attackProgressBarWidth - CIRCLE_RADIUS;
        const newAttackPos = Math.max(minPos, Math.min(maxPos, dragStartPos + deltaX));
        setAttackCirclePos(newAttackPos);
        const range = maxPos - minPos;
        const attackPercent = range > 0 ? (newAttackPos - minPos) / range : 0;
        const newAttackValue = Math.round(attackPercent * totalPoints);
        const newDefenceValue = totalPoints - newAttackValue;
        setAttack(newAttackValue);
        setDefence(newDefenceValue);
        const defenceMaxPos = defenceProgressBarWidth - CIRCLE_RADIUS;
        const defenceMinPos = CIRCLE_RADIUS;
        const defenceRange = defenceMaxPos - defenceMinPos;
        const defencePercent = newDefenceValue / totalPoints;
        const newDefencePos = defenceMinPos + defencePercent * defenceRange;
        setDefenceCirclePos(newDefencePos);
        setHasProgressChanged(true);
      } else if (isDraggingDefence && totalPoints > 0) {
        const deltaX = clientX - dragStartX;
        const minPos = CIRCLE_RADIUS;
        const maxPos = defenceProgressBarWidth - CIRCLE_RADIUS;
        const newDefencePos = Math.max(minPos, Math.min(maxPos, dragStartPos + deltaX));
        setDefenceCirclePos(newDefencePos);
        const range = maxPos - minPos;
        const defencePercent = range > 0 ? (newDefencePos - minPos) / range : 0;
        const newDefenceValue = Math.round(defencePercent * totalPoints);
        const newAttackValue = totalPoints - newDefenceValue;
        setDefence(newDefenceValue);
        setAttack(newAttackValue);
        const attackMaxPos = attackProgressBarWidth - CIRCLE_RADIUS;
        const attackMinPos = CIRCLE_RADIUS;
        const attackRange = attackMaxPos - attackMinPos;
        const attackPercent = newAttackValue / totalPoints;
        const newAttackPos = attackMinPos + attackPercent * attackRange;
        setAttackCirclePos(newAttackPos);
        setHasProgressChanged(true);
      }
    };

    const handleTouchEnd = () => {
      setIsDraggingAttack(false);
      setIsDraggingDefence(false);
    };

    if (isDraggingAttack || isDraggingDefence) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      // use passive: false чтобы preventDefault в обработчике работал
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
      window.addEventListener('touchcancel', handleTouchEnd);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchmove', handleTouchMove as EventListener);
        window.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('touchcancel', handleTouchEnd);
      };
    }
  }, [isDraggingAttack, isDraggingDefence, dragStartX, dragStartPos, attackProgressBarWidth, defenceProgressBarWidth, totalPoints]);



  return (
    <>
      {/* Фоновая подложка как у сундуков */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: colors.blue_dark_container,
        background: `url(${background}) repeat`,
        backgroundSize: 'contain',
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
        <SubmenuHeader title={t('player_header/talent/title')} />

        {/* CSS для скрытия scrollbar в скролл-панели */}
        <style>{`
          .talent-scroll-panel::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Контентная скролл-панель */}
        <div 
          className="talent-scroll-panel"
          style={{
            position: 'absolute',
            top: 64,
            left: 0,
            right: 0,
            bottom: 94, // место под нижний футер (60px) + фоновый блок (34px) // ещё на 1px ближе к футеру
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 24,
            paddingBottom: 12,
          } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
        >
          {/* Верхняя карточка с Total points и контролами распределения */}
          <ContentContainer
            title=""
            width={358}
            height={237}
            top={0}
            position="relative"
            marginBottom={12}
            flexShrink={0}
            innerRectWidth={358}
            innerRectHeight={173}
            innerRectLeft={0}
            headerExtra={
              <>
                {/* Заголовок "Total Points" - контур (синий) */}
                <div style={{
                  ...SmallTextStroke(),
                  position: 'absolute',
                  top: 8,
                  left: 16,
                  fontSize: 14,
                  WebkitTextStroke: `1.5px ${colors.blue_font}`,
                  textStroke: `1.5px ${colors.blue_font}`,
                } as React.CSSProperties}>
                  {t('player_header/talent/total_points')}
                </div>
                {/* Заголовок "Total Points" - заливка (синий) */}
                <div style={{
                  ...SmallTextFill(),
                  position: 'absolute',
                  top: 8,
                  left: 16,
                  fontSize: 14,
                } as React.CSSProperties}>
                  {t('player_header/talent/total_points')}
                </div>
                {/* Текст "80" - контур (черный) */}
                <div style={{
                  ...MediumValueTextStroke(),
                  position: 'absolute',
                  top: 28,
                  left: 16,
                  fontSize: 16,
                } as React.CSSProperties}>
                  {totalPoints}
                </div>
                {/* Текст "80" - заливка (белый) */}
                <div style={{
                  ...MediumValueTextFill(),
                  position: 'absolute',
                  top: 28,
                  left: 16,
                  fontSize: 16,
                } as React.CSSProperties}>
                  {totalPoints}
                </div>
                {/* Кнопка "save" */}
                <div style={{ 
                  position: 'absolute', 
                  top: 14, 
                  right: 16, 
                  width: 82, 
                  height: 36,
                  borderRadius: 10,
                  overflow: 'hidden',
                }}>
                  <Button
                    text={t('player_header/talent/save')}
                    width={82}
                    height={36}
                    top={0}
                    left={0}
                    palette="blue"
                    fontSize={isRussian ? 9 : undefined}
                    onClick={() => {
                      if (!isSaveButtonDisabled) {
                        setShowConfirm(true);
                      }
                    }}
                  />
                  {/* Маска-оверлей на кнопку */}
                  <ButtonMaskOverlay
                    top={0}
                    left={0}
                    width={82}
                    height={36}
                    isVisible={isSaveButtonDisabled}
                    zIndex={100}
                  />
                </div>
              </>
            }
          >
            {/* Текст "attack" - контур */}
            <div style={{
              ...MediumValueTextStroke(),
              position: 'absolute',
              top: 8,
              left: 12,
              fontSize: 16,
            } as React.CSSProperties}>
              {t('player_header/talent/attack')}
            </div>
            {/* Текст "attack" - заливка */}
            <div style={{
              ...MediumValueTextFill(),
              position: 'absolute',
              top: 8,
              left: 12,
              fontSize: 16,
            } as React.CSSProperties}>
              {t('player_header/talent/attack')}
            </div>

            {/* Текст "Defence" - контур */}
            <div style={{
              ...MediumValueTextStroke(),
              position: 'absolute',
              top: 97,
              left: 12,
              fontSize: 16,
            } as React.CSSProperties}>
              {t('player_header/talent/defence')}
            </div>
            {/* Текст "Defence" - заливка */}
            <div style={{
              ...MediumValueTextFill(),
              position: 'absolute',
              top: 97,
              left: 12,
              fontSize: 16,
            } as React.CSSProperties}>
              {t('player_header/talent/defence')}
            </div>

            {/* Горизонтальная линия - top 84 относительно внутреннего прямоугольника */}
            <div style={{
              position: 'absolute',
              top: 84,
              left: 0,
              width: 358,
              height: 1,
              background: colors.blue_light_bright_container,
            }} />

            {/* Первый прогрессбар - top 48 */}
            <div
              ref={attackBarRef}
              onMouseDown={(e) => handleBarMouseDown(e, true)}
              onTouchStart={(e) => handleBarTouchStart(e, true)}
              style={{
              position: 'absolute',
              top: 48,
              left: 12,
              width: attackProgressBarWidth,
              height: 14,
              border: `1px solid ${colors.black}`,
              borderRadius: 10,
              overflow: 'hidden',
              zIndex: 1,
              touchAction: 'none',
            }}>
              {/* Основной фон */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: colors.blue_panel,
                borderRadius: 10,
              }} />
              {/* Внутренняя тень - нижняя половина */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: 2,
                width: 'calc(100% - 4px)',
                height: '50%',
                background: colors.blue_panel_shadow,
                borderRadius: '4px 4px 0 0',
              }} />
              {/* Заполнение прогрессбара - пропорционально позиции круга */}
              {attackCirclePos >= CIRCLE_RADIUS && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: `${Math.min(100, ((attackCirclePos - CIRCLE_RADIUS) / Math.max(1, attackProgressBarWidth - CIRCLE_RADIUS * 2)) * 100)}%`,
                  height: '100%',
                  background: colors.green_bright_shadow,
                  borderRadius: 10,
                  overflow: 'hidden',
                }}>
                  {/* Внутренняя тень заполнения - нижняя половина */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: 2,
                    width: 'calc(100% - 4px)',
                    height: '50%',
                    background: colors.green,
                    borderRadius: '4px 4px 0 0',
                  }} />
                </div>
              )}
            </div>
            {/* Круг на первом прогрессбаре - центр в left: 0 прогрессбара */}
            <div 
              onMouseDown={(e) => handleMouseDown(e, true)}
              onTouchStart={(e) => handleTouchStart(e, true)}
              style={{
                position: 'absolute',
                top: 46, // 48 + 7 (центр прогрессбара высотой 14) - 9 (половина круга 18x18)
                left: PROGRESS_BAR_LEFT + attackCirclePos - CIRCLE_RADIUS, // позиция относительно прогрессбара (центр круга на attackCirclePos)
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: colors.green_bright_shadow,
                border: `1px solid ${colors.black}`,
                overflow: 'hidden',
                zIndex: 2,
                cursor: isDraggingAttack ? 'grabbing' : 'grab',
                userSelect: 'none',
                touchAction: 'none',
              }}
            >
              {/* Внутренняя тень - нижняя половина */}
              <div style={{
                position: 'absolute',
                top: '40%',
                left: 1,
                width: 'calc(100% - 2px)',
                height: '60%',
                background: colors.green,
                borderRadius: '9px 9px 0 0',
              }} />
            </div>

            {/* Второй прогрессбар - bottom 20 */}
            <div
              ref={defenceBarRef}
              onMouseDown={(e) => handleBarMouseDown(e, false)}
              onTouchStart={(e) => handleBarTouchStart(e, false)}
              style={{
              position: 'absolute',
              bottom: 20,
              left: 12,
              width: defenceProgressBarWidth,
              height: 14,
              border: `1px solid ${colors.black}`,
              borderRadius: 10,
              overflow: 'hidden',
              zIndex: 1,
              touchAction: 'none',
            }}>
              {/* Основной фон */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: colors.blue_panel,
                borderRadius: 10,
              }} />
              {/* Внутренняя тень - нижняя половина */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: 2,
                width: 'calc(100% - 4px)',
                height: '50%',
                background: colors.blue_panel_shadow,
                borderRadius: '4px 4px 0 0',
              }} />
              {/* Заполнение прогрессбара - пропорционально позиции круга */}
              {defenceCirclePos >= CIRCLE_RADIUS && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: `${Math.min(100, ((defenceCirclePos - CIRCLE_RADIUS) / Math.max(1, defenceProgressBarWidth - CIRCLE_RADIUS * 2)) * 100)}%`,
                  height: '100%',
                  background: colors.green_bright_shadow,
                  borderRadius: 10,
                  overflow: 'hidden',
                }}>
                  {/* Внутренняя тень заполнения - нижняя половина */}
        <div style={{
          position: 'absolute',
                    top: '50%',
                    left: 2,
                    width: 'calc(100% - 4px)',
                    height: '50%',
                    background: colors.green,
                    borderRadius: '4px 4px 0 0',
        }} />
                </div>
              )}
            </div>
            {/* Круг на втором прогрессбаре - центр в left: 0 прогрессбара */}
            <div 
              onMouseDown={(e) => handleMouseDown(e, false)}
              onTouchStart={(e) => handleTouchStart(e, false)}
              style={{
          position: 'absolute',
                bottom: 18, // 20 (bottom прогрессбара) + 7 (центр прогрессбара высотой 14) - 9 (половина круга 18x18)
                left: PROGRESS_BAR_LEFT + defenceCirclePos - CIRCLE_RADIUS, // позиция относительно прогрессбара (центр круга на defenceCirclePos)
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: colors.green_bright_shadow,
                border: `1px solid ${colors.black}`,
                overflow: 'hidden',
          zIndex: 2,
                cursor: isDraggingDefence ? 'grabbing' : 'grab',
                userSelect: 'none',
                touchAction: 'none',
              }}
            >
              {/* Внутренняя тень - нижняя половина */}
              <div style={{
                position: 'absolute',
                top: '40%',
                left: 1,
                width: 'calc(100% - 2px)',
                height: '60%',
                background: colors.green,
                borderRadius: '9px 9px 0 0',
              }} />
            </div>
            
            {/* Текст справа от первого прогрессбара - контур */}
            <div 
              ref={attackTextRef}
              style={{
                ...MediumValueTextStroke(),
                position: 'absolute',
                top: 48 + 7 - 8, // позиция прогрессбара (48) + половина высоты (7) - половина высоты текста (8)
                right: 12,
                fontSize: 16,
                lineHeight: '16px',
                textAlign: 'right',
                whiteSpace: 'nowrap',
                visibility: 'hidden', // скрываем для измерения, но оставляем в DOM
                pointerEvents: 'none',
              } as React.CSSProperties}
            >
              {attackValue}
            </div>
            {/* Текст справа от первого прогрессбара - видимый контур */}
            <div style={{
              ...MediumValueTextStroke(),
              position: 'absolute',
              top: 48 + 7 - 8,
              right: 12,
              fontSize: 16,
              lineHeight: '16px',
              textAlign: 'right',
              whiteSpace: 'nowrap',
            } as React.CSSProperties}>
              {attackValue}
            </div>
            {/* Текст справа от первого прогрессбара - заливка */}
              <div style={{
              ...MediumValueTextFill(),
              position: 'absolute',
              top: 48 + 7 - 8,
              right: 12,
              fontSize: 16,
              lineHeight: '16px',
              textAlign: 'right',
              whiteSpace: 'nowrap',
            } as React.CSSProperties}>
              {attackValue}
            </div>
            
            {/* Текст справа от второго прогрессбара - контур для измерения */}
            <div 
              ref={defenceTextRef}
              style={{
                ...MediumValueTextStroke(),
                position: 'absolute',
                top: 173 - 20 - 7 - 8, // высота внутреннего прямоугольника (173) - bottom прогрессбара (20) - половина высоты прогрессбара (7) - половина высоты текста (8)
                right: 12,
                fontSize: 16,
                lineHeight: '16px',
                textAlign: 'right',
                whiteSpace: 'nowrap',
                visibility: 'hidden', // скрываем для измерения, но оставляем в DOM
                pointerEvents: 'none',
              } as React.CSSProperties}
            >
              {defenceValue}
            </div>
            {/* Текст справа от второго прогрессбара - видимый контур */}
            <div style={{
              ...MediumValueTextStroke(),
              position: 'absolute',
              top: 173 - 20 - 7 - 8,
              right: 12,
              fontSize: 16,
              lineHeight: '16px',
              textAlign: 'right',
              whiteSpace: 'nowrap',
            } as React.CSSProperties}>
              {defenceValue}
            </div>
            {/* Текст справа от второго прогрессбара - заливка */}
            <div style={{
              ...MediumValueTextFill(),
              position: 'absolute',
              top: 173 - 20 - 7 - 8,
              right: 12,
              fontSize: 16,
              lineHeight: '16px',
              textAlign: 'right',
              whiteSpace: 'nowrap',
            } as React.CSSProperties}>
              {defenceValue}
            </div>
          </ContentContainer>

          {/* Контент-контейнер с скролл панелью */}
          <ContentContainer
            title=""
            width={358}
            height={302}
            top={0}
            position="relative"
            marginBottom={12}
            flexShrink={0}
            enableScroll={true}
            headerExtra={
              <>
                {/* Заголовок "Level progression chart" - контур (черный) */}
                <div style={{
                  ...MediumValueTextStroke(),
                  position: 'absolute',
                  top: 12,
                  left: 16,
                  fontSize: 16,
                } as React.CSSProperties}>
                  {t('player_header/talent/level_progression')}
        </div>
                {/* Заголовок "Level progression chart" - заливка (белый) */}
                <div style={{
                  ...MediumValueTextFill(),
                  position: 'absolute',
                  top: 12,
                  left: 16,
                  fontSize: 16,
                } as React.CSSProperties}>
                  {t('player_header/talent/level_progression')}
          </div>
              </>
            }
          >
            {/* Группы текстов и линий */}
            {levelItems.length > 0 ? levelItems.map((item, index) => {
              const groupTop = 12 + index * 50;
              const lineTop = 50 + index * 50;
              const levelText = `${item.level} ${t('player_header/talent/lvl')}`;
              const xpText = `${item.xp.toLocaleString('en-US')} XP`;
              const pointsText = `${item.talent_points} points`;
              return (
                <React.Fragment key={item.level}>
                  {renderLevelGroup(levelText, xpText, pointsText, groupTop, lineTop)}
                </React.Fragment>
              );
            }) : (
              // Fallback если данные еще не загружены
              <div style={{
                ...MediumValueTextFill(),
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 14,
              } as React.CSSProperties}>
                {t('player_header/talent/loading')}
              </div>
            )}
          </ContentContainer>

        </div>
      </div>

        {/* NotifyBanner для уведомления о блокировке - через Portal */}
        {showLockedNotification && timeUntilUnlock && typeof document !== 'undefined' && createPortal(
          <div style={{
            position: 'fixed',
            top: 110,
            left: 0,
            right: 0,
            width: '100vw',
            height: 0,
            zIndex: 200,
          }}>
            <div style={{
              position: 'relative',
              width: '100%',
              height: 0,
            }}>
              <NotifyBanner
                text={`${t('player_header/talent/redistribute_cooldown')}\n${t('player_header/talent/time_until_unlock')}: ${timeUntilUnlock}`}
                palette="red"
                isVisible={true}
                onClose={() => setShowLockedNotification(false)}
                isRussian={isRussian}
              />
            </div>
          </div>,
          document.body
        )}

        {showConfirm && (
          <ConfirmDistributeModal 
            onClose={() => setShowConfirm(false)}
            getBody={() => ({ attack, defense: defence })}
            onConfirm={async (body) => {
              try {
                const resp = await distributeTalentPoints(body);
                setAttack(resp.attack);
                setDefence(resp.defense);
                setInitialAttack(resp.attack);
                setInitialDefence(resp.defense);
                setHasProgressChanged(false);
                // Обновляем профиль после успешного сохранения
                const abort = new AbortController();
                loadProfile(abort.signal);
                // И статус блокировки
                fetchTalentPointsStatus(abort.signal)
                  .then(status => {
                    const t = status.next_change_time;
                    if (t === null || t === undefined) {
                      setNextChangeTimeMs(null);
                    } else {
                      setNextChangeTimeMs(t > 1e12 ? t : t * 1000);
                    }
                  })
                  .catch(() => {});
              } catch (e) {
                console.error('Failed to distribute talent points', e);
              } finally {
                setShowConfirm(false);
              }
            }}
          />
        )}

      {/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}
    </>
  );
}


