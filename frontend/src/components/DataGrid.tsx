import React, { useState } from 'react';
import { Table, Search, Download, Trash2, Edit2, ShieldAlert, Check, RefreshCw } from 'lucide-react';
import { ExtractedEntity } from './EntityExtractor';

interface DataGridProps {
  entities: ExtractedEntity[];
  onUpdateEntity: (updated: ExtractedEntity[]) => void;
  tlpRating: string;
}

export const DataGrid: React.FC<DataGridProps> = ({ entities, onUpdateEntity, tlpRating }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const filteredEntities = entities.filter(ent => {
    const matchesSearch = ent.value.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || ent.entity_type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleDelete = (id: string) => {
    onUpdateEntity(entities.filter(e => e.id !== id));
  };

  const handleSaveEdit = (id: string) => {
    onUpdateEntity(entities.map(e => e.id === id ? { ...e, value: editValue } : e));
    setEditingId(null);
  };

  const exportCSV = () => {
    const headers = ['Entity Value', 'Type', 'Count', 'Confidence', 'TLP Rating'];
    const rows = filteredEntities.map(e => [e.value, e.entity_type, e.count, e.confidence, tlpRating]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `osint_threat_entities_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col space-y-4 font-mono">
      {/* 工具列 Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <Table className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-100">情報資料整理網格 (Data Curation Grid)</h2>
          <span className="text-xs px-2 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded">
            {filteredEntities.length} / {entities.length}
          </span>
        </div>

        {/* 搜尋與過濾選項 */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="搜尋實體數值..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 w-44"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">所有實體類型</option>
            <option value="IP">IPv4 位址</option>
            <option value="EMAIL">Email 郵件</option>
            <option value="DOMAIN">Domain 網域</option>
            <option value="URL">URL 網址</option>
            <option value="CRYPTO_WALLET">Cryptocurrency 錢包</option>
          </select>

          <button
            onClick={exportCSV}
            disabled={filteredEntities.length === 0}
            className="flex items-center space-x-1 py-1.5 px-3 bg-cyan-950 hover:bg-cyan-900 text-cyan-400 border border-cyan-800 rounded-lg transition-all disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>匯出 CSV</span>
          </button>
        </div>
      </div>

      {/* 資料表格 */}
      <div className="overflow-x-auto border border-slate-800 rounded-lg">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">實體特徵數值 (Entity Value)</th>
              <th className="p-3">實體類型</th>
              <th className="p-3">出現次數</th>
              <th className="p-3">可信度</th>
              <th className="p-3">TLP 評級</th>
              <th className="p-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredEntities.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-8 text-slate-500">
                  尚無相符的情報實體資料。
                </td>
              </tr>
            ) : (
              filteredEntities.map((ent) => (
                <tr key={ent.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-3 font-mono font-semibold text-slate-200">
                    {editingId === ent.id ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="bg-slate-900 text-cyan-400 px-2 py-1 rounded border border-cyan-600 focus:outline-none w-full"
                      />
                    ) : (
                      <span className="text-cyan-400">{ent.value}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[11px] bg-slate-900 border border-slate-800 text-slate-300">
                      {ent.entity_type}
                    </span>
                  </td>
                  <td className="p-3 text-slate-300 font-bold">{ent.count}</td>
                  <td className="p-3">
                    <span className="text-emerald-400">{(ent.confidence * 100).toFixed(0)}%</span>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {tlpRating}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {editingId === ent.id ? (
                      <button
                        onClick={() => handleSaveEdit(ent.id)}
                        className="p-1 text-emerald-400 hover:text-emerald-300 mr-2"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => { setEditingId(ent.id); setEditValue(ent.value); }}
                        className="p-1 text-slate-400 hover:text-slate-200 mr-2"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(ent.id)}
                      className="p-1 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
