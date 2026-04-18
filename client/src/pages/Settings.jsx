import { useAlerts } from '../contexts/AlertContext';
import { Settings2, Bell, Shield, Activity, Trash2, HardDrive } from 'lucide-react';
import { format } from 'date-fns';

export default function SettingsPage() {
  const { thresholds, setThresholds, alertsEnabled, setAlertsEnabled, history, clearHistory } = useAlerts();

  const handleThresholdChange = (key, value) => {
    setThresholds(prev => ({ ...prev, [key]: Number(value) }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Settings Form */}
      <div className="xl:col-span-2 space-y-6">
        <div className="glass-panel p-8">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-primary/20 text-brand-primary rounded-xl">
                <Settings2 size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-100">Alert Thresholds</h3>
            </div>
            
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={alertsEnabled} onChange={() => setAlertsEnabled(!alertsEnabled)} />
                <div className={`block w-14 h-8 rounded-full transition-colors ${alertsEnabled ? 'bg-brand-primary' : 'bg-slate-700'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${alertsEnabled ? 'transform translate-x-6' : ''}`}></div>
              </div>
              <div className="ml-3 text-sm font-medium text-slate-300">
                {alertsEnabled ? 'Alerts Enabled' : 'Alerts Muted'}
              </div>
            </label>
          </div>

          <div className="space-y-8">
            <ThresholdSlider 
              label="CPU Usage Warning" 
              value={thresholds.cpu} 
              onChange={(val) => handleThresholdChange('cpu', val)} 
              icon={<Activity className="text-brand-warning" size={20} />}
            />
            <ThresholdSlider 
              label="Memory Usage Warning" 
              value={thresholds.memory} 
              onChange={(val) => handleThresholdChange('memory', val)} 
              icon={<Shield className="text-brand-accent" size={20} />}
            />
            <ThresholdSlider 
              label="Storage Capacity Warning" 
              value={thresholds.storage} 
              onChange={(val) => handleThresholdChange('storage', val)} 
              icon={<HardDrive className="text-amber-500" size={20} />}
            />
          </div>
        </div>
      </div>

      {/* History Sidebar */}
      <div className="xl:col-span-1">
        <div className="glass-panel p-6 h-[600px] flex flex-col">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700/50">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Bell className="text-slate-400" size={20} />
              Alert History
            </h3>
            <button 
              onClick={clearHistory}
              className="text-slate-500 hover:text-brand-danger transition-colors p-2"
              title="Clear History"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3">
                <Bell size={32} className="opacity-20" />
                <p>No recent alerts.</p>
              </div>
            ) : (
              history.map(alert => (
                <div key={alert.id} className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/30 border-l-4 border-l-brand-danger">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold text-brand-danger uppercase tracking-wider">{alert.type}</span>
                    <span className="text-xs text-slate-500">{format(new Date(alert.time), 'HH:mm:ss')}</span>
                  </div>
                  <p className="text-sm text-slate-300">{alert.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ThresholdSlider({ label, value, onChange, icon }) {
  return (
    <div>
      <div className="flex justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-medium text-slate-200">{label}</span>
        </div>
        <span className="text-slate-400 font-mono">{value}%</span>
      </div>
      <input 
        type="range" 
        min="1" 
        max="100" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-primary"
      />
      <div className="flex justify-between text-xs text-slate-500 mt-2">
        <span>Sensitive (Low)</span>
        <span>Critical (High)</span>
      </div>
    </div>
  );
}
