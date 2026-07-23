import React, { useState } from 'react';
import { 
  Shield, 
  Upload, 
  FileText, 
  Tag, 
  Trash2, 
  Edit3, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  Zap,
  Globe,
  Mail,
  Server,
  Link,
  Coins,
  Copy,
  Check,
  Code
} from 'lucide-react';

export interface ExtractedEntity {
  id: string;
  value: string;
  entity_type: 'IP' | 'EMAIL' | 'DOMAIN' | 'URL' | 'CRYPTO_WALLET' | string;
  confidence: number;
  count: number;
}

export const EntityExtractor: React.FC = () => {
  const [textContent, setTextContent] = useState<string>(
    `[OSINT Cyber Intelligence Log]
Target IP: 192.168.1.105
C2 Domain: malicious-command.xyz
Email Contact: threat_actor@darknet-group.org
Ransom Wallet: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa
URL Endpoint: https://exfil-node9.tech/api/v1/gate`
  );

  const [tlpRating, setTlpRating] = useState<'TLP:WHITE' | 'TLP:GREEN' | 'TLP:AMBER' | 'TLP:RED'>('TLP:GREEN');
  const [entities, setEntities] = useState<ExtractedEntity[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  // 靜態正則解析引擎
  const extractEntitiesLocally = () => {
    setIsProcessing(true);
    const patterns = [
      { type: 'IP', regex: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g },
      { type: 'EMAIL', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
      { type: 'URL', regex: /https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g },
      { type: 'DOMAIN', regex: /\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:com|org|net|gov|edu|io|co|cc|info|biz|me|tw|cn|ru|uk|de|jp|us|xyz|tech)\b/g },
      { type: 'CRYPTO_WALLET', regex: /\b(?:[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[qpzry9x8gf25el34a23hk5j4ndlu706d45w6s2e]{38,59})\b/g }
    ];

    const foundMap = new Map<string, ExtractedEntity>();

    patterns.forEach(({ type, regex }) => {
      const matches = textContent.match(regex);
      if (matches) {
        matches.forEach((val) => {
          const trimmed = val.trim();
          if (foundMap.has(trimmed)) {
            foundMap.get(trimmed)!.count += 1;
          } else {
            foundMap.set(trimmed, {
              id: Math.random().toString(36).substring(2, 9),
              value: trimmed,
              entity_type: type,
              confidence: type === 'CRYPTO_WALLET' ? 0.98 : 1.0,
              count: 1
            });
          }
        });
      }
    });

    setTimeout(() => {
      setEntities(Array.from(foundMap.values()));
      setIsProcessing(false);
      triggerToast(`🎉 成功自動提取 ${foundMap.size} 個 OSINT 實體標籤！`);
    }, 300);
  };

  // 複製單一實體
  const handleCopySingle = (entity: ExtractedEntity) => {
    navigator.clipboard.writeText(entity.value);
    setCopiedId(entity.id);
    triggerToast(`📋 已複製: ${entity.value}`);
    setTimeout(() => setCopiedId(null), 1200);
  };

  // 複製全體實體文字
  const handleCopyAllText = () => {
    if (entities.length === 0) return;
    const text = entities.map(e => `${e.entity_type}: ${e.value}`).join('\n');
    navigator.clipboard.writeText(text);
    triggerToast(`📋 已複製全部 ${entities.length} 個實體！`);
  };

  // 實體標籤顏色主題
  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'IP': return 'bg-cyan-950/80 text-cyan-400 border-cyan-700/60 shadow-cyan-950/50 hover:border-cyan-400';
      case 'EMAIL': return 'bg-purple-950/80 text-purple-400 border-purple-700/60 shadow-purple-950/50 hover:border-purple-400';
      case 'DOMAIN': return 'bg-emerald-950/80 text-emerald-400 border-emerald-700/60 shadow-emerald-950/50 hover:border-emerald-400';
      case 'URL': return 'bg-amber-950/80 text-amber-400 border-amber-700/60 shadow-amber-950/50 hover:border-amber-400';
      case 'CRYPTO_WALLET': return 'bg-rose-950/80 text-rose-400 border-rose-700/60 shadow-rose-950/50 hover:border-rose-400';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'IP': return <Server className="w-3.5 h-3.5 mr-1 text-cyan-400" />;
      case 'EMAIL': return <Mail className="w-3.5 h-3.5 mr-1 text-purple-400" />;
      case 'DOMAIN': return <Globe className="w-3.5 h-3.5 mr-1 text-emerald-400" />;
      case 'URL': return <Link className="w-3.5 h-3.5 mr-1 text-amber-400" />;
      case 'CRYPTO_WALLET': return <Coins className="w-3.5 h-3.5 mr-1 text-rose-400" />;
      default: return <Tag className="w-3.5 h-3.5 mr-1 text-slate-400" />;
    }
  };

  const getTlpBadge = (tlp: string) => {
    switch (tlp) {
      case 'TLP:WHITE': return 'bg-slate-100 text-slate-900 font-bold';
      case 'TLP:GREEN': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
      case 'TLP:AMBER': return 'bg-amber-500/20 text-amber-400 border border-amber-500/40';
      case 'TLP:RED': return 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse';
      default: return 'bg-slate-800 text-slate-300';
    }
  };

  const handleDelete = (id: string) => {
    setEntities(entities.filter(e => e.id !== id));
  };

  const handleStartEdit = (entity: ExtractedEntity) => {
    setEditingId(entity.id);
    setEditValue(entity.value);
  };

  const handleSaveEdit = (id: string) => {
    setEntities(entities.map(e => e.id === id ? { ...e, value: editValue } : e));
    setEditingId(null);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ tlpRating, entities }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `osint_extracted_entities_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-slate-950 text-slate-100 rounded-xl border border-slate-800 shadow-2xl font-mono">
      {/* Toast 快訊通知 */}
      {toastMessage && (
        <div className="fixed top-20 right-8 bg-cyan-950 border border-cyan-500/80 text-cyan-300 px-4 py-2 rounded-lg shadow-xl z-50 text-xs animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-cyan-950 border border-cyan-700/60 rounded-lg shadow-lg">
            <Shield className="w-6 h-6 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-slate-100 flex items-center gap-2">
              OSINT 情報自動提取中台 <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">v1.1 Developer Edition</span>
            </h1>
            <p className="text-xs text-slate-400">極速特徵辨識、組員一鍵數據複製與 TLP情報標籤工作台</p>
          </div>
        </div>

        {/* TLP Selector */}
        <div className="flex items-center space-x-2 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
          <span className="text-xs text-slate-400 pl-2">TLP 評級:</span>
          {(['TLP:WHITE', 'TLP:GREEN', 'TLP:AMBER', 'TLP:RED'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setTlpRating(level)}
              className={`px-2.5 py-1 text-xs rounded transition-all ${
                tlpRating === level ? getTlpBadge(level) : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {level.replace('TLP:', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        
        {/* 左側：輸入區 */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-cyan-400" /> 原始情報資料輸入 (CSV / TXT / JSON / 日誌)
            </label>
            <span className="text-xs text-slate-500">{textContent.length} 字元</span>
          </div>

          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="請在此貼上 OSINT 情報文本、威脅日誌或爬取內容..."
            className="w-full h-80 p-4 bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg focus:outline-none focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500/50 resize-none font-mono tracking-wide leading-relaxed"
          />

          <div className="flex items-center space-x-3">
            <button
              onClick={extractEntitiesLocally}
              disabled={isProcessing || !textContent.trim()}
              className="flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold text-xs rounded-lg shadow-lg transition-all disabled:opacity-50"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-current" />}
              <span>{isProcessing ? '正則解析中...' : '立即自動提取實體'}</span>
            </button>

            <button
              onClick={() => setTextContent('')}
              className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs rounded-lg border border-slate-800"
            >
              清空
            </button>
          </div>
        </div>

        {/* 右側：實體 Badges 區 */}
        <div className="flex flex-col space-y-4 bg-slate-900/60 p-5 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Tag className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-slate-200">實體提取結果 (Extracted Badges)</span>
              <span className="text-xs px-2 py-0.5 bg-cyan-950 text-cyan-400 rounded-full border border-cyan-800">
                {entities.length}
              </span>
            </div>

            {entities.length > 0 && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopyAllText}
                  className="flex items-center space-x-1 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-800"
                >
                  <Copy className="w-3 h-3" />
                  <span>一鍵複製全部</span>
                </button>
                <button
                  onClick={handleExportJSON}
                  className="flex items-center space-x-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 px-2 py-1 rounded"
                >
                  <Download className="w-3 h-3" />
                  <span>JSON</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-[300px] max-h-[360px] overflow-y-auto pr-1 space-y-2">
            {entities.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
                <Upload className="w-8 h-8 mb-2 stroke-1 opacity-60" />
                <p className="text-xs">尚無提取的實體。</p>
                <p className="text-[11px] text-slate-600 mt-1">請在左側輸入文字並點擊「自動提取」。</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {entities.map((entity) => (
                  <div
                    key={entity.id}
                    className={`inline-flex items-center px-3 py-1.5 rounded-md border shadow-md text-xs transition-all ${getBadgeStyle(
                      entity.entity_type
                    )}`}
                  >
                    {getEntityIcon(entity.entity_type)}

                    {editingId === entity.id ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(entity.id)}
                        className="bg-slate-900 text-slate-100 px-1 py-0.5 rounded text-xs border border-slate-600 focus:outline-none w-36"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleStartEdit(entity)}
                        className="cursor-pointer hover:underline font-mono"
                        title="點擊可進行線上編輯"
                      >
                        {entity.value}
                      </span>
                    )}

                    <span className="ml-2 px-1.5 py-0.2 text-[10px] bg-slate-900/60 rounded text-slate-400 border border-slate-700/50">
                      {entity.entity_type} {entity.count > 1 ? `(${entity.count})` : ''}
                    </span>

                    {/* 操作按鈕群：複製、編輯、刪除 */}
                    <div className="flex items-center ml-2 space-x-1 border-l border-slate-700/50 pl-1.5">
                      <button
                        onClick={() => handleCopySingle(entity)}
                        title="複製此實體內容"
                        className="opacity-70 hover:opacity-100 text-cyan-300 transition-opacity"
                      >
                        {copiedId === entity.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>

                      {editingId === entity.id ? (
                        <button onClick={() => handleSaveEdit(entity.id)} className="text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button onClick={() => handleStartEdit(entity)} className="opacity-60 hover:opacity-100">
                          <Edit3 className="w-3 h-3" />
                        </button>
                      )}

                      <button onClick={() => handleDelete(entity.id)} className="opacity-60 hover:opacity-100 hover:text-rose-400">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntityExtractor;
