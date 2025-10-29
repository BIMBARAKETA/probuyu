import { useState, useEffect } from 'react';
import { tokenManager, type MockToken } from '../mock/tokens';

interface TokenSwitcherProps {
  className?: string;
  onTokenChange?: () => void;
}

export default function TokenSwitcher({ className, onTokenChange }: TokenSwitcherProps) {
  const [currentToken, setCurrentToken] = useState<MockToken>(tokenManager.getCurrentToken());
  const [showTooltip, setShowTooltip] = useState(false);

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
        top: '95px',
        left: '20px',
        zIndex: 1000,
      }}
    >
      <div
        onClick={handleClick}
        style={{
          width: '50px',
          height: '50px',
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
