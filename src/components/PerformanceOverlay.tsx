import { useState, useEffect } from 'react';
import { PerformanceProfiler, FPSMonitor, MemoryMonitor } from '../utils/performance';
import { MemoryPools } from '../screen/map/canvas2d_outdated/optimization/MemoryPool';

interface PerformanceOverlayProps {
  show?: boolean;
  profiler: PerformanceProfiler;
  fpsMonitor: FPSMonitor;
  memoryMonitor: MemoryMonitor;
  memoryPools: MemoryPools;
}

export default function PerformanceOverlay({ 
  show = false, 
  profiler, 
  fpsMonitor, 
  memoryMonitor, 
  memoryPools 
}: PerformanceOverlayProps) {
  const [stats, setStats] = useState<any>({});
  const [fps, setFps] = useState({ current: 0, avg: 0, min: 0 });
  const [memory, setMemory] = useState<any>(null);
  const [poolStats, setPoolStats] = useState<any>({});

  useEffect(() => {
    if (!show) return;

    const interval = setInterval(() => {
      setStats(profiler.getStats());
      setFps({
        current: fpsMonitor.getCurrentFPS(),
        avg: fpsMonitor.getAverageFPS(),
        min: fpsMonitor.getMinFPS()
      });
      setMemory(memoryMonitor.getMemoryInfo());
      setPoolStats(memoryPools.getStats());
    }, 500); // Update every 500ms

    return () => clearInterval(interval);
  }, [show, profiler, fpsMonitor, memoryMonitor, memoryPools]);

  if (!show) return null;

  const getColorForTime = (time: number) => {
    if (time > 16) return '#ff4444'; // Red - over 60fps budget
    if (time > 8) return '#ffaa00';  // Orange - warning
    return '#44ff44';               // Green - good
  };

  const getColorForFPS = (fps: number) => {
    if (fps < 30) return '#ff4444'; // Red - poor
    if (fps < 50) return '#ffaa00'; // Orange - ok
    return '#44ff44';              // Green - good
  };

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      background: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '15px',
      borderRadius: '8px',
      fontFamily: 'monospace',
      fontSize: '12px',
      zIndex: 1000,
      minWidth: '300px',
      maxHeight: '80vh',
      overflowY: 'auto'
    }}>
      <h3 style={{ margin: '0 0 10px 0', color: '#00ffff' }}>🔍 Performance Monitor</h3>
      
      {/* FPS Stats */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ margin: '0 0 5px 0', color: '#ffff00' }}>📊 FPS</h4>
        <div>Current: <span style={{ color: getColorForFPS(fps.current) }}>{fps.current.toFixed(1)}</span></div>
        <div>Average: <span style={{ color: getColorForFPS(fps.avg) }}>{fps.avg.toFixed(1)}</span></div>
        <div>Minimum: <span style={{ color: getColorForFPS(fps.min) }}>{fps.min.toFixed(1)}</span></div>
      </div>

      {/* Memory Stats */}
      {memory && (
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ margin: '0 0 5px 0', color: '#ffff00' }}>🧠 Memory</h4>
          <div>Used: {memory.used}MB</div>
          <div>Total: {memory.total}MB</div>
          <div>Limit: {memory.limit}MB</div>
          <div>Usage: {((memory.used / memory.limit) * 100).toFixed(1)}%</div>
        </div>
      )}

      {/* Render Time Stats */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ margin: '0 0 5px 0', color: '#ffff00' }}>⏱️ Render Times (ms)</h4>
        {Object.entries(stats).map(([label, stat]: [string, any]) => (
          <div key={label} style={{ marginBottom: '3px' }}>
            <span style={{ color: getColorForTime(stat.avg) }}>
              {label}: {stat.avg.toFixed(2)}ms
            </span>
            <span style={{ color: '#888', marginLeft: '10px' }}>
              ({stat.count} calls)
            </span>
          </div>
        ))}
      </div>

      {/* Memory Pool Stats */}
      <div>
        <h4 style={{ margin: '0 0 5px 0', color: '#ffff00' }}>💾 Memory Pools</h4>
        {Object.entries(poolStats).map(([name, pool]: [string, any]) => (
          <div key={name} style={{ marginBottom: '3px' }}>
            <span>{name}: {pool.size}/{pool.maxSize}</span>
            <span style={{ 
              marginLeft: '10px', 
              color: pool.size / pool.maxSize > 0.8 ? '#ff4444' : '#44ff44' 
            }}>
              ({((pool.size / pool.maxSize) * 100).toFixed(0)}%)
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '15px', fontSize: '10px', color: '#888' }}>
        Press Ctrl+P for manual stats, Ctrl+R to reset
      </div>
    </div>
  );
}
