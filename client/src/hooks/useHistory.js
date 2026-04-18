import { useState, useEffect, useRef } from 'react';

// Keeps up to 1 hour (3600 seconds) of data
const MAX_HISTORY_LENGTH = 3600;

export function useHistory(liveData) {
  const [history, setHistory] = useState({
    cpu: [],
    memory: [],
    network: []
  });

  const isPaused = useRef(false);

  useEffect(() => {
    if (!liveData || isPaused.current) return;

    setHistory(prev => {
      const now = new Date();
      const timestamp = now.getTime(); // Use exact timestamp for accurate decimation
      const timeStr = now.toLocaleTimeString();

      // New data points
      const newCpu = { 
        time: timeStr, 
        timestamp,
        load: Math.round(liveData.cpu.load) 
      };

      const newMem = { 
        time: timeStr, 
        timestamp,
        usedPercent: Math.round((liveData.memory.used / liveData.memory.total) * 100) 
      };

      const newNet = { 
        time: timeStr, 
        timestamp,
        dl: Number((liveData.network.rx_sec / (1024 * 1024)).toFixed(2)),
        ul: Number((liveData.network.tx_sec / (1024 * 1024)).toFixed(2))
      };

      const appendAndShift = (arr, item) => {
        const newArr = [...arr, item];
        if (newArr.length > MAX_HISTORY_LENGTH) {
          newArr.shift();
        }
        return newArr;
      };

      return {
        cpu: appendAndShift(prev.cpu, newCpu),
        memory: appendAndShift(prev.memory, newMem),
        network: appendAndShift(prev.network, newNet)
      };
    });
  }, [liveData]);

  const togglePause = () => {
    isPaused.current = !isPaused.current;
  };

  const clearHistory = () => {
    setHistory({ cpu: [], memory: [], network: [] });
  };

  /**
   * Helper to get data for a specific time range with simple decimation for performance.
   * range: '1m', '10m', '1h'
   */
  const getRangeData = (type, range) => {
    const data = history[type] || [];
    if (data.length === 0) return [];

    const now = Date.now();
    let msRange;
    let maxPoints; // to avoid lag in Recharts

    if (range === '1m') {
      msRange = 60 * 1000;
      maxPoints = 60; // 1 data point per second
    } else if (range === '10m') {
      msRange = 10 * 60 * 1000;
      maxPoints = 60; // 1 data point per 10 seconds
    } else if (range === '1h') {
      msRange = 60 * 60 * 1000;
      maxPoints = 60; // 1 data point per minute
    }

    const cutoff = now - msRange;
    const filtered = data.filter(d => d.timestamp >= cutoff);
    
    // Sub-sample if necessary to prevent UI lag
    if (filtered.length <= maxPoints) {
      return filtered;
    }

    const step = Math.ceil(filtered.length / maxPoints);
    const decimated = [];
    for (let i = 0; i < filtered.length; i += step) {
      decimated.push(filtered[i]);
    }
    return decimated;
  };

  return { 
    history, 
    getRangeData, 
    togglePause, 
    isPaused: isPaused.current,
    clearHistory 
  };
}
