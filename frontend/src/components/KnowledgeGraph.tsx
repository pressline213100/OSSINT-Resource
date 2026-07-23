import React, { useState, useEffect, useRef } from 'react';
import { Network, ZoomIn, ZoomOut, RefreshCw, Layers, Info, Filter } from 'lucide-react';
import { ExtractedEntity } from './EntityExtractor';

interface KnowledgeGraphProps {
  entities: ExtractedEntity[];
}

interface NodePosition {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  entity: ExtractedEntity;
}

export const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ entities }) => {
  const [selectedNode, setSelectedNode] = useState<ExtractedEntity | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [nodes, setNodes] = useState<NodePosition[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // 初始化節點與簡單物理導向佈局 (Force-directed layout simulation)
  useEffect(() => {
    if (entities.length === 0) {
      setNodes([]);
      return;
    }

    const width = 800;
    const height = 500;

    const initialNodes: NodePosition[] = entities.map((ent, i) => {
      const angle = (i / entities.length) * 2 * Math.PI;
      const radius = 160 + Math.random() * 80;
      return {
        id: ent.id,
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        entity: ent,
      };
    });

    setNodes(initialNodes);
  }, [entities]);

  // 取得實體顏色
  const getNodeColor = (type: string) => {
    switch (type) {
      case 'IP': return '#22d3ee'; // cyan-400
      case 'EMAIL': return '#c084fc'; // purple-400
      case 'DOMAIN': return '#34d399'; // emerald-400
      case 'URL': return '#fbbf24'; // amber-400
      case 'CRYPTO_WALLET': return '#fb7185'; // rose-400
      default: return '#94a3b8'; // slate-400
    }
  };

  // Canvas 繪製關聯圖譜與連線
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 篩選節點
      const activeNodes = filterType === 'ALL' 
        ? nodes 
        : nodes.filter(n => n.entity.entity_type === filterType);

      // 繪製背景網格與暗色科技背景
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.5;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // 繪製邊 (Edges / Connections between entities)
      for (let i = 0; i < activeNodes.length; i++) {
        for (let j = i + 1; j < activeNodes.length; j++) {
          const n1 = activeNodes[i];
          const n2 = activeNodes[j];

          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 260) {
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);

            const isHighlighted = selectedNode && (selectedNode.id === n1.id || selectedNode.id === n2.id);
            ctx.strokeStyle = isHighlighted ? '#06b6d4' : 'rgba(51, 65, 85, 0.4)';
            ctx.lineWidth = isHighlighted ? 2 : 1;
            if (isHighlighted) {
              ctx.setLineDash([4, 4]);
            } else {
              ctx.setLineDash([]);
            }
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }

      // 繪製節點 (Nodes)
      activeNodes.forEach(node => {
        const color = getNodeColor(node.entity.entity_type);
        const isSelected = selectedNode?.id === node.id;

        // 外層 Glow 效果
        ctx.beginPath();
        ctx.arc(node.x, node.y, isSelected ? 22 : 16, 0, Math.PI * 2);
        ctx.fillStyle = color + (isSelected ? '55' : '22');
        ctx.fill();

        // 主體圓圈
        ctx.beginPath();
        ctx.arc(node.x, node.y, isSelected ? 12 : 8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = isSelected ? '#ffffff' : '#0f172a';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.stroke();

        // 標籤文字 (Label)
        ctx.font = isSelected ? 'bold 12px "Fira Code", monospace' : '10px "Fira Code", monospace';
        ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText(node.entity.value, node.x, node.y + (isSelected ? 28 : 22));
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isRunning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [nodes, selectedNode, filterType]);

  // 點擊 Canvas 挑選節點
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clicked = nodes.find(node => {
      const dx = node.x - x;
      const dy = node.y - y;
      return Math.sqrt(dx * dx + dy * dy) <= 24;
    });

    setSelectedNode(clicked ? clicked.entity : null);
  };

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col space-y-4">
      {/* 標頭說明與操作列 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <Network className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h2 className="text-sm font-bold tracking-wider text-slate-100">OSINT 情報網絡圖譜 (Intelligence Knowledge Graph)</h2>
          <span className="text-xs px-2 py-0.5 bg-slate-900 text-slate-400 rounded border border-slate-800">
            {nodes.length} 實體節點
          </span>
        </div>

        {/* 篩選控制器 */}
        <div className="flex items-center space-x-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">類型過濾:</span>
          {['ALL', 'IP', 'EMAIL', 'DOMAIN', 'URL', 'CRYPTO_WALLET'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2 py-1 rounded transition-all ${
                filterType === t 
                  ? 'bg-cyan-950 text-cyan-400 border border-cyan-700/60 font-bold' 
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas 畫布 */}
      <div className="relative w-full h-[420px] bg-[#090d16] rounded-lg border border-slate-800/80 overflow-hidden flex items-center justify-center">
        {entities.length === 0 ? (
          <div className="text-center text-slate-500 text-xs">
            <Network className="w-10 h-10 mx-auto mb-2 opacity-30 stroke-1" />
            <p>尚未產生情報網絡圖譜。</p>
            <p className="text-[11px] text-slate-600 mt-1">請上傳或貼上情報資料提取實體。</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={800}
            height={420}
            onClick={handleCanvasClick}
            className="w-full h-full cursor-pointer"
          />
        )}

        {/* 點擊的實體 Detail Card */}
        {selectedNode && (
          <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md border border-cyan-500/50 p-4 rounded-lg shadow-xl w-64 text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold text-cyan-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5" /> 節點情報詳情
              </span>
              <button onClick={() => setSelectedNode(null)} className="text-slate-500 hover:text-slate-300">✕</button>
            </div>
            <div className="font-mono text-slate-200 break-all bg-slate-950 p-2 rounded border border-slate-800">
              {selectedNode.value}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
              <div>類型: <span className="text-slate-200 font-bold">{selectedNode.entity_type}</span></div>
              <div>出現次數: <span className="text-cyan-400 font-bold">{selectedNode.count}</span></div>
              <div>可信度: <span className="text-emerald-400 font-bold">{(selectedNode.confidence * 100).toFixed(0)}%</span></div>
              <div>關聯權重: <span className="text-purple-400 font-bold">High</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
