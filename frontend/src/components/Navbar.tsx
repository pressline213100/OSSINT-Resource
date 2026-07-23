import React from 'react';
import { Shield, Server, Database, FileText, Activity, Code } from 'lucide-react';

interface NavbarProps {
  activeTab: 'EXTRACTOR' | 'GRAPH' | 'GRID' | 'DEV_TOOLS';
  setActiveTab: (tab: 'EXTRACTOR' | 'GRAPH' | 'GRID' | 'DEV_TOOLS') => void;
  entityCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, entityCount }) => {
  return (
    <nav className="w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* LOGO 與系統標題 */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-950 border border-cyan-700/80 rounded-lg shadow-lg shadow-cyan-950/60">
            <Shield className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-base tracking-wider text-slate-100 font-mono">
                OSINT<span className="text-cyan-400">HUB</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                SYSTEM ONLINE
              </span>
            </div>
            <p className="text-[11px] text-slate-400">OSINT 2026 黑客松情報中台 Web App</p>
          </div>
        </div>

        {/* 頁籤切換 Navbar */}
        <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-lg border border-slate-800 font-mono text-xs">
          <button
            onClick={() => setActiveTab('EXTRACTOR')}
            className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition-all ${
              activeTab === 'EXTRACTOR'
                ? 'bg-cyan-950 text-cyan-400 border border-cyan-700/60 font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>實體抽取</span>
          </button>

          <button
            onClick={() => setActiveTab('GRAPH')}
            className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition-all ${
              activeTab === 'GRAPH'
                ? 'bg-cyan-950 text-cyan-400 border border-cyan-700/60 font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>情報圖譜</span>
          </button>

          <button
            onClick={() => setActiveTab('GRID')}
            className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition-all ${
              activeTab === 'GRID'
                ? 'bg-cyan-950 text-cyan-400 border border-cyan-700/60 font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>整理網格</span>
            <span className="ml-1 px-1.5 py-0.2 bg-slate-800 text-slate-300 rounded-full text-[10px]">
              {entityCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('DEV_TOOLS')}
            className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition-all ${
              activeTab === 'DEV_TOOLS'
                ? 'bg-purple-950 text-purple-400 border border-purple-700/60 font-bold shadow-md'
                : 'text-purple-400/80 hover:text-purple-300'
            }`}
          >
            <Code className="w-3.5 h-3.5 text-purple-400" />
            <span>👨‍💻 開發者數據提取 (Dev Suite)</span>
          </button>
        </div>

        {/* 後端連線狀態 */}
        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <div className="flex items-center space-x-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <Server className="w-3.5 h-3.5 text-cyan-400" />
            <span>FastAPI:</span>
            <span className="text-emerald-400 font-bold">http://localhost:8000</span>
          </div>
        </div>
      </div>
    </nav>
  );
};
