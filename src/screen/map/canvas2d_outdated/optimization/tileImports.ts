// Static imports for WebP tiles (required by Vite bundler)

// Обычные тайлы
import eastTile1 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ВОСТОК_1.webp';
import eastTile2 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ВОСТОК_2.webp';
import eastTile3 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ВОСТОК_3.webp';

import westTile1 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ЗАПАД_1.webp';
import westTile2 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ЗАПАД_2.webp';
import westTile3 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ЗАПАД_3.webp';

import northTile1 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА СЕВЕР_1.webp';
import northTile2 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА СЕВЕР_2.webp';
import northTile3 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА СЕВЕР_3.webp';

import southTile1 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ЮГ_1.webp';
import southTile2 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ЮГ_2.webp';
import southTile3 from '../../../assets/map/tiles_webp/ОБЫЧНАЯ КЛЕТКА ЮГ_3.webp';

// Столицы
import capitalEast from '../../../assets/map/tiles_webp/СТОЛИЦА ВОСТОК.webp';
import capitalWest from '../../../assets/map/tiles_webp/СТОЛИЦА ЗАПАД.webp';
import capitalNorth from '../../../assets/map/tiles_webp/СТОЛИЦА СЕВЕР1.webp';
import capitalSouth from '../../../assets/map/tiles_webp/СТОЛИЦА ЮГ.webp';

// Маппинг для обычных тайлов
export const TILE_PATHS: Record<string, string> = {
	'EAST_0': eastTile1,
	'EAST_1': eastTile2,
	'EAST_2': eastTile3,
	
	'WEST_0': westTile1,
	'WEST_1': westTile2,
	'WEST_2': westTile3,
	
	'NORTH_0': northTile1,
	'NORTH_1': northTile2,
	'NORTH_2': northTile3,
	
	'SOUTH_0': southTile1,
	'SOUTH_1': southTile2,
	'SOUTH_2': southTile3,
};

// Маппинг для столиц
export const CAPITAL_PATHS: Record<string, string> = {
	'CAPITAL_EAST': capitalEast,
	'CAPITAL_WEST': capitalWest,
	'CAPITAL_NORTH': capitalNorth,
	'CAPITAL_SOUTH': capitalSouth,
};

