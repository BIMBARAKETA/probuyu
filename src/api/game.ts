import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';

const USE_MOCKS = false;

export class AlreadyInBattleError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'AlreadyInBattleError';
    }
}

export interface AttackResponse {
    success: boolean;
    message: string;
    total_damage: number;
    battle_end_time: number;
    server_time?: number; // Optional: текущее время сервера (Unix timestamp в секундах)
    detail?: string; // Поле для ошибок
}

export interface DefenseResponse {
    success: boolean;
    message: string;
    heal_amount: number;
}

export interface UpgradeResponse {
    success: boolean;
    message: string;
}

export interface ContributeResponse {
    success: boolean;
    message: string;
    contributed_gold: number;
}

// Boosts API
export interface Boost {
    id: string;
    title: string;
    attack_percentage?: number;
    defense_percentage?: number;
    gold_percentage?: number;
    faction_attack_percentage?: number;
    cost: number;
    duration: number;
}

export interface BoostsResponse {
    boosts: Boost[];
}

export interface UserBoost {
    boost_id: string;
    status: 'PURCHASED' | 'USED';
}

export interface UserBoostsResponse {
    boosts: UserBoost[];
}

export interface BoostResponse {
    boost_id: string;
    title: string;
    status: string;
    expires_at: string; // ISO datetime string
    attack_percentage?: number;
    defense_percentage?: number;
    gold_percentage?: number;
    faction_attack_percentage?: number;
}

// Lootboxes API
export interface LootboxRewardGift {
    kind: 'boost' | 'drop' | 'bundle' | 'jackpot';
    boost_id?: number;
    drop_type?: 'gold' | 'essence' | 'stars' | 'talent_points' | 'faction_points' | 'experience' | 'attack' | 'defense';
    amount?: number;
    items?: LootboxRewardGift[]; // Для bundle - список наград внутри
    prize?: LootboxRewardGift; // Для jackpot - вложенная награда
}

export interface LootboxReward {
    gift: LootboxRewardGift;
    probability: number;
}

export interface LootboxRewardPoolItem {
    reward: LootboxRewardGift;
    chance: number;
    min_amount?: number | null;
    max_amount?: number | null;
}

export interface LootboxConfig {
    title: string;
    description: string;
    price: number;
    rewards?: LootboxReward[]; // Старый формат (опционально)
    reward_pool?: LootboxRewardPoolItem[]; // Новый формат (опционально)
}

export interface Lootbox {
    id: number;
    code: string;
    is_active: boolean;
    available_from: string | null;
    available_to: string | null;
    config: LootboxConfig;
    created_at: string;
}

export type LootboxesResponse = Lootbox[];

// Lootbox Purchase API
export interface PurchaseLootboxRequest {
    code: string;
}

export interface PurchaseLootboxResponse {
    code: string;
    charged_price: number;
    selected_gift?: LootboxRewardGift; // legacy single reward
    dropped_rewards?: LootboxRewardGift[]; // new multiple rewards
    updated_balance?: number; // legacy
    updated_balances?: {
        gold?: number;
        stars?: number;
        talent_points?: number;
        faction_points?: number;
        experience?: number;
        attack?: number;
        defense?: number;
    };
}

export async function purchaseLootbox(code: string, signal?: AbortSignal): Promise<PurchaseLootboxResponse> {
    const currentToken = getCurrentToken();
    // console.log(`🎁 Purchasing lootbox "${code}" with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/lootboxes/purchase`;
    // console.log(`🌐 Making purchase request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ 
            code 
        }),
        signal,
    });

    // console.log(`📡 Purchase response status: ${res.status} ${res.statusText}`);
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Purchase request failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Lootbox purchase failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data: PurchaseLootboxResponse = await res.json();
    // console.log(`✅ Lootbox purchased successfully:`, data);
    return data;
}

export async function fetchBoosts(signal?: AbortSignal): Promise<Boost[]> {
    const currentToken = getCurrentToken();
    // console.log(`⚡ Fetching boosts with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/boosts`;
    // console.log(`🌐 Making boosts request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);

    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });

    // console.log(`📡 Boosts response status: ${res.status} ${res.statusText}`);
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Boosts request failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Boosts fetch failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data: BoostsResponse = await res.json();
    // console.log(`✅ Boosts loaded: ${data.boosts.length}`);
    return data.boosts;
}

export async function fetchUserBoosts(signal?: AbortSignal): Promise<UserBoost[]> {
    const currentToken = getCurrentToken();
    // console.log(`⚡ Fetching user boosts with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/boosts/my`;
    // console.log(`🌐 Making user boosts request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);

    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });

    // console.log(`📡 User boosts response status: ${res.status} ${res.statusText}`);
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ User boosts request failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`User boosts fetch failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data: UserBoostsResponse = await res.json();
    // console.log(`✅ User boosts loaded: ${data.boosts.length}`);
    return data.boosts;
}

export async function fetchLootboxes(signal?: AbortSignal): Promise<Lootbox[]> {
    const currentToken = getCurrentToken();
    // console.log(`📦 Fetching lootboxes with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/lootboxes`;
    // console.log(`🌐 Making lootboxes request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);

    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });

    // console.log(`📡 Lootboxes response status: ${res.status} ${res.statusText}`);
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Lootboxes request failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Lootboxes fetch failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data: LootboxesResponse = await res.json();
    // console.log(`✅ Lootboxes loaded: ${data.length}`, data);
    
    // Детальное логирование структуры данных
    if (data && data.length > 0) {
        // console.log('📋 Detailed lootboxes structure:');
        data.forEach((_lb, _idx) => {
            // console.log(`\n📦 Lootbox #${idx + 1} (${lb.code}):`, {
            //     id: lb.id,
            //     code: lb.code,
            //     is_active: lb.is_active,
            //     hasConfig: !!lb.config,
            //     configStructure: lb.config ? {
            //         hasTitle: !!lb.config.title,
            //         hasDescription: !!lb.config.description,
            //         hasPrice: typeof lb.config.price === 'number',
            //         hasRewards: !!lb.config.rewards,
            //         rewardsType: Array.isArray(lb.config.rewards) ? 'array' : typeof lb.config.rewards,
            //         rewardsLength: Array.isArray(lb.config.rewards) ? lb.config.rewards.length : 'N/A',
            //         fullConfig: lb.config
            //     } : 'No config'
            // });
        });
    }
    
    return data;
}

export async function purchaseBoost(boostId: string, signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    // console.log(`🛒 Purchasing boost ${boostId} with token: ${currentToken.name} (${currentToken.description})`);
    const url = `${API_URL}/api/boosts/purchase`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ boost_id: boostId }),
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `${res.status} ${res.statusText}`);
    }
}

export interface UserProfile {
    // Main info
    id: string;
    username?: string;
    first_name: string;
    last_name?: string;
    is_streamer: boolean;
    photo_url?: string;
    // Game info
    level?: number;
    rank?: string;
    gold_balance: number;
    stars?: number;
    talent_points?: number;
    faction_points?: number;
    experience?: number;
    attack?: number;
    defense?: number;
    // Referral info
    referrals_count?: number;
    referral_total_income?: number;
    referral_pending_income?: number;
    referral_available_income?: number;
    referral_percentage?: number;
    referral_link?: string;
    // Service info
    sound?: boolean;
    tutorial_completed?: boolean;
    language?: string; // e.g. 'EN' | 'RU'
    created_at?: string; // ISO datetime
    // Boosts
    boosts?: BoostResponse[];
    // Legacy optional
    telegram_id?: number;
}

export interface Referral {
    id: string;
    name: string;
    stars: number;
    referred_at: string; // ISO datetime string
}

export interface ReferralsResponse {
    referrals: Referral[];
    total: number;
}

export interface LevelProgressionItem {
    level: number;
    xp: number;
    talent_points: number;
}

export interface LevelProgressionResponse {
    items: LevelProgressionItem[];
}

export interface TalentPointsStatusResponse {
    total_points: number;
    next_change_time: number | null;
}

export interface TalentPointsDistributeRequest {
    attack: number;
    defense: number;
}

export interface TalentPointsDistributeResponse {
    talent_points: number;
    attack: number;
    defense: number;
}

export interface CoalitionFactionInfo {
    id: string;
    name: string;
    owner_name: string;
    members_count: number;
}

export interface MyCoalitionResponse {
    id: string;
    owner_faction_id: string;
    name: string;
    created_at: string;
    factions: CoalitionFactionInfo[];
}

export interface AdminUser {
	user_id: string;
	telegram_id: string;
	first_name: string | null;
	photo_url: string | null;
	experience?: number;
	stars?: number;
	attack: number;
	defense: number;
	faction_id: string | null;
	faction_name: string | null;
	role: 'OWNER' | 'OFFICER' | 'MEMBER' | null;
	faction_points: number;
	gold_balance: number;
	level: number;
	is_streamer: boolean;
	rank: string;
}

export interface AdminUsersResponse {
	users: AdminUser[];
	total: number;
}

export interface UserStats {
	cells_captured: number;
	solo_captures: number;
	solo_defenses: number;
	battles_initiated: number;
	last_hit_count: number;
	total_damage: number;
	total_defense: number;
	total_tile_upgrade_gold: number;
	last_seen_at?: string | null;
}

export interface TileUpgradeContributor {
    user_id: string;
    username: string | null;
    first_name: string;
    rank: string;
    is_streamer: boolean;
    photo_url: string | null;
    gold_attached: number;
}

export interface TileUpgradeStatus {
    tile_id: string;
    target_level: number;
    gold_cost: number;
    gold_collected: number;
    duration: number;
    time_left: number;
    status: string;
    contributions: TileUpgradeContributor[];
}

export interface MineUpgradeStatus {
    mine_id: string;
    target_type: string;
    gold_cost: number;
    gold_collected: number;
    duration: number;
    time_left: number;
    status: string;
    contributions: TileUpgradeContributor[];
}

export interface TileCombatDamage {
    faction_id: string;
    total_damage: number;
}

export interface TileCombatStatus {
    tile_id: string;
    start_time: number;
    end_time: number;
    defending_faction_id: string | null;
    is_active: boolean;
    current_hp: number;
    damages: TileCombatDamage[];
}

export async function setTileCapital(tileId: string, fractionId: string, signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    // console.log(`🏛️ Setting tile capital for tile ${tileId}, fraction ${fractionId} with token: ${currentToken.name} (${currentToken.description})`);
    
    if (USE_MOCKS) {
        // simulate success
        await new Promise(r => setTimeout(r, 120));
        return;
    }
	const url = `${API_URL}/api/game/tile/${encodeURIComponent(tileId)}/set-capital`;
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({ fraction_id: fractionId }),
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Set capital failed: ${res.status} ${res.statusText} ${text}`);
	}
}

export async function attackTile(tileId: string, signal?: AbortSignal): Promise<AttackResponse> {
    const currentToken = getCurrentToken();
    // console.log(`⚔️ Attacking tile ${tileId} with token: ${currentToken.name} (${currentToken.description})`);

    // if (USE_MOCKS) {
    //     // simulate success
    //     await new Promise(r => setTimeout(r, 120));
    //     return { success: true, message: "Mock attack", total_damage: 25, battle_end_time: Date.now() + 3600000 };
    // }
    const url = `${API_URL}/api/combat/tile/${encodeURIComponent(tileId)}/attack`;
    
    // console.log(`🌐 Making attack request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Attack request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            tileId: tileId
        });
        
        // Проверяем статус 429 (Too Many Requests) - это ошибка о том, что пользователь уже в бою
        if (res.status === 429) {
            try {
                const errorData = JSON.parse(text);
                const detail = errorData.detail || text;
                throw new AlreadyInBattleError(detail);
            } catch (e) {
                if (e instanceof AlreadyInBattleError) {
                    throw e;
                }
                throw new AlreadyInBattleError(text || 'User can attack only once per certain minutes');
            }
        }
        
        throw new Error(`Attack failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const response: AttackResponse = await res.json();
    
    console.group('📊 ATTACK API RESPONSE');
    // console.log(`🎯 Target tile: ${tileId}`);
    // console.log(`✅ Success: ${response.success}`);
    // console.log(`📝 Message: ${response.message}`);
    // console.log(`⚔️ Total damage: ${response.total_damage}`);
    // console.log(`⏰ Battle end time: ${response.battle_end_time} (${new Date(response.battle_end_time * 1000).toLocaleString()})`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export async function attackMine(mineId: string, signal?: AbortSignal): Promise<AttackResponse> {
    const currentToken = getCurrentToken();
    // console.log(`⚔️ Attacking mine ${mineId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/combat/mine/${encodeURIComponent(mineId)}/attack`;
    
    // console.log(`🌐 Making mine attack request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Mine attack request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            mineId: mineId
        });
        
        // Проверяем статус 429 (Too Many Requests) - это ошибка о том, что пользователь уже в бою
        if (res.status === 429) {
            try {
                const errorData = JSON.parse(text);
                const detail = errorData.detail || text;
                throw new AlreadyInBattleError(detail);
            } catch (e) {
                if (e instanceof AlreadyInBattleError) {
                    throw e;
                }
                throw new AlreadyInBattleError(text || 'User can attack only once per certain minutes');
            }
        }
        
        throw new Error(`Mine attack failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const response: AttackResponse = await res.json();
    
    console.group('📊 MINE ATTACK API RESPONSE');
    // console.log(`🎯 Target mine: ${mineId}`);
    // console.log(`✅ Success: ${response.success}`);
    // console.log(`📝 Message: ${response.message}`);
    // console.log(`⚔️ Total damage: ${response.total_damage}`);
    // console.log(`⏰ Battle end time: ${response.battle_end_time} (${new Date(response.battle_end_time * 1000).toLocaleString()})`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export async function defendTile(tileId: string, signal?: AbortSignal): Promise<DefenseResponse> {
    const currentToken = getCurrentToken();
    // console.log(`🛡️ Defending tile ${tileId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/combat/tile/${encodeURIComponent(tileId)}/defend`;
    
    // console.log(`🌐 Making defend request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Defend request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            tileId: tileId
        });
        
        // Проверяем статус 429 (Too Many Requests) - это ошибка о том, что пользователь уже в бою
        if (res.status === 429) {
            try {
                const errorData = JSON.parse(text);
                const detail = errorData.detail || text;
                throw new AlreadyInBattleError(detail);
            } catch (e) {
                if (e instanceof AlreadyInBattleError) {
                    throw e;
                }
                throw new AlreadyInBattleError(text || 'User can defend only once per certain minutes');
            }
        }
        
        throw new Error(`Defend failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const response: DefenseResponse = await res.json();
    
    console.group('📊 DEFEND API RESPONSE');
    // console.log(`🎯 Target tile: ${tileId}`);
    // console.log(`✅ Success: ${response.success}`);
    // console.log(`📝 Message: ${response.message}`);
    // console.log(`💚 Heal amount: ${response.heal_amount}`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export async function defendMine(mineId: string, signal?: AbortSignal): Promise<DefenseResponse> {
	const currentToken = getCurrentToken();
	// console.log(`🛡️ Defending mine ${mineId} with token: ${currentToken.name} (${currentToken.description})`);

	const url = `${API_URL}/api/combat/mine/${encodeURIComponent(mineId)}/defend`;
	
	// console.log(`🌐 Making mine defend request to: ${url}`);
	// console.log(`🔑 Authorization header: ${getAuthHeader()}`);
	
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	
	// console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
	
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		console.error(`❌ Mine defend request failed:`, {
			status: res.status,
			statusText: res.statusText,
			response: text,
			url: url,
			mineId: mineId
		});
		
		// Проверяем статус 429 (Too Many Requests) - это ошибка о том, что пользователь уже в бою
		if (res.status === 429) {
			try {
				const errorData = JSON.parse(text);
				const detail = errorData.detail || text;
				throw new AlreadyInBattleError(detail);
			} catch (e) {
				if (e instanceof AlreadyInBattleError) {
					throw e;
				}
				throw new AlreadyInBattleError(text || 'User can defend only once per certain minutes');
			}
		}
		
		throw new Error(`Mine defend failed: ${res.status} ${res.statusText} ${text}`);
	}
	
	const response: DefenseResponse = await res.json();
	
	console.group('📊 MINE DEFEND API RESPONSE');
	// console.log(`🎯 Target mine: ${mineId}`);
	// console.log(`✅ Success: ${response.success}`);
	// console.log(`📝 Message: ${response.message}`);
	// console.log(`💚 Heal amount: ${response.heal_amount}`);
	// console.log(`📦 Full response:`, response);
	console.groupEnd();
	
	return response;
}

export async function fetchAllUsers(signal?: AbortSignal): Promise<AdminUsersResponse> {
	const currentToken = getCurrentToken();
	// console.log(`👥 Fetching all users with token: ${currentToken.name} (${currentToken.description})`);

	const url = `${API_URL}/api/user/all`;
	// console.log(`🌐 Making request to: ${url}`);
	
	const res = await fetch(url, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	
	// console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
	
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		console.error(`❌ Fetch all users request failed:`, {
			status: res.status,
			statusText: res.statusText,
			response: text,
			url: url
		});
		throw new Error(`Fetch all users failed: ${res.status} ${res.statusText} ${text}`);
	}
	
	const rawResponse: { users: Array<{
		id?: string;
		user_id?: string;
		first_name: string | null;
		photo_url: string | null;
		faction_id?: string | null;
		faction_name?: string | null;
		role?: 'OWNER' | 'OFFICER' | 'MEMBER' | null;
		experience?: number | string;
		xp?: number | string;
		current_xp?: number | string;
		gold_balance?: number | string;
		gold?: number | string;
		stars?: number | string;
		attack: number;
		defense: number;
		faction_points: number;
		level: number | string;
		is_streamer: boolean;
		rank: string;
	}> } = await res.json();

	// Normalize /api/user/all payload to the format expected by faction rating UI.
	const response: AdminUsersResponse = {
		users: (rawResponse.users || []).map((user) => {
			const normalizedUserId = user.id ?? user.user_id ?? '';
			const normalizedExperienceRaw = user.experience ?? user.xp ?? user.current_xp ?? 0;
			const normalizedExperience = Number(normalizedExperienceRaw);
			const normalizedGoldRaw = user.gold_balance ?? user.gold ?? 0;
			const normalizedGold = Number(normalizedGoldRaw);
			const normalizedLevel = Number(user.level);
			return {
			user_id: normalizedUserId,
			telegram_id: '',
			first_name: user.first_name,
			photo_url: user.photo_url,
			experience: Number.isFinite(normalizedExperience) ? normalizedExperience : 0,
			stars: Number.isFinite(Number(user.stars)) ? Number(user.stars) : 0,
			attack: user.attack,
			defense: user.defense,
			faction_id: user.faction_id ?? null,
			faction_name: user.faction_name ?? null,
			role: user.role ?? null,
			faction_points: user.faction_points,
			gold_balance: Number.isFinite(normalizedGold) ? normalizedGold : 0,
			level: Number.isFinite(normalizedLevel) ? normalizedLevel : 1,
			is_streamer: user.is_streamer,
			rank: user.rank,
		};}),
		total: (rawResponse.users || []).length,
	};
	
	console.group('📊 USERS API RESPONSE');
	// console.log(`👥 Total users: ${response.total}`);
	// console.log(`📝 Users count: ${response.users.length}`);
	// console.log(`📦 Full response:`, response);
	console.groupEnd();
	
	return response;
}

export async function fetchUserStats(userId: string, signal?: AbortSignal): Promise<UserStats> {
	const url = `${API_URL}/api/user/${encodeURIComponent(userId)}/stats`;
	const res = await fetch(url, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch user stats failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function initiateTileUpgrade(tileId: string, signal?: AbortSignal): Promise<UpgradeResponse> {
    const currentToken = getCurrentToken();
    // console.log(`🔧 Initiating tile upgrade for ${tileId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/tile/${encodeURIComponent(tileId)}/initiate`;
    
    // console.log(`🌐 Making upgrade request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Upgrade request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            tileId: tileId
        });
        throw new Error(`Upgrade failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const response: UpgradeResponse = await res.json();
    
    console.group('📊 UPGRADE API RESPONSE');
    // console.log(`🎯 Target tile: ${tileId}`);
    // console.log(`✅ Success: ${response.success}`);
    // console.log(`📝 Message: ${response.message}`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export async function contributeTileUpgrade(tileId: string, gold: number, signal?: AbortSignal): Promise<ContributeResponse> {
    const currentToken = getCurrentToken();
    // console.log(`💰 Contributing ${gold} gold to tile upgrade for ${tileId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/tile/${encodeURIComponent(tileId)}/contribute`;
    
    // console.log(`🌐 Making contribute request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    // console.log(`💰 Gold amount: ${gold}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ gold }),
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Contribute request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            tileId: tileId,
            gold: gold
        });
        throw new Error(`Contribute failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const response: ContributeResponse = await res.json();
    
    console.group('📊 CONTRIBUTE API RESPONSE');
    // console.log(`🎯 Target tile: ${tileId}`);
    // console.log(`💰 Gold contributed: ${gold}`);
    // console.log(`✅ Success: ${response.success}`);
    // console.log(`📝 Message: ${response.message}`);
    // console.log(`💰 Confirmed contributed gold: ${response.contributed_gold}`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export async function contributeMineUpgrade(mineId: string, gold: number, signal?: AbortSignal): Promise<ContributeResponse> {
    const currentToken = getCurrentToken();
    // console.log(`💰 Contributing ${gold} gold to mine upgrade for ${mineId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/mine/${encodeURIComponent(mineId)}/contribute`;
    
    // console.log(`🌐 Making contribute request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    // console.log(`💰 Gold amount: ${gold}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ gold }),
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Contribute request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            mineId: mineId,
            gold: gold
        });
        throw new Error(`Contribute failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const response: ContributeResponse = await res.json();
    
    console.group('📊 CONTRIBUTE API RESPONSE');
    // console.log(`🎯 Target mine: ${mineId}`);
    // console.log(`💰 Gold contributed: ${gold}`);
    // console.log(`✅ Success: ${response.success}`);
    // console.log(`📝 Message: ${response.message}`);
    // console.log(`💰 Confirmed contributed gold: ${response.contributed_gold}`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export async function fetchUserProfile(signal?: AbortSignal): Promise<UserProfile> {
    const currentToken = getCurrentToken();
    // console.log(`👤 Fetching user profile with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/user/profile`;
    
    // console.log(`🌐 Making profile request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Profile request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url
        });
        throw new Error(`Profile fetch failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const profile: UserProfile = await res.json();
    
    console.group('📊 USER PROFILE API RESPONSE');
    // console.log(`👤 User: ${profile.first_name} (${profile.id})`);
    // console.log(`💰 Gold balance: ${profile.gold_balance}`);
    // console.log(`👑 Is streamer: ${profile.is_streamer}`);
    if (profile.talent_points !== undefined) {
        // console.log(`🧠 Talent points: ${profile.talent_points}`);
    }
    // console.log(`📦 Full profile:`, profile);
    console.groupEnd();
    
    return profile;
}

export async function completeTutorial(signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    // console.log(`✅ Completing tutorial with token: ${currentToken.name} (${currentToken.description})`);
    const url = `${API_URL}/api/user/tutorial/complete`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });

    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Tutorial complete failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Tutorial complete failed: ${res.status} ${res.statusText} ${text}`);
    }
}

export interface UpdateUserProfileBody {
    username: string;
    sound: boolean;
    language: string; // backend enum value, 'ENGLISH' | 'RUSSIAN'
}

export async function updateUserProfile(body: UpdateUserProfileBody, signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    // console.log(`🛠️ Updating user profile with token: ${currentToken.name} (${currentToken.description})`);
    const url = `${API_URL}/api/user/profile`;
    const res = await fetch(url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify(body),
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Profile update failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Profile update failed: ${res.status} ${res.statusText} ${text}`);
    }
    // console.log('✅ Profile updated successfully');
}

export async function uploadUserAvatar(file: File, signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    // console.log(`🖼️ Uploading avatar (${file.name}, ${file.type}, ${file.size}b) with token: ${currentToken.name} (${currentToken.description})`);
    const url = `${API_URL}/api/user/profile/avatar`;
    const form = new FormData();
    // Если браузер не смог определить MIME (например .JPG на Windows возвращает ''),
    // вычисляем его по расширению — иначе сервер получит application/octet-stream и отклонит файл.
    const resolvedType = file.type || (() => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
        if (ext === 'png') return 'image/png';
        return file.type;
    })();
    const uploadFile = resolvedType !== file.type
        ? new File([file], file.name, { type: resolvedType })
        : file;
    form.append('file', uploadFile);
    const res = await fetch(url, {
        method: 'PUT',
        headers: {
            Authorization: getAuthHeader(),
        },
        body: form,
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Avatar upload failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Avatar upload failed: ${res.status} ${res.statusText} ${text}`);
    }
    // console.log('✅ Avatar uploaded successfully');
}

export async function fetchReferrals(signal?: AbortSignal): Promise<ReferralsResponse> {
    const currentToken = getCurrentToken();
    // console.log(`👥 Fetching referrals with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/user/referrals`;
    // console.log(`🌐 Making referrals request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);

    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });

    // console.log(`📡 Referrals response status: ${res.status} ${res.statusText}`);
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error('❌ Referrals request failed:', { status: res.status, statusText: res.statusText, response: text });
        throw new Error(`Referrals fetch failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data: ReferralsResponse = await res.json();
    // console.log(`✅ Referrals loaded: ${data.referrals.length} (total: ${data.total})`);
    return data;
}

export async function fetchLevelProgression(signal?: AbortSignal): Promise<LevelProgressionItem[]> {
    const url = `${API_URL}/api/user/level-progression`;
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Level progression fetch failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data: LevelProgressionResponse = await res.json();
    return data.items || [];
}

export async function fetchTalentPointsStatus(signal?: AbortSignal): Promise<TalentPointsStatusResponse> {
    const url = `${API_URL}/api/user/talent-points/status`;
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Talent points status fetch failed: ${res.status} ${res.statusText} ${text}`);
    }
    return res.json();
}

export async function distributeTalentPoints(body: TalentPointsDistributeRequest, signal?: AbortSignal): Promise<TalentPointsDistributeResponse> {
    const url = `${API_URL}/api/user/talent-points/distribute`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify(body),
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Distribute failed: ${res.status} ${res.statusText} ${text}`);
    }
    return res.json();
}

export async function fetchMyCoalition(signal?: AbortSignal): Promise<MyCoalitionResponse | null> {
    const url = `${API_URL}/api/coalitions/my`;
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (res.status === 404) return null;
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.warn('fetchMyCoalition failed:', res.status, res.statusText, text);
        return null;
    }
    const data: MyCoalitionResponse = await res.json();
    console.group('📊 MY COALITION API RESPONSE');
    // console.log(`👥 My coalition:`, data);
    console.groupEnd();
    return data;
}

export async function getTileUpgradeStatus(tileId: string, signal?: AbortSignal): Promise<TileUpgradeStatus | null> {
    const currentToken = getCurrentToken();
    // console.log(`🔍 Checking upgrade status for tile ${tileId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/tile/${encodeURIComponent(tileId)}`;
    
    // console.log(`🌐 Making upgrade status request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (res.status === 404) {
        return null;
    }
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Upgrade status request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            tileId: tileId
        });
        
        throw new Error(`Upgrade status check failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const status: TileUpgradeStatus = await res.json();
    
    console.group('📊 UPGRADE STATUS API RESPONSE');
    // console.log(`🎯 Tile ID: ${status.tile_id}`);
    // console.log(`🔧 Target level: ${status.target_level}`);
    // console.log(`💰 Gold collected: ${status.gold_collected}/${status.gold_cost}`);
    // console.log(`⏱️ Duration: ${status.duration}s`);
    // console.log(`⏳ Time left: ${status.time_left}s`);
    // console.log(`📊 Status: ${status.status}`);
    // console.log(`👥 Contributors: ${status.contributions?.length || 0}`);
    // console.log(`📦 Full status:`, status);
    console.groupEnd();
    
    return status;
}

export async function getMineUpgradeStatus(mineId: string, signal?: AbortSignal): Promise<MineUpgradeStatus | null> {
    const currentToken = getCurrentToken();
    // console.log(`🔍 Checking upgrade status for mine ${mineId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/mine/${encodeURIComponent(mineId)}`;
    
    // console.log(`🌐 Making upgrade status request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (res.status === 404) {
        return null;
    }
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Upgrade status request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            mineId: mineId
        });
        
        throw new Error(`Upgrade status check failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const status: MineUpgradeStatus = await res.json();
    
    console.group('📊 MINE UPGRADE STATUS API RESPONSE');
    // console.log(`🎯 Mine ID: ${status.mine_id}`);
    // console.log(`🔧 Target type: ${status.target_type}`);
    // console.log(`💰 Gold collected: ${status.gold_collected}/${status.gold_cost}`);
    // console.log(`⏱️ Duration: ${status.duration}s`);
    // console.log(`⏳ Time left: ${status.time_left}s`);
    // console.log(`📊 Status: ${status.status}`);
    // console.log(`👥 Contributors: ${status.contributions?.length || 0}`);
    // console.log(`📦 Full status:`, status);
    console.groupEnd();
    
    return status;
}

export async function getTileCombatStatus(tileId: string, signal?: AbortSignal): Promise<TileCombatStatus> {
    const currentToken = getCurrentToken();
    // console.log(`⚔️ Checking combat status for tile ${tileId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/combat/tile/${encodeURIComponent(tileId)}`;
    
    // console.log(`🌐 Making combat status request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Combat status request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            tileId: tileId
        });
        
        throw new Error(`Combat status check failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const combatStatus: TileCombatStatus = await res.json();
    
    console.group('⚔️ COMBAT STATUS API RESPONSE');
    // console.log(`🎯 Tile ID: ${combatStatus.tile_id}`);
    // console.log(`🛡️ Defending Faction ID: ${combatStatus.defending_faction_id}`);
    // console.log(`❤️ Current HP: ${combatStatus.current_hp}`);
    // console.log(`⏰ Start time: ${new Date(combatStatus.start_time * 1000).toLocaleString()}`);
    // console.log(`⏰ End time: ${new Date(combatStatus.end_time * 1000).toLocaleString()}`);
    // console.log(`📊 Is Active: ${combatStatus.is_active}`);
    // console.log(`💥 Total damages by factions:`, combatStatus.damages);
    combatStatus.damages.forEach(d => {
        // console.log(`  - Faction ${d.faction_id}: ${d.total_damage} damage`);
    });
    // console.log(`📦 Full combat status:`, combatStatus);
    console.groupEnd();
    
    return combatStatus;
}

export async function getMineCombatStatus(mineId: string, signal?: AbortSignal): Promise<TileCombatStatus> {
    const currentToken = getCurrentToken();
    console.log(`⚔️ Checking combat status for mine ${mineId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/combat/mine/${encodeURIComponent(mineId)}`;
    
    console.log(`🌐 Making mine combat status request to: ${url}`);
    console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Mine combat status request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url,
            mineId: mineId
        });
        
        throw new Error(`Mine combat status check failed: ${res.status} ${res.statusText} ${text}`);
    }
    
    const combatStatus: TileCombatStatus = await res.json();
    
    console.group('⚔️ MINE COMBAT STATUS API RESPONSE');
    console.log(`🎯 Mine ID: ${combatStatus.tile_id}`);
    console.log(`🛡️ Defending Faction ID: ${combatStatus.defending_faction_id}`);
    console.log(`❤️ Current HP: ${combatStatus.current_hp}`);
    console.log(`⏰ Start time: ${new Date(combatStatus.start_time * 1000).toLocaleString()}`);
    console.log(`⏰ End time: ${new Date(combatStatus.end_time * 1000).toLocaleString()}`);
    console.log(`📊 Is Active: ${combatStatus.is_active}`);
    console.log(`💥 Total damages by factions:`, combatStatus.damages);
    combatStatus.damages.forEach(d => {
        console.log(`  - Faction ${d.faction_id}: ${d.total_damage} damage`);
    });
    console.log(`📦 Full combat status:`, combatStatus);
    console.groupEnd();
    
    return combatStatus;
}

export interface UpgradeCapitalResponse {
    detail?: string;
}

export async function upgradeCapital(signal?: AbortSignal): Promise<UpgradeCapitalResponse> {
    const currentToken = getCurrentToken();
    // console.log(`🏛️ Upgrading capital with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/capital`;
    
    // console.log(`🌐 Making upgrade capital request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: `${res.status} ${res.statusText}` }));
        console.error(`❌ Upgrade capital request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: errorData,
            url: url
        });
        
        throw errorData;
    }
    
    const response: UpgradeCapitalResponse = await res.json();
    
    console.group('🏛️ UPGRADE CAPITAL API RESPONSE');
    // console.log(`✅ Capital upgraded successfully`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}

export interface InitiateMineUpgradeResponse {
    detail?: string;
}

export async function initiateMineUpgrade(mineId: string, signal?: AbortSignal): Promise<InitiateMineUpgradeResponse> {
    const currentToken = getCurrentToken();
    // console.log(`⛏️ Initiating mine upgrade for ${mineId} with token: ${currentToken.name} (${currentToken.description})`);

    const url = `${API_URL}/api/game/upgrade/mine/${encodeURIComponent(mineId)}/initiate`;
    
    // console.log(`🌐 Making mine upgrade request to: ${url}`);
    // console.log(`🔑 Authorization header: ${getAuthHeader()}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        let errorData: { detail?: string; message?: string };
        try {
            errorData = await res.json();
        } catch {
            errorData = { detail: `${res.status} ${res.statusText}` };
        }
        console.error(`❌ Mine upgrade request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: errorData,
            url: url,
            mineId: mineId
        });
        
        // Создаем объект ошибки с полем detail для совместимости
        const error = {
            detail: errorData.detail || errorData.message || `Upgrade failed: ${res.status} ${res.statusText}`,
            ...errorData
        };
        throw error;
    }
    
    const response: InitiateMineUpgradeResponse = await res.json();
    
    console.group('⛏️ MINE UPGRADE API RESPONSE');
    // console.log(`🎯 Target mine: ${mineId}`);
    // console.log(`✅ Mine upgrade initiated successfully`);
    // console.log(`📦 Full response:`, response);
    console.groupEnd();
    
    return response;
}
