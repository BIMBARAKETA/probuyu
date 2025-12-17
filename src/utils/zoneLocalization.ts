import type { TranslationFunction } from '../localization/types';

/**
 * Преобразует значение зоны с бэкенда в локализованное значение
 * @param zone - Зона с бэкенда ('NORTH' | 'EAST' | 'SOUTH' | 'WEST')
 * @param t - Функция локализации
 * @returns Локализованное название зоны
 */
export function getLocalizedZone(
  zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST' | undefined | null,
  t: TranslationFunction
): string {
  if (!zone) {
    return t('map/tile_info/zone/unknown');
  }

  const zoneKey = zone.toLowerCase();
  return t(`map/tile_info/zone/${zoneKey}`);
}





