import React, { useState, useRef, useEffect } from 'react';
import { Scene, ShapeType } from './components/Scene';
import { Maximize2, Minimize2, Search, ChevronDown, Check, MousePointer2, Box, Palette, Anchor } from 'lucide-react';

const SHAPES: { id: ShapeType; name: string }[] = [
  { id: 'cube', name: '正方体 (Cube)' },
  { id: 'pyramid', name: '四角锥 (Square Pyramid)' },
  { id: 'tetrahedron', name: '正四面体 (Tetrahedron)' },
  { id: 'triangular-prism', name: '三棱柱 (Triangular Prism)' },
  { id: 'hexagonal-prism', name: '六棱柱 (Hexagonal Prism)' },
  { id: 'cylinder', name: '圆柱体 (Cylinder)' },
];

function ShapeSelect({ value, onChange }: { value: ShapeType, onChange: (val: ShapeType) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredShapes = SHAPES.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
  const selectedShape = SHAPES.find(s => s.id === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white border border-zinc-200 rounded-xl shadow-sm hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
      >
        <span className="text-sm font-medium text-zinc-900">
          {selectedShape ? selectedShape.name : '选择一个图形...'}
        </span>
        <ChevronDown size={16} className={`text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden">
          <div className="p-3 border-b border-zinc-100 flex items-center gap-2 bg-zinc-50/50">
            <Search size={16} className="text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索图形..."
              className="w-full text-sm bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-zinc-400"
              autoFocus
            />
          </div>
          <div className="max-h-60 overflow-y-auto p-2">
            {filteredShapes.length === 0 ? (
              <div className="p-4 text-sm text-zinc-500 text-center">未找到图形</div>
            ) : (
              filteredShapes.map(shape => (
                <button
                  key={shape.id}
                  onClick={() => {
                    onChange(shape.id);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg transition-colors ${
                    value === shape.id 
                      ? 'bg-indigo-50 text-indigo-700 font-medium' 
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {shape.name}
                  {value === shape.id && <Check size={16} className="text-indigo-600" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [shape, setShape] = useState<ShapeType>('cube');
  const [progress, setProgress] = useState(0);
  const [interactionMode, setInteractionMode] = useState<'view' | 'anchor' | 'paint'>('view');
  const [paintColor, setPaintColor] = useState('#ef4444');
  const [paintedFaces, setPaintedFaces] = useState<Record<string, string>>({});

  // Clear painted faces when shape changes
  useEffect(() => {
    setPaintedFaces({});
  }, [shape]);

  const handlePaintFace = (uuid: string, color: string) => {
    setPaintedFaces(prev => {
      const next = { ...prev };
      if (next[uuid] === color) {
        delete next[uuid]; // toggle off if clicking with same color
      } else {
        next[uuid] = color;
      }
      return next;
    });
  };

  return (
    <div className="flex h-screen w-full bg-zinc-50 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-zinc-200 shadow-sm flex flex-col z-10">
        <div className="p-6 border-b border-zinc-100">
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">3D 展开工具</h1>
          <p className="text-sm text-zinc-500 mt-1">探索几何图形的展开与折叠</p>
        </div>

        <div className="p-6 flex-1 flex flex-col gap-8 overflow-y-auto">
          {/* Shape Selection */}
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-zinc-900 uppercase tracking-wider">选择图形</h2>
            <ShapeSelect value={shape} onChange={setShape} />
          </div>

          {/* Mode Selection */}
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-zinc-900 uppercase tracking-wider">交互模式</h2>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setInteractionMode('view')}
                className={`flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                  interactionMode === 'view' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                    : 'bg-white text-zinc-600 hover:bg-zinc-50 border border-zinc-200'
                }`}
              >
                <Box size={16} />
                仅查看
              </button>
              <button
                onClick={() => setInteractionMode('anchor')}
                className={`flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                  interactionMode === 'anchor' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                    : 'bg-white text-zinc-600 hover:bg-zinc-50 border border-zinc-200'
                }`}
              >
                <Anchor size={16} />
                选择固定面
              </button>
              <button
                onClick={() => setInteractionMode('paint')}
                className={`flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                  interactionMode === 'paint' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                    : 'bg-white text-zinc-600 hover:bg-zinc-50 border border-zinc-200'
                }`}
              >
                <Palette size={16} />
                面部涂色
              </button>
            </div>

            {interactionMode === 'anchor' && (
              <p className="text-xs text-zinc-500 mt-1">
                点击任意一个面，将其作为折叠时的固定底座。
              </p>
            )}

            {interactionMode === 'paint' && (
              <div className="pt-3 animate-in fade-in slide-in-from-top-2 space-y-3">
                <label className="text-sm font-medium text-zinc-700 block">
                  画笔颜色
                </label>
                <div className="flex gap-2 items-center flex-wrap">
                  {['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#141414', '#ffffff'].map(c => (
                    <button
                      key={c}
                      onClick={() => setPaintColor(c)}
                      className={`w-7 h-7 rounded-full border-2 ${paintColor === c ? 'border-zinc-900 scale-110 shadow-sm' : 'border-zinc-200 hover:scale-110'} transition-transform`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input
                    type="color"
                    value={paintColor}
                    onChange={(e) => setPaintColor(e.target.value)}
                    className="w-7 h-7 p-0 border-0 rounded cursor-pointer"
                  />
                </div>
                <p className="text-xs text-zinc-500">
                  点击 3D 模型上的面进行涂色。再次点击取消涂色。
                </p>
              </div>
            )}
          </div>

          {/* Unfold Control */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-zinc-900 uppercase tracking-wider">展开进度</h2>
              <span className="text-xs font-mono text-zinc-500">{Math.round(progress * 100)}%</span>
            </div>
            
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={progress}
              onChange={(e) => setProgress(parseFloat(e.target.value))}
              className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />

            <div className="flex gap-2">
              <button 
                onClick={() => setProgress(0)}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-md text-sm font-medium transition-colors"
              >
                <Minimize2 size={16} />
                折叠
              </button>
              <button 
                onClick={() => setProgress(1)}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md text-sm font-medium transition-colors"
              >
                <Maximize2 size={16} />
                展开
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Viewport */}
      <div className="flex-1 relative cursor-move">
        <Scene 
          shape={shape} 
          progress={progress} 
          interactionMode={interactionMode}
          paintColor={paintColor}
          paintedFaces={paintedFaces}
          onPaintFace={handlePaintFace}
        />
        
        {/* Helper text */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-zinc-200 pointer-events-none">
          <p className="text-sm text-zinc-600 font-medium">
            {interactionMode === 'anchor' && '点击一个面将其设为固定底座'}
            {interactionMode === 'paint' && '点击面进行涂色'}
            {interactionMode === 'view' && '拖动以旋转 • 滚动以缩放'}
          </p>
        </div>
      </div>
    </div>
  );
}
