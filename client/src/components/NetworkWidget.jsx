import { useState } from 'react';
import { Network, ArrowDown, ArrowUp } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

export default function NetworkWidget({ live, historyHook, isGrid }) {
  const [range, setRange] = useState('1m');

  const dlSpeed = live ? (live.rx_sec / (1024 * 1024)).toFixed(2) : 0;
  const ulSpeed = live ? (live.tx_sec / (1024 * 1024)).toFixed(2) : 0;
  
  const dlTotalGB = live ? (live.rx_bytes / (1024 * 1024 * 1024)).toFixed(2) : 0;
  const ulTotalGB = live ? (live.tx_bytes / (1024 * 1024 * 1024)).toFixed(2) : 0;

  const chartData = historyHook ? historyHook.getRangeData('network', range) : [];

  return (
    <div className={`glass-panel p-6 h-full flex flex-col ${isGrid ? 'cursor-default' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/50 text-indigo-400">
            <Network size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Network</h3>
            <p className="text-sm text-slate-400">Live Traffic</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-success/10 rounded-lg text-brand-success">
            <ArrowDown size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-400">Download</p>
            <p className="text-lg font-bold text-slate-200">{dlSpeed} <span className="text-xs font-normal text-slate-400">MB/s</span></p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-accent/10 rounded-lg text-brand-accent">
            <ArrowUp size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-400">Upload</p>
            <p className="text-lg font-bold text-slate-200">{ulSpeed} <span className="text-xs font-normal text-slate-400">MB/s</span></p>
          </div>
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

      <div className="flex-1 min-h-[60px] w-full -ml-2 mb-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorDl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorUl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#f8fafc' }}
                labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                formatter={(value, name) => [`${value} MB/s`, name === 'dl' ? 'Download' : 'Upload']}
                isAnimationActive={false}
              />
            <Area type="monotone" dataKey="dl" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorDl)" isAnimationActive={false} />
            <Area type="monotone" dataKey="ul" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorUl)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {!isGrid && (
        <div className="grid grid-cols-2 gap-4 mt-auto pt-4 border-t border-slate-700/50 text-center">
          <div>
            <p className="text-xs text-slate-400 mb-1">Session Download</p>
            <p className="text-sm font-medium text-slate-200">{dlTotalGB} GB</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Session Upload</p>
            <p className="text-sm font-medium text-slate-200">{ulTotalGB} GB</p>
          </div>
        </div>
      )}
    </div>
  );
}
