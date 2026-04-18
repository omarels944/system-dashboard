import { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Search, XCircle, ArrowUpDown, ShieldAlert } from 'lucide-react';

export default function ProcessMonitor({ processes }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'cpu', direction: 'desc' });
  const [killingPid, setKillingPid] = useState(null);

  const processList = processes?.list || [];

  const handleSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const killProcess = async (pid, name) => {
    if (!window.confirm(`Are you sure you want to force terminate ${name} (PID: ${pid})?\n\nWarning: Terminating system processes may cause system instability.`)) {
      return;
    }

    setKillingPid(pid);
    try {
      const res = await fetch('http://localhost:3001/api/process/kill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pid })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to kill process');
      toast.success(`Terminated ${name}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setKillingPid(null);
    }
  };

  const sortedAndFiltered = useMemo(() => {
    let filtered = processList;
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(lower) || p.pid.toString().includes(lower));
    }

    filtered.sort((a, b) => {
      const aVal = a[sortConfig.key] || 0;
      const bVal = b[sortConfig.key] || 0;
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered.slice(0, 100); // limit to top 100 for performance
  }, [processList, searchTerm, sortConfig]);

  if (!processes) return <div className="text-slate-400">Loading process data...</div>;

  return (
    <div className="glass-panel p-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <ShieldAlert className="text-brand-accent" size={24} />
            Task Manager
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            {processes.all} Total Processes ({processes.running} Running)
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search processes..." 
            className="w-full bg-slate-800/50 border border-slate-700/50 text-slate-200 text-sm rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-brand-primary/50 transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto flex-1 bg-slate-900/40 rounded-xl border border-slate-700/50">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-700/50">
              <th className="p-4 cursor-pointer hover:text-slate-200 transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">Name <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-4 cursor-pointer hover:text-slate-200 transition-colors" onClick={() => handleSort('pid')}>
                <div className="flex items-center gap-1">PID <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-4 cursor-pointer hover:text-slate-200 transition-colors" onClick={() => handleSort('cpu')}>
                <div className="flex items-center gap-1">CPU % <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-4 cursor-pointer hover:text-slate-200 transition-colors" onClick={() => handleSort('mem')}>
                <div className="flex items-center gap-1">Memory % <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedAndFiltered.map(p => (
              <tr key={p.pid} className="border-b border-slate-800/50 hover:bg-slate-800/40 transition-colors">
                <td className="p-4 font-medium text-slate-200">
                  <div className="flex items-center gap-2">
                    {p.name}
                  </div>
                </td>
                <td className="p-4 text-slate-400">{p.pid}</td>
                <td className="p-4">
                  <div className={`font-medium ${p.cpu > 10 ? 'text-brand-warning' : p.cpu > 50 ? 'text-brand-danger' : 'text-slate-300'}`}>
                    {p.cpu.toFixed(1)}%
                  </div>
                </td>
                <td className="p-4">
                  <div className={`font-medium ${p.mem > 10 ? 'text-brand-warning' : p.mem > 50 ? 'text-brand-danger' : 'text-slate-300'}`}>
                    {p.mem.toFixed(1)}%
                  </div>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => killProcess(p.pid, p.name)}
                    disabled={killingPid === p.pid}
                    className="p-2 text-slate-400 hover:text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-colors disabled:opacity-50"
                    title="End Process"
                  >
                    <XCircle size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {sortedAndFiltered.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500">
                  No processes found matching "{searchTerm}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
