import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const AlertContext = createContext();

export const useAlerts = () => useContext(AlertContext);

export const AlertProvider = ({ children }) => {
  // Default thresholds
  const [thresholds, setThresholds] = useState(() => {
    const saved = localStorage.getItem('sysdash-thresholds');
    return saved ? JSON.parse(saved) : {
      cpu: 90,
      memory: 90,
      storage: 90
    };
  });

  const [alertsEnabled, setAlertsEnabled] = useState(() => {
    const saved = localStorage.getItem('sysdash-alerts-enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('sysdash-alerts-history');
    return saved ? JSON.parse(saved) : [];
  });

  // Cooldown tracking (prevent spam)
  const lastAlertTimes = useRef({ cpu: 0, memory: 0, storage: 0 });
  const COOLDOWN_MS = 60000; // 1 minute cooldown per alert type

  useEffect(() => {
    localStorage.setItem('sysdash-thresholds', JSON.stringify(thresholds));
    localStorage.setItem('sysdash-alerts-enabled', JSON.stringify(alertsEnabled));
    localStorage.setItem('sysdash-alerts-history', JSON.stringify(history.slice(0, 50))); // keep last 50
  }, [thresholds, alertsEnabled, history]);

  const addAlertToHistory = useCallback((type, message, value) => {
    const newAlert = {
      id: Date.now().toString(),
      time: new Date().toISOString(),
      type,
      message,
      value
    };
    setHistory(prev => [newAlert, ...prev]);
  }, []);

  const triggerAlert = useCallback((type, message, value) => {
    if (!alertsEnabled) return;

    const now = Date.now();
    if (now - lastAlertTimes.current[type] > COOLDOWN_MS) {
      lastAlertTimes.current[type] = now;
      
      toast.error(message, {
        duration: 5000,
        position: 'top-right',
        style: {
          background: 'rgba(15, 23, 42, 0.9)',
          color: '#f8fafc',
          border: '1px solid rgba(239, 68, 68, 0.5)',
          backdropFilter: 'blur(8px)'
        },
        icon: '🚨'
      });

      addAlertToHistory(type, message, value);
    }
  }, [alertsEnabled, addAlertToHistory]);

  const checkLiveStats = useCallback((liveData) => {
    if (!liveData) return;

    // Check CPU
    const cpuLoad = liveData.cpu.load;
    if (cpuLoad > thresholds.cpu) {
      triggerAlert('cpu', `High CPU Usage: ${Math.round(cpuLoad)}% exceeds threshold of ${thresholds.cpu}%`, cpuLoad);
    }

    // Check Memory
    const memPercent = (liveData.memory.used / liveData.memory.total) * 100;
    if (memPercent > thresholds.memory) {
      triggerAlert('memory', `High Memory Usage: ${Math.round(memPercent)}% exceeds threshold of ${thresholds.memory}%`, memPercent);
    }

    // Check Storage (check C drive or the first drive usually)
    if (liveData.storage && liveData.storage.length > 0) {
      const mainDrive = liveData.storage.find(d => d.fs.includes('C:') || d.fs === '/') || liveData.storage[0];
      if (mainDrive && mainDrive.use > thresholds.storage) {
        triggerAlert('storage', `Low Storage on ${mainDrive.fs}: ${Math.round(mainDrive.use)}% full`, mainDrive.use);
      }
    }
  }, [thresholds, triggerAlert]);

  const clearHistory = () => setHistory([]);

  return (
    <AlertContext.Provider value={{
      thresholds,
      setThresholds,
      alertsEnabled,
      setAlertsEnabled,
      history,
      clearHistory,
      checkLiveStats
    }}>
      {children}
      <Toaster />
    </AlertContext.Provider>
  );
};
