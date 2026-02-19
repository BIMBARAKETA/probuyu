import { useEffect } from 'react';

const ANIMATION_DURATION = 600; // 600ms - длительность анимации

export const useClickAnimation = () => {
  useEffect(() => {
    // Показываем анимацию для всех кликов
    const handleClick = (e: MouseEvent) => {
      const suppressUntil = Number((globalThis as any).__suppressGlobalClickRingUntil || 0);
      if (Date.now() <= suppressUntil) {
        return;
      }

      // Создаем элемент кольца
      const ring = document.createElement('div');
      ring.className = 'click-ring';
      
      // Позиционируем в месте клика
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      
      // Добавляем в body
      document.body.appendChild(ring);
      
      // Удаляем элемент после завершения анимации
      setTimeout(() => {
        ring.remove();
      }, ANIMATION_DURATION);
    };

    // ВАЖНО: используем capture phase (true), чтобы перехватить клик ДО stopPropagation
    // Это гарантирует, что анимация сработает даже если модалки блокируют всплытие
    document.addEventListener('click', handleClick, true);

    // Очистка при размонтировании
    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, []);
};
