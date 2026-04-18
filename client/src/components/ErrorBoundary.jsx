import React from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("Dashboard Error Caught by Boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-dark-bg text-slate-200 font-sans p-4">
          <div className="max-w-2xl w-full bg-slate-800/80 backdrop-blur-xl border border-red-500/30 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-700/50 flex items-center gap-4 bg-red-500/10">
              <div className="p-3 bg-red-500/20 text-red-400 rounded-xl">
                <AlertOctagon size={32} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-100">Dashboard Crashed</h1>
                <p className="text-sm text-slate-400 mt-1">A critical runtime error prevented the application from rendering.</p>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">Error Message</h3>
                <div className="p-4 bg-slate-900/80 rounded-lg border border-slate-700/50 font-mono text-sm text-red-400 break-words">
                  {this.state.error?.toString() || "Unknown Error"}
                </div>
              </div>

              {this.state.errorInfo && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">Component Stack trace</h3>
                  <div className="p-4 bg-slate-900/80 rounded-lg border border-slate-700/50 font-mono text-xs text-slate-400 overflow-x-auto whitespace-pre-wrap max-h-64 overflow-y-auto">
                    {this.state.errorInfo.componentStack}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-700/50 bg-slate-800/50 flex justify-end">
              <button 
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-6 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg transition-colors font-medium shadow-lg shadow-brand-primary/20"
              >
                <RefreshCw size={18} />
                Reload Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
