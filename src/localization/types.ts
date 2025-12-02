import type { SupportedLanguage } from './constants';

// Реэкспортируем SupportedLanguage для удобства
export type { SupportedLanguage };

// Параметры для форматирования строк
export interface TranslationParams {
  [key: string]: string | number;
}

// Ключи переводов
export type TranslationKey =
  // Player Header
  | 'player_header/title'
  | 'player_header/talent'
  | 'player_header/events'
  | 'player_header/economy'
  | 'player_header/referral'
  | 'player_header/settings'
  | 'player_header/help'
  | 'player_header/quit'
  // Settings
  | 'player_header/settings/title'
  | 'player_header/settings/name'
  | 'player_header/settings/language'
  | 'player_header/settings/save'
  | 'player_header/settings/language_options/english'
  | 'player_header/settings/language_options/russian'
  // Referral
  | 'player_header/referral/title'
  | 'player_header/referral/your_link'
  | 'player_header/referral/share_description'
  | 'player_header/referral/invite_button'
  | 'player_header/referral/link_copied'
  | 'player_header/referral/loading'
  | 'player_header/referral/stats/referrals'
  | 'player_header/referral/stats/stars_earned'
  | 'player_header/referral/stats/available_stars'
  | 'player_header/referral/stats/stars_held'
  | 'player_header/referral/progress/title'
  | 'player_header/referral/progress/current_rate'
  | 'player_header/referral/progress/description'
  | 'player_header/referral/reward/title'
  | 'player_header/referral/reward/description'
  | 'player_header/referral/list/title'
  | 'player_header/referral/list/empty'
  // Talent
  | 'player_header/talent/title'
  | 'player_header/talent/total_points'
  | 'player_header/talent/save'
  | 'player_header/talent/attack'
  | 'player_header/talent/defence'
  | 'player_header/talent/level_progression'
  | 'player_header/talent/lvl'
  | 'player_header/talent/loading'
  | 'player_header/talent/distribute_points'
  | 'player_header/talent/redistribute_text_1'
  | 'player_header/talent/redistribute_text_2'
  | 'player_header/talent/cancel'
  | 'player_header/talent/apply'
  // Economy
  | 'player_header/economy/title'
  | 'player_header/economy/currency_balance'
  | 'player_header/economy/gold'
  | 'player_header/economy/stars'
  | 'player_header/economy/talent_points'
  | 'player_header/economy/faction_points'
  | 'player_header/economy/xp'
  | 'player_header/economy/withdraw_section_title'
  | 'player_header/economy/withdraw_button'
  | 'player_header/economy/holding_rules_title'
  | 'player_header/economy/holding_rules_line1'
  | 'player_header/economy/holding_rules_line2'
  | 'player_header/economy/holding_rules_line3'
  | 'player_header/economy/holding_rules_line4'
  | 'player_header/economy/notify_success'
  | 'player_header/economy/notify_unavailable'
  // Economy - Withdraw Stars Modal
  | 'player_header/economy/withdraw_stars_modal/title'
  | 'player_header/economy/withdraw_stars_modal/available_balance'
  | 'player_header/economy/withdraw_stars_modal/amount_to_withdraw'
  | 'player_header/economy/withdraw_stars_modal/ton_wallet_address'
  | 'player_header/economy/withdraw_stars_modal/processing_fee'
  | 'player_header/economy/withdraw_stars_modal/processing_time'
  | 'player_header/economy/withdraw_stars_modal/minimum_withdraw'
  | 'player_header/economy/withdraw_stars_modal/stars'
  | 'player_header/economy/withdraw_stars_modal/hold_period'
  | 'player_header/economy/withdraw_stars_modal/hold_description'
  | 'player_header/economy/withdraw_stars_modal/button'
  | 'player_header/economy/withdraw_stars_modal/placeholder_amount'
  | 'player_header/economy/withdraw_stars_modal/placeholder_address'
  // Footer Menu - Faction
  | 'footer_menu/faction/title'
  | 'footer_menu/faction/tabs/factions'
  | 'footer_menu/faction/tabs/players'
  | 'footer_menu/faction/leader'
  | 'footer_menu/faction/join'
  | 'footer_menu/faction/leave'
  | 'footer_menu/faction/loading'
  | 'footer_menu/faction/no_players'
  | 'footer_menu/faction/failed_load'
  | 'footer_menu/faction/online'
  | 'footer_menu/faction/filters/attack/all_levels'
  | 'footer_menu/faction/filters/attack/low'
  | 'footer_menu/faction/filters/attack/medium'
  | 'footer_menu/faction/filters/attack/high'
  | 'footer_menu/faction/filters/attack/ultra'
  | 'footer_menu/faction/filters/defence/all_levels'
  | 'footer_menu/faction/filters/defence/low'
  | 'footer_menu/faction/filters/defence/medium'
  | 'footer_menu/faction/filters/defence/high'
  | 'footer_menu/faction/filters/defence/ultra'
  | 'footer_menu/faction/filters/role/all'
  | 'footer_menu/faction/filters/role/rookie'
  | 'footer_menu/faction/filters/role/veteran'
  | 'footer_menu/faction/filters/role/elite'
  | 'footer_menu/faction/filters/role/master'
  | 'footer_menu/faction/filters/role/legend'
  | 'footer_menu/faction/filters/role/streamer'
  | 'footer_menu/faction/create_faction/title'
  | 'footer_menu/faction/create_faction/description'
  | 'footer_menu/faction/create_faction/placeholder'
  | 'footer_menu/faction/create_faction/label'
  | 'footer_menu/faction/create_faction/button'
  | 'footer_menu/faction/create_faction/footer_button'
  | 'footer_menu/faction/create_task/button';

// Тип для функции перевода
export type TranslationFunction = (
  key: TranslationKey, 
  params?: TranslationParams
) => string;
