import { useState, useEffect } from 'react';
import { tokenManager, type MockToken } from '../mock/tokens';

interface TokenSwitcherProps {
  className?: string;
}

export default function TokenSwitcher({ className }: TokenSwitcherProps) {
  const [currentToken, setCurrentToken] = useState<MockToken>(tokenManager.getCurrentToken());
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    // Subscribe to token changes
    const unsubscribe = tokenManager.onTokenChange((newToken) => {
      setCurrentToken(newToken);
    });

    return unsubscribe;
  }, []);

  const handleClick = () => {
    const newToken = tokenManager.switchToNextToken();
    setCurrentToken(newToken);
    
    // Show tooltip briefly
    setShowTooltip(true);
    setTimeout(() => setShowTooltip(false), 2000);
  };

  return (
    <div 
      className={className}
      style={{
        position: 'fixed',
        top: '20px',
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
          background: 'linear-gradient(135deg, #84CB41 0%, #5AA09E 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          transition: 'all 0.2s ease',
          border: '2px solid rgba(255, 255, 255, 0.2)',
          position: 'relative',
        }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        title={`Current: ${currentToken.name}\nClick to switch token`}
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
            }}
          >
            <div style={{ fontWeight: 'bold' }}>{currentToken.name}</div>
            <div style={{ opacity: 0.8, fontSize: '10px' }}>
              {currentToken.description}
            </div>
            <div style={{ fontSize: '10px', marginTop: '4px', color: '#84CB41' }}>
              Click to switch
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
