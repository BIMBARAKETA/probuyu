import { getCurrentToken } from '../mock/tokens';
import { getWebSocketUrl } from '../config';

// WebSocket message types
export type WSMessageType = 
  | 'TILE_CAPTURE_INITIATED'
  | 'TILE_ATTACKED'
  | 'TILE_DEFENDED'
  | 'TILE_CAPTURED'
  | 'TILE_CAPTURE_FAILED'
  | 'TILE_LOST'
  | 'MINE_CAPTURE_INITIATED'
  | 'MINE_ATTACKED'
  | 'MINE_DEFENDED'
  | 'MINE_CAPTURED'
  | 'MINE_LOST'
  | 'MINE_CAPTURE_FAILED'
  | 'TILE_UPGRADE_INITIATED'
  | 'TILE_UPGRADE_CONTRIBUTION'
  | 'TILE_UPGRADE_FUNDED'
  | 'TILE_UPGRADE_FINISH'
  | 'TILE_UPGRADE_FAILED'
  | 'TILE_UPGRADE_PAUSED'
  | 'TILE_UPGRADE_RESUMED'
  | 'MINE_UPGRADE_INITIATED'
  | 'MINE_UPGRADE_CONTRIBUTION'
  | 'MINE_UPGRADE_FUNDED'
  | 'MINE_UPGRADE_FINISH'
  | 'MINE_UPGRADE_FAILED'
  | 'MINE_UPGRADE_PAUSED'
  | 'MINE_UPGRADE_RESUMED'
  | 'BALANCE_UPDATED'
  | 'CAPITAL_SET'
  | 'MESSAGE_SENT'
  | 'FACTION_MESSAGE_SENT'
  | 'TILE_IMMUNITY_EXPIRED'
  | 'MINE_IMMUNITY_EXPIRED'
  | 'TILE_IMMUNITY_ACTIVATED'
  | 'MINE_IMMUNITY_ACTIVATED';

// WebSocket message interfaces
export interface TileCaptureInitiatedData {
  tile_id: string;
  attacking_faction_id: string;
  defending_faction_id: string | null;
  x: number;
  y: number;
  end_time: number;
  server_time?: number; // Optional: текущее время сервера (Unix timestamp в секундах)
  full_hp: number;
  dealed_damage: number;
  current_hp?: number; // Optional: fallback to full_hp - dealed_damage
}

export interface MineCaptureInitiatedData {
  mine_id: string;
  attacking_faction_id: string;
  defending_faction_id: string | null;
  x: number;
  y: number;
  end_time: number;
  server_time?: number; // Optional: текущее время сервера (Unix timestamp в секундах)
  full_hp: number;
  dealed_damage: number;
  current_hp?: number; // Optional: fallback to full_hp - dealed_damage
}

export interface MineAttackedData {
  mine_id: string;
  attacking_faction_id: string;
  defending_faction_id: string;
  damage: number;
  current_hp: number;
  x: number;
  y: number;
}

export interface MineDefendedData {
  mine_id: string;
  attacking_faction_ids: string[];
  defending_faction_id: string;
  heal_amount: number;
  current_hp: number;
  x: number;
  y: number;
  // Server may include battle timing on defend events
  end_time?: number;
  server_time?: number;
}

export interface MineCapturedData {
  mine_id: string;
  x: number;
  y: number;
  faction_id?: string; // ID фракции, которая захватила шахту
}

export interface MineLostData {
  mine_id: string;
  x: number;
  y: number;
  new_owner_faction_id: string;
}

export interface MineCaptureFailedData {
  mine_id: string;
  x: number;
  y: number;
  total_damage: number;
  required_hp: number;
  // Newcomer buff / battle summary (server may include these fields)
  bonus_damage?: number;
  defense_contributed?: number;
  bonus_heal?: number;
}

export interface MineUpgradeInitiatedData {
  mine_id: string;
  target_type: string;
  x: number;
  y: number;
  end_time: number;
  phase_duration?: number;
  contribution_duration?: number;
  build_duration?: number;
  total_duration?: number;
  gold_cost: number;
  gold_collected: number;
  next_level_hp?: number;
  next_earnings_per_minute?: number;
}

export interface MineUpgradePausedData {
  mine_id: string;
  x?: number;
  y?: number;
}

export interface MineUpgradeResumedData extends Partial<MineUpgradeInitiatedData> {
  mine_id: string;
  status?: string;
  server_time?: number; // optional unix seconds
  end_time?: number;
  goal?: number;
  progress?: number;
  x?: number;
  y?: number;
}

export interface MineUpgradeContributionData {
  mine_id: string;
  user_id: string;
  gold_attached: number;
  x: number;
  y: number;
}

export interface MineUpgradeFundedData {
  mine_id: string;
  target_type: string;
  x: number;
  y: number;
  end_time?: number;
  phase_duration?: number;
  contribution_duration?: number;
  build_duration?: number;
  total_duration?: number;
}

export interface MineUpgradeFinishData {
  mine_id: string;
  target_type: string;
  x: number;
  y: number;
  faction_id: string;
}

export interface MineUpgradeFailedData {
  mine_id: string;
  target_type: string;
  x: number;
  y: number;
}

export interface TileUpgradeInitiatedData {
  tile_id: string;
  target_level: number;
  x: number;
  y: number;
  end_time: number;
  phase_duration?: number;
  contribution_duration?: number;
  build_duration?: number;
  total_duration?: number;
  gold_cost: number;
  gold_collected: number;
  next_level_hp?: number;
}

export interface TileUpgradePausedData {
  tile_id: string;
  x?: number;
  y?: number;
}

export interface TileUpgradeResumedData extends Partial<TileUpgradeInitiatedData> {
  tile_id: string;
  status?: string;
  server_time?: number; // optional unix seconds
  end_time?: number;
  goal?: number;
  progress?: number;
  x?: number;
  y?: number;
}

export interface TileUpgradeContributionData {
  tile_id: string;
  user_id: string;
  gold_cost: number;
  gold_collected: number;
  x: number;
  y: number;
}

export interface TileUpgradeFundedData {
  tile_id: string;
  target_level: number;
  x: number;
  y: number;
  end_time?: number;
  phase_duration?: number;
  contribution_duration?: number;
  build_duration?: number;
  total_duration?: number;
}

export interface TileUpgradeFinishData {
  tile_id: string;
  target_level: number;
  x: number;
  y: number;
  faction_id: string;
}

export interface TileUpgradeFailedData {
  tile_id: string;
  target_level: number;
  x: number;
  y: number;
}

export interface TileAttackedData {
  tile_id: string;
  attacking_faction_id: string;
  defending_faction_id: string;
  damage: number;
  current_hp: number;
  x: number;
  y: number;
}

export interface TileDefendedData {
  tile_id: string;
  attacking_faction_ids: string[];
  defending_faction_id: string;
  heal_amount: number;
  current_hp: number;
  x: number;
  y: number;
  // Server may include battle timing on defend events
  end_time?: number;
  server_time?: number;
}

export interface TileCapturedData {
  tile_id: string;
  x: number;
  y: number;
  faction_id?: string; // ID фракции, которая захватила тайл
}

export interface TileCaptureFailedData {
  tile_id: string;
  x: number;
  y: number;
  total_damage: number;
  required_hp: number;
  // Newcomer buff / battle summary (server may include these fields)
  bonus_damage?: number;
  defense_contributed?: number;
  bonus_heal?: number;
}

export interface TileLostData {
  tile_id: string;
  x: number;
  y: number;
  new_owner_faction_id: string;
}

export interface BalanceUpdatedData {
  gold_earned: number;
  new_balance: number;
}

export interface CapitalSetData {
  tile_id: string;
  tile_x: number;
  tile_y: number;
  faction_id: string;
  faction_name: string;
}

export interface MessageSentData {
  id: string;
  user_id: string;
  text: string;
  created_at: string;
}

export interface ImmunityExpiredData {
  tile_id?: string;
  mine_id?: string;
  x: number;
  y: number;
  owner_faction_id: string | null;
}

export interface ImmunityActivatedData {
  tile_id?: string;
  mine_id?: string;
  x: number;
  y: number;
  owner_faction_id: string | null;
  // Сервер шлёт их при активации иммунитета после финала боя
  winning_faction_id?: string | null;
  defeated_faction_id?: string | null;
  immunity_expires_at: number; // Unix timestamp в секундах
  server_time?: number; // Опциональное: текущее время сервера (Unix timestamp в секундах)
}

export interface WSMessage<T = any> {
  type: WSMessageType;
  user_id: string | null;
  faction_id: string;
  data: T;
}

// Event handlers
export interface WSEventHandlers {
  onTileCaptureInitiated?: (data: TileCaptureInitiatedData, message: WSMessage<TileCaptureInitiatedData>) => void;
  onTileAttacked?: (data: TileAttackedData, message: WSMessage<TileAttackedData>) => void;
  onTileDefended?: (data: TileDefendedData, message: WSMessage<TileDefendedData>) => void;
  onTileCaptured?: (data: TileCapturedData, message: WSMessage<TileCapturedData>) => void;
  onTileCaptureFailed?: (data: TileCaptureFailedData, message: WSMessage<TileCaptureFailedData>) => void;
  onTileLost?: (data: TileLostData, message: WSMessage<TileLostData>) => void;
  onMineCaptureInitiated?: (data: MineCaptureInitiatedData, message: WSMessage<MineCaptureInitiatedData>) => void;
  onMineAttacked?: (data: MineAttackedData, message: WSMessage<MineAttackedData>) => void;
  onMineDefended?: (data: MineDefendedData, message: WSMessage<MineDefendedData>) => void;
  onMineCaptured?: (data: MineCapturedData, message: WSMessage<MineCapturedData>) => void;
  onMineLost?: (data: MineLostData, message: WSMessage<MineLostData>) => void;
  onMineCaptureFailed?: (data: MineCaptureFailedData, message: WSMessage<MineCaptureFailedData>) => void;
  onMineUpgradeInitiated?: (data: MineUpgradeInitiatedData, message: WSMessage<MineUpgradeInitiatedData>) => void;
  onMineUpgradeContribution?: (data: MineUpgradeContributionData, message: WSMessage<MineUpgradeContributionData>) => void;
  onMineUpgradeFunded?: (data: MineUpgradeFundedData, message: WSMessage<MineUpgradeFundedData>) => void;
  onMineUpgradeFinish?: (data: MineUpgradeFinishData, message: WSMessage<MineUpgradeFinishData>) => void;
  onMineUpgradeFailed?: (data: MineUpgradeFailedData, message: WSMessage<MineUpgradeFailedData>) => void;
  onMineUpgradePaused?: (data: MineUpgradePausedData, message: WSMessage<MineUpgradePausedData>) => void;
  onMineUpgradeResumed?: (data: MineUpgradeResumedData, message: WSMessage<MineUpgradeResumedData>) => void;
  onTileUpgradeInitiated?: (data: TileUpgradeInitiatedData, message: WSMessage<TileUpgradeInitiatedData>) => void;
  onTileUpgradeContribution?: (data: TileUpgradeContributionData, message: WSMessage<TileUpgradeContributionData>) => void;
  onTileUpgradeFunded?: (data: TileUpgradeFundedData, message: WSMessage<TileUpgradeFundedData>) => void;
  onTileUpgradeFinish?: (data: TileUpgradeFinishData, message: WSMessage<TileUpgradeFinishData>) => void;
  onTileUpgradeFailed?: (data: TileUpgradeFailedData, message: WSMessage<TileUpgradeFailedData>) => void;
  onTileUpgradePaused?: (data: TileUpgradePausedData, message: WSMessage<TileUpgradePausedData>) => void;
  onTileUpgradeResumed?: (data: TileUpgradeResumedData, message: WSMessage<TileUpgradeResumedData>) => void;
  onBalanceUpdated?: (data: BalanceUpdatedData, message: WSMessage<BalanceUpdatedData>) => void;
  onCapitalSet?: (data: CapitalSetData, message: WSMessage<CapitalSetData>) => void;
  onMessageSent?: (data: MessageSentData, message: WSMessage<MessageSentData>) => void;
  onTileImmunityExpired?: (data: ImmunityExpiredData, message: WSMessage<ImmunityExpiredData>) => void;
  onMineImmunityExpired?: (data: ImmunityExpiredData, message: WSMessage<ImmunityExpiredData>) => void;
  onTileImmunityActivated?: (data: ImmunityActivatedData, message: WSMessage<ImmunityActivatedData>) => void;
  onMineImmunityActivated?: (data: ImmunityActivatedData, message: WSMessage<ImmunityActivatedData>) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: Event) => void;
}

export class GameWebSocket {
  private ws: WebSocket | null = null;
  private handlers: WSEventHandlers = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 3 seconds
  private reconnectTimer: number | null = null;
  private isIntentionallyClosed = false;
  private wsUrl: string;

  constructor(wsUrl?: string) {
    this.wsUrl = wsUrl || getWebSocketUrl();
  }

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      // console.log('⚠️ [WebSocket] Already connected or connecting');
      return;
    }

    this.isIntentionallyClosed = false;

    // Get auth token from token manager
    const currentToken = getCurrentToken();
    const token = currentToken.token;
    
    if (!token) {
      console.warn('⚠️ [WebSocket] No valid token available, skipping connection');
      return;
    }

    const url = `${this.wsUrl}?token=${encodeURIComponent(token)}`;
    // console.log('🔌 [WebSocket] Connecting...');
    // console.log(`  - URL: ${this.wsUrl}`);
    // console.log(`  - User: ${currentToken.name} (${currentToken.description})`);

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        // console.log('🟢 [WebSocket] Connection opened successfully');
        // console.log(`📡 [WebSocket] Connected to: ${this.wsUrl}`);
        // console.log(`🔑 [WebSocket] Using token: ${currentToken.name}`);
        this.reconnectAttempts = 0;
        this.handlers.onConnected?.();
      };

      this.ws.onmessage = (event) => {
        // console.log('📨 [WebSocket] Raw message received:', event.data);
        try {
          const message: WSMessage = JSON.parse(event.data);
          // console.log(`📬 [WebSocket] Parsed message:`, message);
          // console.log(`  - Type: ${message.type}`);
          // console.log(`  - Faction ID: ${message.faction_id}`);
          // console.log(`  - Data:`, message.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('❌ [WebSocket] Failed to parse message:', error);
          console.error('📄 [WebSocket] Raw data:', event.data);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ [WebSocket] Connection error:', error);
        this.handlers.onError?.(error);
      };

      this.ws.onclose = () => {
        // console.log('🔴 [WebSocket] Connection closed');
        // console.log(`  - Reconnect attempts: ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
        // console.log(`  - Intentionally closed: ${this.isIntentionallyClosed}`);
        this.ws = null;
        this.handlers.onDisconnected?.();

        // Attempt to reconnect unless intentionally closed
        if (!this.isIntentionallyClosed && this.reconnectAttempts < this.maxReconnectAttempts) {
          // console.log(`🔄 [WebSocket] Scheduling reconnection...`);
          this.scheduleReconnect();
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error(`⛔ [WebSocket] Max reconnection attempts (${this.maxReconnectAttempts}) reached`);
        }
      };
    } catch (error) {
    }
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer) {
      // console.log('⏳ [WebSocket] Reconnection already scheduled');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * this.reconnectAttempts;
    // console.log(`⏱️ [WebSocket] Scheduling reconnection attempt ${this.reconnectAttempts} in ${delay}ms`);

    this.reconnectTimer = window.setTimeout(() => {
      // console.log(`🔄 [WebSocket] Attempting reconnection (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.isIntentionallyClosed = true;
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
  }

  /**
   * Register event handlers (merges with existing handlers)
   */
  setHandlers(handlers: WSEventHandlers): void {
    // Объединяем обработчики вместо полной перезаписи
    Object.keys(handlers).forEach((key) => {
      const handlerKey = key as keyof WSEventHandlers;
      const newHandler = handlers[handlerKey];
      
      if (newHandler === undefined) {
        // Если передан undefined, удаляем обработчик
        delete this.handlers[handlerKey];
      } else {
        // Иначе устанавливаем новый
        this.handlers[handlerKey] = newHandler as any;
      }
    });
    
    // console.log('🔧 [WebSocket] Handlers updated. Active handlers:', Object.keys(this.handlers).filter(k => k.startsWith('on')));
  }

  /**
   * Handle incoming WebSocket message
   */
  private handleMessage(message: WSMessage): void {
    // console.log(`🎯 [WebSocket] Handling message type: ${message.type}`);
    
    switch (message.type) {
      case 'TILE_CAPTURE_INITIATED':
        // console.log('⚔️ [WebSocket] TILE_CAPTURE_INITIATED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Attacker: ${message.data.attacking_faction_id}`);
        // console.log(`  - Defender: ${message.data.defending_faction_id}`);
        // console.log(`  - End time: ${message.data.end_time}`);
        // console.log(`  - Full HP: ${message.data.full_hp}`);
        // console.log(`  - Dealed damage: ${message.data.dealed_damage}`);
        // console.log(`  - HP Bar: ${message.data.dealed_damage}/${message.data.full_hp} (${Math.round(message.data.dealed_damage / message.data.full_hp * 100)}%)`);
        // console.log(`  - 🎬 Action: Calling handler onTileCaptureInitiated`);
        this.handlers.onTileCaptureInitiated?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_ATTACKED':
        // console.log('💥 [WebSocket] TILE_ATTACKED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Damage: ${message.data.damage}`);
        // console.log(`  - Current HP: ${message.data.current_hp}`);
        // console.log(`  - Attacker: ${message.data.attacking_faction_id}`);
        // console.log(`  - Defender: ${message.data.defending_faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onTileAttacked`);
        this.handlers.onTileAttacked?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_DEFENDED':
        // console.log('🛡️ [WebSocket] TILE_DEFENDED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Heal amount: ${message.data.heal_amount}`);
        // console.log(`  - Current HP: ${message.data.current_hp}`);
        // console.log(`  - Attackers: [${message.data.attacking_faction_ids.join(', ')}]`);
        // console.log(`  - Defender: ${message.data.defending_faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onTileDefended`);
        this.handlers.onTileDefended?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_CAPTURED':
        // console.log('🏆 [WebSocket] TILE_CAPTURED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Winner Faction: ${message.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onTileCaptured`);
        this.handlers.onTileCaptured?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_CAPTURE_FAILED':
        // console.log('❌ [WebSocket] TILE_CAPTURE_FAILED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Total Damage: ${message.data.total_damage}`);
        // console.log(`  - Required HP: ${message.data.required_hp}`);
        // console.log(`  - 🎬 Action: Calling handler onTileCaptureFailed`);
        this.handlers.onTileCaptureFailed?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_LOST':
        // console.log('💔 [WebSocket] TILE_LOST');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - New owner: ${message.data.new_owner_faction_id}`);
        // console.log(`  - Loser Faction: ${message.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onTileLost`);
        this.handlers.onTileLost?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_CAPTURE_INITIATED':
        // console.log('⛏️⚔️ [WebSocket] MINE_CAPTURE_INITIATED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Attacker: ${message.data.attacking_faction_id}`);
        // console.log(`  - Defender: ${message.data.defending_faction_id}`);
        // console.log(`  - End time: ${message.data.end_time}`);
        // console.log(`  - Full HP: ${message.data.full_hp}`);
        // console.log(`  - Dealed damage: ${message.data.dealed_damage}`);
        // console.log(`  - HP Bar: ${message.data.dealed_damage}/${message.data.full_hp} (${Math.round(message.data.dealed_damage / message.data.full_hp * 100)}%)`);
        // console.log(`  - 🎬 Action: Calling handler onMineCaptureInitiated`);
        this.handlers.onMineCaptureInitiated?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_ATTACKED':
        // console.log('⛏️💥 [WebSocket] MINE_ATTACKED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Damage: ${message.data.damage}`);
        // console.log(`  - Current HP: ${message.data.current_hp}`);
        // console.log(`  - 🎬 Action: Calling handler onMineAttacked`);
        this.handlers.onMineAttacked?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_DEFENDED':
        // console.log('⛏️🛡️ [WebSocket] MINE_DEFENDED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Heal amount: ${message.data.heal_amount}`);
        // console.log(`  - Current HP: ${message.data.current_hp}`);
        // console.log(`  - Attackers: [${message.data.attacking_faction_ids.join(', ')}]`);
        // console.log(`  - Defender: ${message.data.defending_faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onMineDefended`);
        this.handlers.onMineDefended?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_CAPTURED':
        // console.log('⛏️🏆 [WebSocket] MINE_CAPTURED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Winner Faction: ${message.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onMineCaptured`);
        this.handlers.onMineCaptured?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_LOST':
        // console.log('⛏️💔 [WebSocket] MINE_LOST');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - New owner: ${message.data.new_owner_faction_id}`);
        // console.log(`  - Loser Faction: ${message.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onMineLost`);
        this.handlers.onMineLost?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_CAPTURE_FAILED':
        // console.log('⛏️❌ [WebSocket] MINE_CAPTURE_FAILED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Total damage: ${message.data.total_damage}`);
        // console.log(`  - Required HP: ${message.data.required_hp}`);
        // console.log(`  - Attacking Faction: ${message.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onMineCaptureFailed`);
        this.handlers.onMineCaptureFailed?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_UPGRADE_INITIATED':
        // console.log('⛏️🔧⚡ [WebSocket] MINE_UPGRADE_INITIATED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Target Type: ${message.data.target_type}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - End time: ${message.data.end_time}`);
        // console.log(`  - Gold: ${message.data.gold_collected}/${message.data.gold_cost}`);
        // console.log(`  - 🎬 Action: Calling handler onMineUpgradeInitiated`);
        this.handlers.onMineUpgradeInitiated?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_UPGRADE_CONTRIBUTION':
        // console.log('⛏️💰 [WebSocket] MINE_UPGRADE_CONTRIBUTION');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - User ID: ${message.data.user_id}`);
        // console.log(`  - Gold attached: ${message.data.gold_attached}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onMineUpgradeContribution`);
        this.handlers.onMineUpgradeContribution?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_UPGRADE_FUNDED':
        // console.log('⛏️💰✅ [WebSocket] MINE_UPGRADE_FUNDED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Target Type: ${message.data.target_type}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onMineUpgradeFunded`);
        this.handlers.onMineUpgradeFunded?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_UPGRADE_FINISH':
        // console.log('⛏️🔧✅ [WebSocket] MINE_UPGRADE_FINISH');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Target Type: ${message.data.target_type}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Faction ID: ${message.data.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onMineUpgradeFinish`);
        this.handlers.onMineUpgradeFinish?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_UPGRADE_FAILED':
        // console.log('⛏️🔧❌ [WebSocket] MINE_UPGRADE_FAILED');
        // console.log(`  - Mine ID: ${message.data.mine_id}`);
        // console.log(`  - Target Type: ${message.data.target_type}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onMineUpgradeFailed`);
        this.handlers.onMineUpgradeFailed?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MINE_UPGRADE_PAUSED':
        // console.log('⛏️⏸️ [WebSocket] MINE_UPGRADE_PAUSED');
        this.handlers.onMineUpgradePaused?.(message.data, message);
        break;

      case 'MINE_UPGRADE_RESUMED':
        // console.log('⛏️▶️ [WebSocket] MINE_UPGRADE_RESUMED');
        this.handlers.onMineUpgradeResumed?.(message.data, message);
        break;

      case 'TILE_UPGRADE_INITIATED':
        // console.log('🔧⚡ [WebSocket] TILE_UPGRADE_INITIATED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Target Level: ${message.data.target_level}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onTileUpgradeInitiated`);
        this.handlers.onTileUpgradeInitiated?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_UPGRADE_CONTRIBUTION':
        // console.log('🔧💰 [WebSocket] TILE_UPGRADE_CONTRIBUTION');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - User ID: ${message.data.user_id}`);
        // console.log(`  - Gold: ${message.data.gold_collected}/${message.data.gold_cost}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onTileUpgradeContribution`);
        this.handlers.onTileUpgradeContribution?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_UPGRADE_FUNDED':
        // console.log('🔧💰 [WebSocket] TILE_UPGRADE_FUNDED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Target Level: ${message.data.target_level}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onTileUpgradeFunded`);
        this.handlers.onTileUpgradeFunded?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_UPGRADE_FINISH':
        // console.log('🔧✅ [WebSocket] TILE_UPGRADE_FINISH');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Target Level: ${message.data.target_level}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - Faction ID: ${message.data.faction_id}`);
        // console.log(`  - 🎬 Action: Calling handler onTileUpgradeFinish`);
        this.handlers.onTileUpgradeFinish?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_UPGRADE_FAILED':
        // console.log('🔧❌ [WebSocket] TILE_UPGRADE_FAILED');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Target Level: ${message.data.target_level}`);
        // console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        // console.log(`  - 🎬 Action: Calling handler onTileUpgradeFailed`);
        this.handlers.onTileUpgradeFailed?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'TILE_UPGRADE_PAUSED':
        // console.log('⏸️ [WebSocket] TILE_UPGRADE_PAUSED');
        this.handlers.onTileUpgradePaused?.(message.data, message);
        break;

      case 'TILE_UPGRADE_RESUMED':
        // console.log('▶️ [WebSocket] TILE_UPGRADE_RESUMED');
        this.handlers.onTileUpgradeResumed?.(message.data, message);
        break;

      case 'BALANCE_UPDATED':
        // console.log('💰 [WebSocket] BALANCE_UPDATED');
        // console.log(`  - Gold earned: ${message.data.gold_earned}`);
        // console.log(`  - New balance: ${message.data.new_balance}`);
        // console.log(`  - 🎬 Action: Calling handler onBalanceUpdated`);
        this.handlers.onBalanceUpdated?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'CAPITAL_SET':
        // console.log('🏰 [WebSocket] CAPITAL_SET');
        // console.log(`  - Tile ID: ${message.data.tile_id}`);
        // console.log(`  - Position: (${message.data.tile_x}, ${message.data.tile_y})`);
        // console.log(`  - Faction: ${message.data.faction_name} (${message.data.faction_id})`);
        // console.log(`  - 🎬 Action: Calling handler onCapitalSet`);
        this.handlers.onCapitalSet?.(message.data, message);
        // console.log('  - ✅ Handler executed');
        break;

      case 'MESSAGE_SENT':
      case 'FACTION_MESSAGE_SENT':
        // console.log('💬 [WebSocket] MESSAGE_SENT/FACTION_MESSAGE_SENT received');
        // console.log('  - Message ID:', message.data.id);
        // console.log('  - User ID:', message.data.user_id);
        // console.log('  - Text:', message.data.text);
        // console.log('  - Handler exists?', !!this.handlers.onMessageSent);
        if (this.handlers.onMessageSent) {
          // console.log('  - 🎬 Calling onMessageSent handler...');
          this.handlers.onMessageSent(message.data, message);
          // console.log('  - ✅ Handler called');
        } else {
          console.warn('  - ⚠️ No onMessageSent handler registered!');
        }
        break;

      case 'TILE_IMMUNITY_EXPIRED':
        console.log('🛡️ [WebSocket] TILE_IMMUNITY_EXPIRED');
        console.log(`  - Tile ID: ${message.data.tile_id}`);
        console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        console.log(`  - Owner Faction: ${message.data.owner_faction_id}`);
        console.log(`  - 🎬 Action: Calling handler onTileImmunityExpired`);
        this.handlers.onTileImmunityExpired?.(message.data, message);
        console.log('  - ✅ Handler executed');
        break;

      case 'MINE_IMMUNITY_EXPIRED':
        console.log('🛡️⛏️ [WebSocket] MINE_IMMUNITY_EXPIRED');
        console.log(`  - Mine ID: ${message.data.mine_id}`);
        console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        console.log(`  - Owner Faction: ${message.data.owner_faction_id}`);
        console.log(`  - 🎬 Action: Calling handler onMineImmunityExpired`);
        this.handlers.onMineImmunityExpired?.(message.data, message);
        console.log('  - ✅ Handler executed');
        break;

      case 'TILE_IMMUNITY_ACTIVATED':
        console.log('🛡️✅ [WebSocket] TILE_IMMUNITY_ACTIVATED');
        console.log(`  - Tile ID: ${message.data.tile_id}`);
        console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        console.log(`  - Owner Faction: ${message.data.owner_faction_id}`);
        console.log(`  - Immunity expires at: ${new Date(message.data.immunity_expires_at * 1000).toLocaleString()}`);
        console.log(`  - 🎬 Action: Calling handler onTileImmunityActivated`);
        this.handlers.onTileImmunityActivated?.(message.data, message);
        console.log('  - ✅ Handler executed');
        break;

      case 'MINE_IMMUNITY_ACTIVATED':
        console.log('🛡️✅⛏️ [WebSocket] MINE_IMMUNITY_ACTIVATED');
        console.log(`  - Mine ID: ${message.data.mine_id}`);
        console.log(`  - Position: (${message.data.x}, ${message.data.y})`);
        console.log(`  - Owner Faction: ${message.data.owner_faction_id}`);
        console.log(`  - Immunity expires at: ${new Date(message.data.immunity_expires_at * 1000).toLocaleString()}`);
        console.log(`  - 🎬 Action: Calling handler onMineImmunityActivated`);
        this.handlers.onMineImmunityActivated?.(message.data, message);
        console.log('  - ✅ Handler executed');
        break;

      default:
        console.warn(`⚠️ [WebSocket] Unknown message type: ${message.type}`);
        console.warn('  - Full message:', message);
    }
  }

  /**
   * Reconnect to WebSocket server (disconnect and connect again)
   */
  reconnect(): void {
    // console.log('🔄 [WebSocket] Manual reconnection requested');
    this.disconnect();
    // Reset reconnect attempts for manual reconnection
    this.reconnectAttempts = 0;
    // Give a small delay to ensure clean disconnection
    setTimeout(() => {
      this.connect();
    }, 100);
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Get WebSocket ready state
   */
  getReadyState(): number | null {
    return this.ws?.readyState ?? null;
  }
}

// Singleton instance
let wsInstance: GameWebSocket | null = null;

/**
 * Get or create WebSocket singleton instance
 */
export function getWebSocket(): GameWebSocket {
  if (!wsInstance) {
    wsInstance = new GameWebSocket();
  }
  return wsInstance;
}

/**
 * Destroy WebSocket singleton instance
 */
export function destroyWebSocket(): void {
  if (wsInstance) {
    wsInstance.disconnect();
    wsInstance = null;
  }
}

