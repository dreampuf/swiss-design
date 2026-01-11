
import React from 'react';
import { ContentType, GridItem, Density } from '../types';
import { Image, BarChart3, Type, AlignLeft, ArrowRight } from 'lucide-react';

interface ContentBlockProps {
  item: GridItem;
  density: Density;
}

const ContentBlock: React.FC<ContentBlockProps> = ({ item, density }) => {
  const isCompact = density === Density.COMPACT;
  
  // Base padding based on density
  const paddingClass = isCompact ? 'p-3' : 'p-6';
  
  // Adaptive Logic based on allocated space
  const isTiny = item.colSpan <= 2;
  const isSmall = item.colSpan <= 4;
  const isWide = item.colSpan >= 8;

  // SPACER handling
  if (item.type === ContentType.SPACER) {
      return (
          <div className="w-full h-full border border-black/10 relative overflow-hidden bg-zinc-50/50">
             {/* Diagonal Hatch Pattern */}
             <div 
                className="absolute inset-0 opacity-10" 
                style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 10px)'
                }}
             />
          </div>
      );
  }

  // Common wrapper styles: strict borders, white background
  const wrapperClass = `
    h-full w-full bg-white border border-black flex flex-col relative overflow-hidden transition-all duration-500 ease-in-out hover:bg-zinc-50
    ${paddingClass}
  `;

  // Render abstract visualization based on type
  const renderContent = () => {
    switch (item.type) {
      case ContentType.HEADLINE:
        if (isTiny) {
            // Tiny Headline: Just a big letter H
            return (
                <div className="flex items-center justify-center h-full">
                    <span className="text-4xl font-bold">H1</span>
                </div>
            );
        }
        return (
          <div className="flex flex-col h-full justify-end gap-2">
            <div className="w-8 h-8 border border-black flex items-center justify-center mb-auto">
                <Type size={16} />
            </div>
            <div className="h-8 bg-black w-full" />
            <div className={`h-8 bg-black ${isSmall ? 'w-full' : 'w-3/4'}`} />
          </div>
        );
      
      case ContentType.TEXT:
        if (isSmall) {
             // Fallback for Small Text: Title Only + Icon
             return (
                 <div className="flex flex-col justify-between h-full">
                     <div className="h-4 w-1/2 bg-zinc-800 mb-2" />
                     <ArrowRight size={16} className="text-zinc-400 self-end" />
                 </div>
             );
        }
        // Normal Text
        return (
          <div className="flex flex-col h-full gap-2">
            <div className="w-6 h-6 border border-zinc-400 flex items-center justify-center mb-2">
                <AlignLeft size={12} className="text-zinc-500" />
            </div>
            {/* Abstract text bars */}
            <div className="h-2 bg-zinc-300 w-full" />
            <div className="h-2 bg-zinc-300 w-full" />
            <div className="h-2 bg-zinc-300 w-11/12" />
            {!isTiny && (
                <>
                <div className="h-2 bg-zinc-300 w-full" />
                <div className="h-2 bg-zinc-300 w-4/6" />
                </>
            )}
          </div>
        );

      case ContentType.IMAGE:
        return (
          <div className="h-full w-full relative bg-zinc-100 border-inner border-zinc-300 flex flex-col justify-between overflow-hidden group-hover:bg-zinc-200 transition-colors">
            {/* Technical crosslines often found in placeholders */}
            <div className="absolute inset-0 border border-transparent">
                <svg className="w-full h-full text-zinc-300" preserveAspectRatio="none">
                    <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeWidth="1" />
                    <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeWidth="1" />
                </svg>
            </div>
            {!isTiny && (
                <div className="z-10 bg-black text-white px-2 py-1 text-xs font-mono inline-block w-max m-2">
                FIG. {item.id}
                </div>
            )}
            <div className="z-10 self-end m-2">
                <Image size={isTiny ? 16 : 24} className="text-zinc-500" />
            </div>
          </div>
        );

      case ContentType.STATISTIC:
        if (isTiny) {
            // Condensed Metric
            return (
                <div className="flex flex-col items-center justify-center h-full">
                    <div className="text-xl font-bold tracking-tighter">84%</div>
                </div>
            );
        }
        return (
          <div className="flex flex-col h-full justify-between">
            <div className="flex justify-between items-start">
               <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase">Metric</span>
               <BarChart3 size={16} />
            </div>
            <div>
              <div className="text-4xl font-bold tracking-tighter tabular-nums leading-none">
                84.2<span className="text-lg text-zinc-400">%</span>
              </div>
              <div className="h-1 w-full bg-zinc-200 mt-2 overflow-hidden">
                <div className="h-full bg-black w-[84%]" />
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={wrapperClass}>
        {/* Meta Label - Only show if enough space */}
        {!isTiny && (
            <div className="absolute top-0 right-0 p-1 opacity-0 hover:opacity-100 transition-opacity z-10 pointer-events-none">
                <span className="text-[10px] font-mono bg-black text-white px-1">
                    {item.colSpan}x{item.rowSpan}
                </span>
            </div>
        )}
        {renderContent()}
    </div>
  );
};

export default ContentBlock;
