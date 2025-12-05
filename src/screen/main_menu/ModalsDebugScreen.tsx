import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { useNavigation } from '../../contexts/NavigationContext';
import SubmenuHeader from './widgets/SubmenuHeader';
import Button from '../../shared/widgets/active_elements/Button';
import background from '../../assets/main_menu/menu_background.png';

type DebugModalKey =
  | 'basic'
  | 'contribute'
  | 'defending'
  | 'unable_to_defend'
  | 'capture'
  | 'defended'
  | 'captured'
  | 'gold_contribution'
  | 'defence_tile'
  | 'upgrade'
  | 'donation'
  | 'mine_info'
  | 'faction'
  | 'faction_members_list'
  | 'remove_player'
  | 'promote_player'
  | 'create_task'
  | 'delete_task'
  | 'update_task'
  | 'faction_list'
  | 'foreign_tile_info'
  | 'armistice'
  | 'declare_war'
  | 'sign_pact'
  | 'boosts'
  | 'talent'
  | 'coalitions'
  | 'set_capital';

interface ModalsDebugScreenProps {
  openMapModal: (kind: DebugModalKey) => void;
  openOverlay: (kind: 'CHEST_OPENING' | 'ECONOMY_OVERLAY' | 'SEASON7' | 'CHAT' | 'CLANS_CREATE') => void;
}

export default function ModalsDebugScreen({ openMapModal, openOverlay }: ModalsDebugScreenProps): ReactElement {
  const { setCurrentScreen, setActiveItem } = useNavigation();

  const openScreen = (screen: 'EVENT' | 'CHEST' | 'SHOP' | 'FACTION' | 'TALENT' | 'ECONOMY' | 'REFERRAL' | 'SETTINGS' | 'EVENTS' | 'SEASONAL_PRIZE') => {
    // Для основных экранов, связанных с футером, синхронизируем activeItem
    if (screen === 'EVENT') setActiveItem('EVENT');
    if (screen === 'CHEST') setActiveItem('CHEST');
    if (screen === 'SHOP') setActiveItem('SHOP');
    if (screen === 'FACTION') setActiveItem('FACTION');

    // SeasonalPrizeScreen ожидает activeItem === 'MAP', иначе сам себя закрывает
    if (screen === 'SEASONAL_PRIZE') {
      setActiveItem('MAP');
    }

    setCurrentScreen(screen);
  };

  return (
    <>
      {/* Background */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.blue_dark_container,
          background: `url(${background}) repeat`,
          backgroundSize: 'contain',
          zIndex: 59,
        }}
      />

      {/* Header */}
      <div
        style={{
          position: 'fixed',
          top: 84,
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
        }}
      >
        <SubmenuHeader title="Modals debug" />

        {/* CSS для скрытия скроллбара */}
        <style>{`
          .modals-debug-scroll-panel::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Скролл-панель с кнопками */}
        <div
          className="modals-debug-scroll-panel"
          style={{
            position: 'absolute',
            top: 64,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 390,
            height: 390,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 24,
            paddingBottom: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
        >
          {/* Основные экраны/модалки */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('EVENT')}>
              Задачи (EVENT)
            </Button>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('CHEST')}>
              Сундуки (CHEST)
            </Button>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('SHOP')}>
              Магазин (SHOP)
            </Button>
            {/* FACTION экран мы еще не локализовали полностью, оставляем красным */}
            <Button width={326} height={52} onClick={() => openScreen('FACTION')}>
              Фракции (FACTION)
            </Button>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('TALENT')}>
              Таланты (TALENT)
            </Button>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('ECONOMY')}>
              Экономика (ECONOMY)
            </Button>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('REFERRAL')}>
              Рефералки (REFERRAL)
            </Button>
            <Button width={326} height={52} palette="green" onClick={() => openScreen('SETTINGS')}>
              Настройки (SETTINGS)
            </Button>
            {/* EVENTS / SEASONAL_PRIZE пока считаем не локализованными для отладки */}
            <Button width={326} height={52} onClick={() => openScreen('EVENTS')}>
              Сезон / правила (EVENTS)
            </Button>
            <Button width={326} height={52} onClick={() => openScreen('SEASONAL_PRIZE')}>
              Сезонные награды (SEASONAL_PRIZE)
            </Button>
          </div>

          {/* Раздел: модалки карты (MapScreen modalType) */}
          <div style={{ width: '100%', marginTop: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ color: '#fff', fontSize: 12, opacity: 0.8 }}>Tile / faction modals:</div>
            {/* Часть tile/faction модалок уже локализована — помечаем зелёным */}
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('basic')}>Tile info (basic)</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('contribute')}>Contribute</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('defending')}>Defending</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('unable_to_defend')}>Unable to defend</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('capture')}>Capture</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('defended')}>Defended</Button>
            <Button width={326} height={44} onClick={() => openMapModal('captured')}>Captured</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('gold_contribution')}>Gold contribution</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('defence_tile')}>Defence tile</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('upgrade')}>Upgrade</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('donation')}>Donation</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('mine_info')}>Mine info</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('set_capital')}>Set capital</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('foreign_tile_info')}>Foreign tile info</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('armistice')}>Armistice</Button>
            <Button width={326} height={44} onClick={() => openMapModal('declare_war')}>Declare war</Button>
            <Button width={326} height={44} onClick={() => openMapModal('sign_pact')}>Sign pact</Button>
            <Button width={326} height={44} onClick={() => openMapModal('faction')}>Faction</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('faction_members_list')}>Faction members list</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('create_task')}>Create task</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('delete_task')}>Delete task</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('update_task')}>Update task</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('remove_player')}>Remove player</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('promote_player')}>Promote player</Button>
            <Button width={326} height={44} palette="green" onClick={() => openMapModal('faction_list')}>Faction list</Button>
            <Button width={326} height={44} onClick={() => openMapModal('boosts')}>Boosts</Button>
            <Button width={326} height={44} onClick={() => openMapModal('talent')}>Talent (modalType)</Button>
            <Button width={326} height={44} onClick={() => openMapModal('coalitions')}>Coalitions (modalType)</Button>
          </div>

          {/* Раздел: оверлеи / отдельные модалки */}
          <div style={{ width: '100%', marginTop: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ color: '#fff', fontSize: 12, opacity: 0.8 }}>Overlays / extra modals:</div>
            <Button width={326} height={44} palette="green" onClick={() => openOverlay('CHEST_OPENING')}>Chest opening</Button>
            <Button width={326} height={44} palette="green" onClick={() => openOverlay('ECONOMY_OVERLAY')}>Economy overlay</Button>
            <Button width={326} height={44} palette="green" onClick={() => openOverlay('SEASON7')}>Season 7 modal</Button>
            <Button width={326} height={44} palette="green" onClick={() => openOverlay('CHAT')}>Faction chat</Button>
            <Button width={326} height={44} palette="green" onClick={() => openOverlay('CLANS_CREATE')}>Create faction overlay</Button>
          </div>
        </div>
      </div>
    </>
  );
}


