import { useState } from 'react';
import { MemoryStick } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip } from 'recharts';

export default function MemoryWidget({ specs, live, historyHook, isGrid }) {
  const [range, setRange] = useState('1m');

  const totalGB = live ? (live.total / (1024 * 1024 * 1024)).toFixed(1) : 0;
  const usedGB = live ? (live.used / (1024 * 1024 * 1024)).toFixed(1) : 0;
  const activeGB = live ? (live.active / (1024 * 1024 * 1024)).toFixed(1) : 0;
  const freeGB = live ? (live.free / (1024 * 1024 * 1024)).toFixed(1) : 0;
  const percentUsed = live ? Math.round((live.used / live.total) * 100) : 0;

  const isHighLoad = percentUsed > 85;
  const isMedLoad = percentUsed > 65;

  let progressColor = 'bg-brand-success';
  let statusColor = 'text-brand-success';
  let chartColor = '#10b981';
  
  if (isHighLoad) {
    progressColor = 'bg-brand-danger';
    statusColor = 'text-brand-danger';
    chartColor = '#ef4444';
  } else if (isMedLoad) {
    progressColor = 'bg-brand-warning';
    statusColor = 'text-brand-warning';
    chartColor = '#f59e0b';
  }

  const chartData = historyHook ? historyHook.getRangeData('memory', range) : [];

  return (
    <div className={`glass-panel p-6 h-full flex flex-col ${isGrid ? 'cursor-default' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/50 text-brand-accent">
            <MemoryStick size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Memory</h3>
            <p className="text-sm text-slate-400">RAM Usage</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`text-3xl font-bold ${statusColor}`}>{percentUsed}%</p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 mb-2 z-20">
        {['1m', '10m', '1h'].map(r => (
          <button 
            key={r}
            onClick={() => setRange(r)}
            className={`px-2 py-1 text-xs rounded-md transition-colors ${range === r ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700'}`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-center my-2 relative min-h-[60px]">
        {/* Progress bar fallback/overlay if wanted, but let's just show the chart */}
        <div className="absolute inset-0 -ml-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <YAxis domain={[0, 100]} hide />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#f8fafc' }}
                labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                formatter={(value) => [`${value}%`, 'Used']}
                isAnimationActive={false}
              />
              <Area type="monotone" dataKey="usedPercent" stroke={chartColor} strokeWidth={3} fillOpacity={1} fill="url(#colorMem)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="flex justify-between text-sm mt-2 relative z-10">
        <span className="text-slate-200 font-medium">{usedGB} GB Used</span>
        <span className="text-slate-400">{totalGB} GB Total</span>
      </div>

      {!isGrid && (
        <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-700/50">
          <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/30">
            <p className="text-xs text-slate-400 mb-1">Active</p>
            <p className="text-sm font-medium text-slate-200">{activeGB} GB</p>
          </div>
          <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/30">
            <p className="text-xs text-slate-400 mb-1">Available</p>
            <p className="text-sm font-medium text-slate-200">{freeGB} GB</p>
          </div>
        </div>
      )}
    </div>
  );
}
