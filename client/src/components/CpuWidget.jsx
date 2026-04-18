import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Cpu as CpuIcon } from 'lucide-react';

export default function CpuWidget({ specs, live, historyHook, isGrid }) {
  const [range, setRange] = useState('1m'); // '1m', '10m', '1h'

  const currentLoad = live ? Math.round(live.load) : 0;
  const isHighLoad = currentLoad > 85;
  const isMedLoad = currentLoad > 60;

  let statusColor = 'text-brand-success';
  if (isHighLoad) statusColor = 'text-brand-danger';
  else if (isMedLoad) statusColor = 'text-brand-warning';

  const chartData = historyHook ? historyHook.getRangeData('cpu', range) : [];

  return (
    <div className={`glass-panel p-6 h-full flex flex-col ${isGrid ? 'cursor-default' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl bg-slate-800/80 border ${isHighLoad ? 'border-brand-danger/30 text-brand-danger' : 'border-slate-700/50 text-brand-primary'}`}>
            <CpuIcon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Processor</h3>
            <p className="text-sm text-slate-400">{specs?.manufacturer} {specs?.brand}</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`text-3xl font-bold ${statusColor}`}>{currentLoad}%</p>
          <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Utilization</p>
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

      <div className="flex-1 min-h-[120px] w-full mt-1 -ml-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isHighLoad ? '#ef4444' : '#3b82f6'} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={isHighLoad ? '#ef4444' : '#3b82f6'} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <YAxis domain={[0, 100]} hide />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
              labelFormatter={(label) => `Time: ${label}`}
              formatter={(value) => [`${value}%`, 'Load']}
              animationDuration={200}
            />
            <Area 
              type="monotone" 
              dataKey="load" 
              stroke={isHighLoad ? '#ef4444' : '#3b82f6'} 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorLoad)" 
              isAnimationActive={false} // Disable to prevent jitter on 1s updates
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {!isGrid && (
        <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-slate-700/50">
          <div>
            <p className="text-xs text-slate-400 mb-1">Base Speed</p>
            <p className="text-sm font-medium text-slate-200">{specs?.speed} GHz</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Cores</p>
            <p className="text-sm font-medium text-slate-200">{specs?.physicalCores} / {specs?.cores} threads</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Status</p>
            <p className={`text-sm font-medium ${statusColor}`}>{isHighLoad ? 'Heavy Load' : isMedLoad ? 'Moderate' : 'Normal'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
