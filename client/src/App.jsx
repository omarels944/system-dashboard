import { useEffect, useState, useMemo, useRef } from 'react';
import { io } from 'socket.io-client';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Activity, Cpu, HardDrive, MemoryStick, Network, Settings, LayoutDashboard, ListTree } from 'lucide-react';
import { Responsive } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

import { useAlerts } from './contexts/AlertContext';
import { useHistory } from './hooks/useHistory';

import CpuWidget from './components/CpuWidget';
import MemoryWidget from './components/MemoryWidget';
import NetworkWidget from './components/NetworkWidget';
import StorageWidget from './components/StorageWidget';
import ProcessMonitor from './pages/ProcessMonitor';
import SettingsPage from './pages/Settings';

const socket = io('http://localhost:3001');

function App() {
  const [staticSpecs, setStaticSpecs] = useState(null);
  const [liveData, setLiveData] = useState(null);
  const location = useLocation();

  const { checkLiveStats } = useAlerts();
  const historyHook = useHistory(liveData);

  useEffect(() => {
    fetch('http://localhost:3001/api/specs')
      .then(res => res.json())
      .then(data => setStaticSpecs(data))
      .catch(err => console.error('Failed to fetch specs', err));

    socket.on('stats', (data) => {
      setLiveData(data);
    });

    return () => {
      socket.off('stats');
    };
  }, []);

  // Alert check
  useEffect(() => {
    if (liveData) {
      checkLiveStats(liveData);
    }
  }, [liveData, checkLiveStats]);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard Overview';
      case '/system': return 'System Details';
      case '/network': return 'Network Activity';
      case '/processes': return 'Process Monitor';
      case '/settings': return 'Settings';
      default: return 'Dashboard';
    }
  };

  return (
    <div className="min-h-screen flex bg-dark-bg text-slate-200 font-sans">
      <aside className="w-64 flex-shrink-0 border-r border-dark-border bg-dark-surface/50 backdrop-blur-xl p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2 bg-brand-primary/20 text-brand-primary rounded-xl">
            <Activity size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gradient">SysDash</h1>
        </div>

        <nav className="space-y-2">
          <NavItem to="/" icon={<LayoutDashboard />} label="Dashboard" />
          <NavItem to="/system" icon={<Cpu />} label="System" />
          <NavItem to="/network" icon={<Network />} label="Network" />
          <NavItem to="/processes" icon={<ListTree />} label="Processes" />
          <NavItem to="/settings" icon={<Settings />} label="Settings" />
        </nav>

        {staticSpecs && (
          <div className="mt-auto p-4 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Host System</p>
            <p className="text-sm font-semibold truncate" title={staticSpecs.os.hostname}>{staticSpecs.os.hostname}</p>
            <p className="text-xs text-slate-400 truncate mt-1">{staticSpecs.os.distro} {staticSpecs.os.arch}</p>
          </div>
        )}
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">{getPageTitle()}</h2>
            <p className="text-sm text-slate-400 mt-1">Real-time system telemetry</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700/50 shadow-sm">
              <div className={`w-2 h-2 rounded-full ${liveData ? 'bg-brand-success animate-pulse' : 'bg-brand-danger'}`}></div>
              <span className="text-xs font-medium">{liveData ? 'Live Sync Active' : 'Disconnected'}</span>
            </div>
          </div>
        </header>

        {(!staticSpecs || !liveData) ? (
          <LoadingSkeleton />
        ) : (
          <Routes>
            <Route path="/" element={
              <DashboardView 
                staticSpecs={staticSpecs} 
                liveData={liveData} 
                historyHook={historyHook} 
              />
            } />
            <Route path="/system" element={
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-max">
                <div className="md:col-span-2"><CpuWidget specs={staticSpecs.cpu} live={liveData.cpu} historyHook={historyHook} /></div>
                <div><MemoryWidget specs={staticSpecs.memory} live={liveData.memory} historyHook={historyHook} /></div>
                <div><StorageWidget specs={staticSpecs.disks} live={liveData.storage} /></div>
              </div>
            } />
            <Route path="/network" element={
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 auto-rows-max">
                <div className="lg:col-span-2"><NetworkWidget live={liveData.network} historyHook={historyHook} /></div>
              </div>
            } />
            <Route path="/processes" element={<ProcessMonitor processes={liveData.processes} />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        )}
      </main>
    </div>
  );
}

function DashboardView({ staticSpecs, liveData, historyHook }) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(1200);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(entries => {
      if (entries[0] && entries[0].contentRect.width > 0) {
        setWidth(entries[0].contentRect.width);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Load layout from localStorage
  const savedLayouts = useMemo(() => {
    const saved = localStorage.getItem('sysdash-layout');
    return saved ? JSON.parse(saved) : {
      lg: [
        { i: 'cpu', x: 0, y: 0, w: 8, h: 2 },
        { i: 'mem', x: 8, y: 0, w: 4, h: 2 },
        { i: 'net', x: 0, y: 2, w: 4, h: 2 },
        { i: 'disk', x: 4, y: 2, w: 8, h: 2 }
      ]
    };
  }, []);

  const onLayoutChange = (layout, layouts) => {
    localStorage.setItem('sysdash-layout', JSON.stringify(layouts));
  };

  return (
    <div className="-mx-4" ref={containerRef}>
      <Responsive
        className="layout"
        width={width}
        layouts={savedLayouts}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={180}
        onLayoutChange={onLayoutChange}
        draggableHandle=".drag-handle"
        margin={[24, 24]}
      >
        <div key="cpu" className="flex flex-col h-full rounded-xl overflow-hidden shadow-lg relative bg-dark-surface/80 border border-dark-border">
          <div className="drag-handle absolute top-4 right-4 z-10 w-6 h-6 flex items-center justify-center cursor-move text-slate-500 hover:text-slate-300">⋮⋮</div>
          <CpuWidget specs={staticSpecs.cpu} live={liveData.cpu} historyHook={historyHook} isGrid />
        </div>
        <div key="mem" className="flex flex-col h-full rounded-xl overflow-hidden shadow-lg relative bg-dark-surface/80 border border-dark-border">
          <div className="drag-handle absolute top-4 right-4 z-10 w-6 h-6 flex items-center justify-center cursor-move text-slate-500 hover:text-slate-300">⋮⋮</div>
          <MemoryWidget specs={staticSpecs.memory} live={liveData.memory} historyHook={historyHook} isGrid />
        </div>
        <div key="net" className="flex flex-col h-full rounded-xl overflow-hidden shadow-lg relative bg-dark-surface/80 border border-dark-border">
          <div className="drag-handle absolute top-4 right-4 z-10 w-6 h-6 flex items-center justify-center cursor-move text-slate-500 hover:text-slate-300">⋮⋮</div>
          <NetworkWidget live={liveData.network} historyHook={historyHook} isGrid />
        </div>
        <div key="disk" className="flex flex-col h-full rounded-xl overflow-hidden shadow-lg relative bg-dark-surface/80 border border-dark-border">
          <div className="drag-handle absolute top-4 right-4 z-10 w-6 h-6 flex items-center justify-center cursor-move text-slate-500 hover:text-slate-300">⋮⋮</div>
          <StorageWidget specs={staticSpecs.disks} live={liveData.storage} isGrid />
        </div>
      </Responsive>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 h-[380px] bg-slate-800/50 rounded-xl animate-pulse border border-slate-700/50"></div>
      <div className="h-[380px] bg-slate-800/50 rounded-xl animate-pulse border border-slate-700/50"></div>
      <div className="h-[380px] bg-slate-800/50 rounded-xl animate-pulse border border-slate-700/50"></div>
      <div className="md:col-span-2 h-[380px] bg-slate-800/50 rounded-xl animate-pulse border border-slate-700/50"></div>
    </div>
  );
}

function NavItem({ icon, label, to }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-brand-primary/10 text-brand-primary shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`
      }
    >
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </NavLink>
  );
}

export default App;
