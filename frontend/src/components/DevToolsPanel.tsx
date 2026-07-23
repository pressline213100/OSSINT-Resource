import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Code, 
  Terminal, 
  FileCode, 
  Braces, 
  Share2, 
  Download, 
  Sparkles,
  Layers,
  Database
} from 'lucide-react';
import { ExtractedEntity } from '../components/EntityExtractor';

interface DevToolsPanelProps {
  entities: ExtractedEntity[];
  tlpRating: string;
}

export const DevToolsPanel: React.FC<DevToolsPanelProps> = ({ entities, tlpRating }) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<'PYTHON' | 'JS' | 'CURL' | 'STIX'>('PYTHON');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 觸發 Toast 通知
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // 複製純文字至剪貼簿
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(label);
    showToast(`✅ 已成功複製 ${label} 至剪貼簿！`);
    setTimeout(() => setCopiedType(null), 1500);
  };

  // 按類型取得實體數值陣列
  const getEntitiesByType = (type: string) => {
    return entities.filter(e => e.entity_type === type).map(e => e.value);
  };

  // 複製所有指定類型的實體 (一行一個)
  const handleCopyTypeList = (type: string) => {
    const list = getEntitiesByType(type);
    if (list.length === 0) {
      showToast(`⚠️ 尚無 ${type} 類型的實體可複製`);
      return;
    }
    copyToClipboard(list.join('\n'), `所有 ${type} (${list.length}個)`);
  };

  // 複製為 Python 程式碼字典格式
  const handleCopyPythonDict = () => {
    const grouped: Record<string, string[]> = {};
    ['IP', 'EMAIL', 'DOMAIN', 'URL', 'CRYPTO_WALLET'].forEach(type => {
      grouped[type.toLowerCase()] = getEntitiesByType(type);
    });

    const pyCode = `# OSINT Extracted Entities (TLP Rating: ${tlpRating})\n` +
      `osint_data = {\n` +
      `    "tlp_rating": "${tlpRating}",\n` +
      `    "entities": {\n` +
      Object.entries(grouped)
        .map(([k, v]) => `        "${k}": ${JSON.stringify(v)}`)
        .join(',\n') +
      `\n    }\n}`;

    copyToClipboard(pyCode, 'Python 字典程式碼');
  };

  // 複製為 JSON 格式
  const handleCopyJSON = () => {
    const payload = {
      tlp_rating: tlpRating,
      total_count: entities.length,
      extracted_at: new Date().toISOString(),
      entities: entities.map(e => ({
        value: e.value,
        type: e.entity_type,
        count: e.count,
        confidence: e.confidence
      }))
    };
    copyToClipboard(JSON.stringify(payload, null, 2), 'JSON 格式數據');
  };

  // 程式碼片段：Python Requests
  const getPythonSnippet = () => {
    return `import requests

url = "http://localhost:8000/api/v1/upload"
payload = {
    "source_name": "Dev Script Upload",
    "tlp_rating": "${tlpRating}",
    "text_content": """${entities.map(e => e.value).join('\n')}"""
}

response = requests.post(url, data=payload)
data = response.json()
print("Extracted Entities:", data["extracted_entities"])`;
  };

  // 程式碼片段：JavaScript Fetch
  const getJSSnippet = () => {
    return `// JavaScript / Node.js Dev Snippet
const response = await fetch("http://localhost:8000/api/v1/upload", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    source_name: "JS Frontend",
    tlp_rating: "${tlpRating}",
    text_content: \`${entities.map(e => e.value).join('\n')}\`
  })
});
const result = await response.json();
console.log("OSINT Result:", result);`;
  };

  // 程式碼片段：cURL
  const getCurlSnippet = () => {
    return `curl -X POST "http://localhost:8000/api/v1/upload" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "source_name=Dev_cURL" \\
  -d "tlp_rating=${tlpRating}" \\
  -d "text_content=${encodeURIComponent(entities.map(e => e.value).join(' '))}"`;
  };

  // STIX 2.1 Threat Intel Format
  const getStixSnippet = () => {
    return JSON.stringify({
      type: "bundle",
      id: `bundle--${Math.random().toString(36).substring(2, 10)}`,
      objects: entities.map(e => ({
        type: "indicator",
        spec_version: "2.1",
        id: `indicator--${Math.random().toString(36).substring(2, 10)}`,
        pattern: `[${e.entity_type.toLowerCase()}:value = '${e.value}']`,
        valid_from: new Date().toISOString()
      }))
    }, null, 2);
  };

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6 font-mono">
      {/* Toast 快訊通知 */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-cyan-950 border border-cyan-500/80 text-cyan-300 px-4 py-2.5 rounded-lg shadow-2xl z-50 flex items-center space-x-2 text-xs animate-bounce">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 標頭 Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-cyan-950 border border-cyan-700/60 rounded-lg shadow-lg">
            <Code className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              👨‍💻 開發者數據提取與程式碼協同專區 (Developer Extract Suite)
            </h2>
            <p className="text-xs text-slate-400">專為寫程式的組員設計：支援一鍵複製特徵列表、Python/JS 代碼片段與 JSON/STIX 匯出</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">目前可提取實體:</span>
          <span className="font-bold text-cyan-400">{entities.length} 個</span>
        </div>
      </div>

      {/* 第一區：一鍵快速複製列表 (Quick Copy Badges & Lists) */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <Copy className="w-4 h-4 text-cyan-400" /> 一鍵分類批量複製 (Batch Copy Lists for Analysts)
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs">
          <button
            onClick={() => handleCopyTypeList('IP')}
            className="p-3 bg-slate-900 hover:bg-cyan-950/60 border border-cyan-900/60 hover:border-cyan-500/80 rounded-lg flex flex-col items-center space-y-1 transition-all text-cyan-400"
          >
            <span className="font-bold text-sm">{getEntitiesByType('IP').length}</span>
            <span>複製 IP 列表</span>
          </button>

          <button
            onClick={() => handleCopyTypeList('EMAIL')}
            className="p-3 bg-slate-900 hover:bg-purple-950/60 border border-purple-900/60 hover:border-purple-500/80 rounded-lg flex flex-col items-center space-y-1 transition-all text-purple-400"
          >
            <span className="font-bold text-sm">{getEntitiesByType('EMAIL').length}</span>
            <span>複製 Email 列表</span>
          </button>

          <button
            onClick={() => handleCopyTypeList('DOMAIN')}
            className="p-3 bg-slate-900 hover:bg-emerald-950/60 border border-emerald-900/60 hover:border-emerald-500/80 rounded-lg flex flex-col items-center space-y-1 transition-all text-emerald-400"
          >
            <span className="font-bold text-sm">{getEntitiesByType('DOMAIN').length}</span>
            <span>複製 Domain 列表</span>
          </button>

          <button
            onClick={() => handleCopyTypeList('URL')}
            className="p-3 bg-slate-900 hover:bg-amber-950/60 border border-amber-900/60 hover:border-amber-500/80 rounded-lg flex flex-col items-center space-y-1 transition-all text-amber-400"
          >
            <span className="font-bold text-sm">{getEntitiesByType('URL').length}</span>
            <span>複製 URL 列表</span>
          </button>

          <button
            onClick={() => handleCopyTypeList('CRYPTO_WALLET')}
            className="p-3 bg-slate-900 hover:bg-rose-950/60 border border-rose-900/60 hover:border-rose-500/80 rounded-lg flex flex-col items-center space-y-1 transition-all text-rose-400"
          >
            <span className="font-bold text-sm">{getEntitiesByType('CRYPTO_WALLET').length}</span>
            <span>複製 BTC 錢包</span>
          </button>

          <button
            onClick={handleCopyPythonDict}
            className="p-3 bg-slate-900 hover:bg-blue-950/60 border border-blue-900/60 hover:border-blue-500/80 rounded-lg flex flex-col items-center space-y-1 transition-all text-blue-400"
          >
            <Braces className="w-4 h-4 mb-0.5" />
            <span>複製 Python 字典</span>
          </button>
        </div>
      </div>

      {/* 第二區：程式碼片段產生器 (Code Snippet Generator for Developers) */}
      <div className="space-y-3 bg-slate-900/60 p-5 rounded-xl border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-semibold text-slate-200">寫程式組員專用：API 串接代碼模板 (Code Snippets)</h3>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            {(['PYTHON', 'JS', 'CURL', 'STIX'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveCodeTab(tab)}
                className={`px-3 py-1 rounded transition-all ${
                  activeCodeTab === tab
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-700/60 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab === 'PYTHON' && 'Python (requests)'}
                {tab === 'JS' && 'JavaScript (fetch)'}
                {tab === 'CURL' && 'cURL Command'}
                {tab === 'STIX' && 'STIX 2.1 Threat Feed'}
              </button>
            ))}
          </div>
        </div>

        {/* Code Content Block */}
        <div className="relative">
          <pre className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 overflow-x-auto font-mono leading-relaxed">
            {activeCodeTab === 'PYTHON' && getPythonSnippet()}
            {activeCodeTab === 'JS' && getJSSnippet()}
            {activeCodeTab === 'CURL' && getCurlSnippet()}
            {activeCodeTab === 'STIX' && getStixSnippet()}
          </pre>

          <button
            onClick={() => {
              let text = '';
              if (activeCodeTab === 'PYTHON') text = getPythonSnippet();
              if (activeCodeTab === 'JS') text = getJSSnippet();
              if (activeCodeTab === 'CURL') text = getCurlSnippet();
              if (activeCodeTab === 'STIX') text = getStixSnippet();
              copyToClipboard(text, `${activeCodeTab} 代碼片段`);
            }}
            className="absolute top-3 right-3 flex items-center space-x-1.5 px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-400 text-xs rounded-lg transition-all"
          >
            {copiedType?.includes('代碼片段') ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>複製此代碼</span>
          </button>
        </div>
      </div>
    </div>
  );
};
