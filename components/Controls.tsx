
import React from 'react';
import { LayoutConfig, Density, Rhythm, Balance } from '../types';
import { Grid3X3, ArrowUpDown, Scale, Plus, RefreshCw, Download, Box, Shuffle, Activity } from 'lucide-react';

interface ControlsProps {
  config: LayoutConfig;
  setConfig: React.Dispatch<React.SetStateAction<LayoutConfig>>;
  onAddItem: () => void;
  onShuffle: () => void;
  onReset: () => void;
  onGenerate: () => void;
  itemCount: number;
}

const Controls: React.FC<ControlsProps> = ({ 
    config, 
    setConfig, 
    onAddItem,
    onShuffle, 
    onReset, 
    onGenerate,
    itemCount
}) => {
  
  const updateConfig = (key: keyof LayoutConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const SectionTitle = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-200">
      <Icon size={14} />
      <span className="text-xs font-mono uppercase tracking-widest">{title}</span>
    </div>
  );

  const RadioGroup = ({ label, options, current, onChange }: any) => (
    <div className="mb-6">
      <div className="flex flex-col gap-2">
        {options.map((opt: any) => (
            <label 
                key={opt.value} 
                className={`
                    flex items-center gap-3 p-2 cursor-pointer border transition-colors
                    ${current === opt.value 
                        ? 'bg-black text-white border-black' 
                        : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                    }
                `}
            >
                <input 
                    type="radio" 
                    className="hidden" 
                    checked={current === opt.value} 
                    onChange={() => onChange(opt.value)} 
                />
                <span className={`w-2 h-2 border ${current === opt.value ? 'bg-white border-white' : 'border-zinc-400'}`} />
                <span className="text-xs font-medium uppercase tracking-wide">{opt.label}</span>
            </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-80 bg-zinc-50 border-r border-black h-full overflow-y-auto flex flex-col">
        <div className="p-6 border-b border-black">
            <h1 className="text-xl font-bold tracking-tight">DESIGN_NOTE</h1>
            <p className="text-xs font-mono text-zinc-500 mt-1">GENERATIVE LAYOUT ENGINE v1.1</p>
        </div>

        <div className="p-6 flex-1">
            {/* Actions Area */}
            <div className="mb-8">
                 <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-200">
                    <Box size={14} />
                    <span className="text-xs font-mono uppercase tracking-widest">Structure ({itemCount})</span>
                </div>
                <div className="flex gap-2 mb-2">
                    <button 
                        onClick={onAddItem}
                        className="flex-1 bg-white border border-zinc-300 p-3 hover:bg-zinc-100 hover:border-zinc-500 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                    >
                        <Plus size={16} /> Add
                    </button>
                    <button 
                        onClick={onShuffle}
                        className="bg-white border border-zinc-300 p-3 hover:bg-zinc-100 hover:border-zinc-500 flex items-center justify-center text-zinc-600 transition-colors"
                        title="Shuffle Order"
                    >
                        <Shuffle size={16} />
                    </button>
                    <button 
                        onClick={onReset}
                        className="bg-white border border-zinc-300 p-3 hover:bg-zinc-100 hover:border-zinc-500 flex items-center justify-center text-zinc-600 transition-colors"
                        title="Reset Default"
                    >
                        <RefreshCw size={16} />
                    </button>
                </div>
            </div>

            <SectionTitle icon={Grid3X3} title="Density" />
            <RadioGroup 
                current={config.density}
                onChange={(v: Density) => updateConfig('density', v)}
                options={[
                    { label: 'Compact (Data)', value: Density.COMPACT },
                    { label: 'Airy (Editorial)', value: Density.AIRY },
                ]}
            />

            <SectionTitle icon={ArrowUpDown} title="Rhythm" />
            <RadioGroup 
                current={config.rhythm}
                onChange={(v: Rhythm) => updateConfig('rhythm', v)}
                options={[
                    { label: 'Uniform (Linear)', value: Rhythm.UNIFORM },
                    { label: 'Fibonacci (Golden)', value: Rhythm.DYNAMIC },
                    { label: 'Alternating (A-B-A-B)', value: Rhythm.ALTERNATING },
                    { label: 'Random (Syncopated)', value: Rhythm.RANDOM },
                ]}
            />

            <SectionTitle icon={Scale} title="Balance" />
            <RadioGroup 
                current={config.balance}
                onChange={(v: Balance) => updateConfig('balance', v)}
                options={[
                    { label: 'Text-Heavy', value: Balance.TEXT_HEAVY },
                    { label: 'Visual-Heavy', value: Balance.VISUAL_HEAVY },
                ]}
            />
        </div>

        {/* Generate Button Area */}
        <div className="p-6 border-t border-black bg-white">
            <button 
                onClick={onGenerate}
                className="w-full bg-black text-white p-4 flex items-center justify-between group hover:bg-zinc-800 transition-colors"
            >
                <div className="text-left">
                    <span className="block text-xs font-mono text-zinc-400 mb-1">EXPORT SCAFFOLD</span>
                    <span className="block font-bold">Generate .ZIP</span>
                </div>
                <Download size={20} className="group-hover:translate-y-1 transition-transform" />
            </button>
            <div className="text-[10px] font-mono text-zinc-400 leading-relaxed mt-4 text-center">
                INCLUDES: VITE + REACT + TAILWIND<br/>
                READY TO DEPLOY
            </div>
        </div>
    </div>
  );
};

export default Controls;
