import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { EntityExtractor, ExtractedEntity } from '../components/EntityExtractor';
import { KnowledgeGraph } from './components/KnowledgeGraph';
import { DataGrid } from './components/DataGrid';
import { DevToolsPanel } from './components/DevToolsPanel';
import { Shield, Zap, FileSpreadsheet, Network, Code } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'EXTRACTOR' | 'GRAPH' | 'GRID' | 'DEV_TOOLS'>('EXTRACTOR');
  
  // 全域共享實體狀態
  const [globalEntities, setGlobalEntities] = useState<ExtractedEntity[]>([
    { id: '1', value: '192.168.1.105', entity_type: 'IP', confidence: 1.0, count: 3 },
    { id: '2', value: 'malicious-command.xyz', entity_type: 'DOMAIN', confidence: 1.0, count: 2 },
    { id: '3', value: 'threat_actor@darknet-group.org', entity_type: 'EMAIL', confidence: 1.0, count: 1 },
    { id: '4', value: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', entity_type: 'CRYPTO_WALLET', confidence: 0.98, count: 1 },
    { id: '5', value: 'https://exfil-node9.tech/gate.php', entity_type: 'URL', confidence: 1.0, count: 2 }
  ]);

  const [tlpRating, setTlpRating] = useState<string>('TLP:GREEN');

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* 頂部導覽列 */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        entityCount={globalEntities.length} 
      />

      {/* 主體驗內容區 */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        
        {/* Quick Stats Summary Banner */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3">
            <div className="p-2.5 bg-cyan-950/60 border border-cyan-700/50 rounded-lg text-cyan-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-slate-400">已識別實體總數</div>
              <div className="text-lg font-bold text-slate-100">{globalEntities.length} Nodes</div>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3">
            <div className="p-2.5 bg-purple-950/60 border border-purple-700/50 rounded-lg text-purple-400">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <div className="text-slate-400">預估情報網路關聯</div>
              <div className="text-lg font-bold text-slate-100">
                {Math.max(0, (globalEntities.length * (globalEntities.length - 1)) / 2)} Edges
              </div>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-950/60 border border-emerald-700/50 rounded-lg text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-slate-400">情報等級 (TLP Level)</div>
              <div className="text-lg font-bold text-emerald-400">{tlpRating}</div>
            </div>
          </div>

          <div 
            onClick={() => setActiveTab('DEV_TOOLS')}
            className="bg-slate-950/80 border border-purple-900/60 hover:border-purple-500 p-4 rounded-xl flex items-center space-x-3 cursor-pointer transition-all"
          >
            <div className="p-2.5 bg-purple-950/60 border border-purple-700/50 rounded-lg text-purple-400">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <div className="text-slate-400">寫程式組員提取專區</div>
              <div className="text-xs font-bold text-purple-400 underline">開啟開發者套件 ➜</div>
            </div>
          </div>
        </div>

        {/* 頁籤對應畫面 */}
        {activeTab === 'EXTRACTOR' && (
          <EntityExtractor />
        )}

        {activeTab === 'GRAPH' && (
          <KnowledgeGraph entities={globalEntities} />
        )}

        {activeTab === 'GRID' && (
          <DataGrid 
            entities={globalEntities} 
            onUpdateEntity={setGlobalEntities} 
            tlpRating={tlpRating} 
          />
        )}

        {activeTab === 'DEV_TOOLS' && (
          <DevToolsPanel 
            entities={globalEntities} 
            tlpRating={tlpRating} 
          />
        )}
      </main>

      {/* 頁尾 */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        OSINT 2026 Hackathon MVP - 情報中台 Web 系統 | Built with React + FastAPI + Tailwind CSS
      </footer>
    </div>
  );
};

export default App;
