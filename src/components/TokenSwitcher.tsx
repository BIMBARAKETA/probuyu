import { useState, useEffect } from 'react';
import { tokenManager, type MockToken, activateTelegramToken, activateMockTokens, isTelegramActive } from '../mock/tokens';
import { getTelegramInitData, login } from '../api/auth';

interface TokenSwitcherProps {
  className?: string;
  onTokenChange?: () => void;
}

export default function TokenSwitcher({ className, onTokenChange }: TokenSwitcherProps) {
  const [currentToken, setCurrentToken] = useState<MockToken>(tokenManager.getCurrentToken());
  const [showTooltip, setShowTooltip] = useState(false);
  const [tgLoading, setTgLoading] = useState(false);

  useEffect(() => {
    // Subscribe to token changes
    const unsubscribe = tokenManager.onTokenChange((newToken) => {
      setCurrentToken(newToken);
      onTokenChange?.();
    });

    return unsubscribe;
  }, [onTokenChange]);

  const handleClick = () => {
    const newToken = tokenManager.switchToNextToken();
    setCurrentToken(newToken);
    
    // Show tooltip briefly
    setShowTooltip(true);
    setTimeout(() => setShowTooltip(false), 2000);
    
    // Notify parent about token change
    onTokenChange?.();
  };

  const handleTelegramClick = async () => {
    try {
      if (isTelegramActive()) {
        const newToken = activateMockTokens();
        setCurrentToken(newToken);
        onTokenChange?.();
        return;
      }
      setTgLoading(true);
      const initData = getTelegramInitData();
      const res = await login(initData);
      const newToken = activateTelegramToken(res.access_token, {
        name: 'Telegram',
        icon: '📲',
        description: 'Реальный пользователь из Telegram WebApp',
        factionColor: 'neutral',
        factionName: 'Telegram',
      });
      setCurrentToken(newToken);
      onTokenChange?.();
    } catch (e) {
      // Небольшой алерт, чтобы не молчать
      window.alert('Telegram login failed. Check console for details.');
      console.error(e);
    } finally {
      setTgLoading(false);
    }
  };

  // Определяем цвета фона на основе фракции
  const getFactionBackground = (factionColor?: string) => {
    switch (factionColor) {
      case 'green':
        return 'linear-gradient(135deg, #84CB41 0%, #5AA09E 100%)'; // Зеленый градиент
      case 'red':
        return 'linear-gradient(135deg, #FC2F27 0%, #E76D1A 100%)'; // Красный градиент
      case 'neutral':
        return 'linear-gradient(135deg, #666666 0%, #888888 100%)'; // Серый градиент
      default:
        return 'linear-gradient(135deg, #84CB41 0%, #5AA09E 100%)'; // Зеленый по умолчанию
    }
  };

  const getFactionBorderColor = (factionColor?: string) => {
    switch (factionColor) {
      case 'green':
        return 'rgba(132, 203, 65, 0.5)';
      case 'red':
        return 'rgba(252, 47, 39, 0.5)';
      case 'neutral':
        return 'rgba(255, 255, 255, 0.2)';
      default:
        return 'rgba(132, 203, 65, 0.5)';
    }
  };

  return (
    <div 
      className={className}
      style={{
        position: 'fixed',
        top: 'calc(122px + var(--safe-area-top) + 32px)', // Центр SubmenuHeader (122 TopBar + 64/2 заголовка + safe-area-top)
        left: '16px', // Как у аватара в UserProfileHeader
        transform: 'translateY(-50%)', // Центрируем саму кнопку
        zIndex: 1000,
      }}
    >
      <div
        onClick={handleClick}
        style={{
          width: '48px', // Как у аватара в UserProfileHeader (44px + 2px padding с каждой стороны)
          height: '48px',
          borderRadius: '12px',
          background: getFactionBackground(currentToken.factionColor),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          transition: 'all 0.2s ease',
          border: `2px solid ${getFactionBorderColor(currentToken.factionColor)}`,
          position: 'relative',
        }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        title={`Current: ${currentToken.name}\nFaction: ${currentToken.factionName || 'Unknown'}\nClick to switch token`}
      >
        <span style={{ fontSize: '24px' }}>
          {currentToken.icon}
        </span>
        {/* TG toggle button */}
        <button
          onClick={(e) => { e.stopPropagation(); handleTelegramClick(); }}
          disabled={tgLoading}
          style={{
            position: 'absolute',
            right: '-8px',
            bottom: '-8px',
            width: '28px',
            height: '28px',
            borderRadius: '14px',
            border: `2px solid ${getFactionBorderColor(currentToken.factionColor)}`,
            background: isTelegramActive() ? 'linear-gradient(135deg, #2AABEE 0%, #229ED9 100%)' : 'linear-gradient(135deg, #666666 0%, #888888 100%)',
            color: 'white',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: tgLoading ? 0.7 : 1,
          }}
          title={isTelegramActive() ? 'Using Telegram auth (click to switch to mocks)' : 'Login with Telegram WebApp'}
        >
          {tgLoading ? '…' : 'TG'}
        </button>
        
        {/* Tooltip */}
        {showTooltip && (
          <div
            style={{
              position: 'absolute',
              top: '60px',
              left: '0',
              background: 'rgba(0, 0, 0, 0.9)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              zIndex: 1001,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
              minWidth: '200px',
            }}
          >
            <div style={{ fontWeight: 'bold' }}>{currentToken.name}</div>
            <div style={{ opacity: 0.8, fontSize: '10px', marginTop: '2px' }}>
              {currentToken.description}
            </div>
            {currentToken.factionName && (
              <div style={{ 
                fontSize: '10px', 
                marginTop: '4px', 
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: currentToken.factionColor === 'green' ? '#84CB41' : 
                                 currentToken.factionColor === 'red' ? '#FC2F27' : '#666666',
                color: 'white'
              }}>
                🏴 {currentToken.factionName}
              </div>
            )}
            <div style={{ fontSize: '10px', marginTop: '4px', color: '#84CB41' }}>
              Click to switch
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
