import { HardDrive } from 'lucide-react';

export default function StorageWidget({ specs, live, isGrid }) {
  // specs is an array of disk layout, live is an array of filesystem usage
  
  // Filter for local physical drives, typical on windows are C:, D: etc.
  const drives = live ? live.filter(d => d.use > 0 && d.size > 0).slice(0, 4) : [];

  return (
    <div className={`glass-panel p-6 h-full flex flex-col ${isGrid ? 'cursor-default overflow-y-auto' : ''}`}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/50 text-amber-500">
            <HardDrive size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Storage</h3>
            <p className="text-sm text-slate-400">Disk Capacities</p>
          </div>
        </div>
        <div className="text-right text-sm text-slate-400">
          {drives.length} Drives Detected
        </div>
      </div>

      <div className={`grid gap-4 flex-1 ${isGrid ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {drives.map((drive, i) => {
          const totalGB = (drive.size / (1024 * 1024 * 1024)).toFixed(0);
          const usedGB = (drive.used / (1024 * 1024 * 1024)).toFixed(0);
          const freeGB = totalGB - usedGB;
          const percent = drive.use;
          
          let progressColor = 'bg-amber-500';
          if (percent > 90) progressColor = 'bg-brand-danger';
          else if (percent < 60) progressColor = 'bg-brand-success';

          return (
            <div key={i} className="glass-card flex flex-col justify-center">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-200">{drive.fs}</span>
                </div>
                <span className="text-sm font-medium text-slate-300">{percent.toFixed(1)}% Used</span>
              </div>
              
              <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden mb-3">
                <div 
                  className={`absolute top-0 left-0 h-full ${progressColor} transition-all duration-500`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              
              <div className="flex justify-between text-xs text-slate-400">
                <span>{freeGB} GB Free</span>
                <span>{totalGB} GB Total</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
