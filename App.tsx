import React, { useState, useMemo } from 'react';
import { LayoutConfig, Density, Rhythm, Balance, ContentItem, ContentType, AspectRatio } from './types';
import { INITIAL_ITEMS } from './constants';
import { generateLayout } from './lib/layoutEngine';
import { generateScaffold } from './lib/projectGenerator'; // New Import
import ContentBlock from './components/ContentBlock';
import Controls from './components/Controls';

const App: React.FC = () => {
  // State for layout configuration
  const [config, setConfig] = useState<LayoutConfig>({
    density: Density.COMPACT,
    rhythm: Rhythm.UNIFORM,
    balance: Balance.TEXT_HEAVY,
  });

  // State for Items (moved from constants to allow adding/removing)
  const [items, setItems] = useState<ContentItem[]>(INITIAL_ITEMS);

  // Derived state: The layout grid
  const gridItems = useMemo(() => {
    return generateLayout(items, config);
  }, [items, config]);

  // Handlers
  const handleAddItem = () => {
    const types = Object.values(ContentType);
    const ratios = Object.values(AspectRatio);
    
    // Random simple generator for variety
    const newType = types[Math.floor(Math.random() * types.length)];
    const newRatio = ratios[Math.floor(Math.random() * ratios.length)];
    const newWeight = Math.floor(Math.random() * 4) + 1; // 1-4

    const newItem: ContentItem = {
      id: Math.random().toString(36).substr(2, 9),
      type: newType,
      weight: newWeight as 1|2|3|4,
      aspectRatio: newRatio,
      label: 'NEW_ITEM'
    };
    
    setItems([...items, newItem]);
  };

  const handleShuffle = () => {
    setItems((currentItems) => {
      const shuffled = [...currentItems];
      // Fisher-Yates shuffle
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
  };

  const handleReset = () => {
    setItems(INITIAL_ITEMS);
  };

  const handleGenerate = () => {
    generateScaffold(gridItems, config);
  };

  // Determine container padding and gap based on density
  // Also set row height unit for the grid to create the "Block" feel
  const containerClasses = config.density === Density.COMPACT 
    ? 'p-4 gap-4' 
    : 'p-8 gap-8';
    
  const rowHeight = config.density === Density.COMPACT ? '100px' : '140px';

  return (
    <div className="flex h-screen w-full overflow-hidden font-sans text-ink bg-paper selection:bg-black selection:text-white">
      {/* Sidebar Controls */}
      <Controls 
        config={config} 
        setConfig={setConfig} 
        onAddItem={handleAddItem}
        onShuffle={handleShuffle}
        onReset={handleReset}
        onGenerate={handleGenerate}
        itemCount={items.length}
      />

      {/* Main Viewport */}
      <main className="flex-1 h-full overflow-y-auto relative scroll-smooth">
        
        {/* Grid Background (Visual Guide) */}
        <div className="absolute inset-0 pointer-events-none opacity-5 z-0" aria-hidden="true">
            <div className={`grid grid-cols-12 h-full w-full max-w-7xl mx-auto px-4 ${config.density === Density.COMPACT ? 'gap-4' : 'gap-8'}`}>
                {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-full bg-black/20 border-x border-black/10" />
                ))}
            </div>
        </div>

        {/* Content Container */}
        <div className={`max-w-7xl mx-auto min-h-full flex flex-col ${config.density === Density.COMPACT ? 'py-4' : 'py-8'}`}>
          
            {/* Header / Meta info */}
            <div className="mb-8 px-4 border-b border-black pb-4 flex justify-between items-end bg-white/80 backdrop-blur-sm sticky top-0 z-20">
                <div>
                    <h2 className="text-4xl font-bold tracking-tighter uppercase mb-2">Issue No. 001</h2>
                    <div className="flex gap-4 text-xs font-mono">
                        <span>GRID: 12_COL</span>
                        <span>ITEMS: {gridItems.length}</span>
                        <span>DENSITY: {config.density.toUpperCase()}</span>
                    </div>
                </div>
                <div className="text-right hidden sm:block">
                    <div className="h-2 w-24 bg-black mb-1"></div>
                    <div className="h-1 w-12 bg-zinc-400 ml-auto"></div>
                </div>
            </div>

            {/* The Generative Grid */}
            <div 
                className={`grid grid-cols-12 ${containerClasses}`}
                style={{
                  gridAutoRows: rowHeight,
                  transition: 'gap 0.3s ease-in-out, padding 0.3s ease-in-out'
                }}
            >
                {gridItems.map((item) => (
                    <div 
                        key={item.id}
                        className="transition-all duration-500 ease-in-out group relative"
                        style={{
                            gridColumnStart: item.colStart,
                            gridColumnEnd: `span ${item.colSpan}`,
                            gridRowStart: item.rowStart,
                            gridRowEnd: `span ${item.rowSpan}`,
                        }}
                    >
                        <ContentBlock item={item} density={config.density} />
                        {/* Hover visual indicator of column/row span */}
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black text-white text-[10px] px-1 font-mono transition-opacity pointer-events-none z-20">
                            {item.colSpan}x{item.rowSpan}
                        </div>
                    </div>
                ))}
            </div>

             {/* Footer Mark */}
             <div className="mt-12 mb-24 flex justify-center opacity-30">
                <div className="w-4 h-4 bg-black rounded-full" />
             </div>
        </div>
      </main>
    </div>
  );
};

export default App;