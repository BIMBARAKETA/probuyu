import type { ReactElement } from 'react';
import { colors } from '../../../core/app_colors';
import { fetchUserProfile, type UserProfile } from '../../../api/game';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import background from '../../../assets/main_menu/menu_background.png';
import React from 'react';

interface CommingSoonScreenProps {
  onClose?: () => void;
}

export default function CommingSoonScreen({ onClose }: CommingSoonScreenProps): ReactElement {
  void onClose;
  const [profile, setProfile] = React.useState<UserProfile | null>(null);

  // Загрузка профиля пользователя
  React.useEffect(() => {
    const controller = new AbortController();
    
    fetchUserProfile(controller.signal)
      .then((profile) => {
        setProfile(profile);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Failed to fetch user profile:', err);
        }
      });

    return () => controller.abort();
  }, []);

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

      {/* User Profile Header фиксировано сверху */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 68,
        zIndex: 61,
        overflow: 'visible',
      }}>
        <UserProfileHeader 
          username={profile?.first_name || 'Player'}
          level={profile?.level ?? 0}
          avatarUrl={profile?.photo_url}
          currencies={[
            { icon: currencyIcons.icon1, amount: profile?.attack ?? 0, type: 'other' },
            { icon: currencyIcons.icon2, amount: profile?.defense ?? 0, type: 'other' },
            { icon: currencyIcons.icon3, amount: profile?.gold_balance ?? 0, type: 'gold' },
          ]}
        />
      </div>

      {/* Main content container с закругленными углами */}
      <div style={{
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
      }}>
        {/* Контентная область */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}>
          {/* Заголовок "Coming Soon" */}
          <div
            style={{
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontSize: 40,
              fontWeight: 400,
              WebkitTextStroke: '2px #000000',
              color: '#FFFFFF',
              textAlign: 'center',
              marginBottom: 16,
            }}
          >
            Coming Soon
          </div>

          {/* Описание */}
          <div
            style={{
              fontFamily: 'Bowlby One SC, cursive, sans-serif',
              fontSize: 22,
              fontWeight: 400,
              WebkitTextStroke: '1px #000000',
              color: '#FFFFFF',
              textAlign: 'center',
              maxWidth: 450,
              marginTop: -24,
            }}
          >
            new content and challenges are on the way!
          </div>
        </div>
      </div>
    </>
  );
}
