
import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { LayoutConfig, GridItem, Density } from '../types';

/**
 * Generates the source code for App.jsx based on the current layout state.
 * It hardcodes the calculated logic into the output so the user gets a static, clean file.
 */
const generateAppJSX = (items: GridItem[], config: LayoutConfig): string => {
  const gapClass = config.density === Density.COMPACT ? 'gap-4 p-4' : 'gap-8 p-8';
  const rowHeight = config.density === Density.COMPACT ? '100px' : '140px';
  
  // We generate a list of div elements with the calculated col-spans embedded.
  const gridChildren = items.map((item) => {
    
    // SPACER Logic
    if (item.type === 'spacer') {
         return `
        <div 
            className="border border-black/10 relative overflow-hidden bg-zinc-50/50"
            style={{ 
                gridColumnStart: ${item.colStart},
                gridColumnEnd: 'span ${item.colSpan}',
                gridRowStart: ${item.rowStart},
                gridRowEnd: 'span ${item.rowSpan}'
            }}
        >
            <div 
                className="absolute inset-0 opacity-10"
                style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 10px)'
                }}
            />
        </div>`;
    }

    // Determine content placeholder based on type
    let innerContent = '';
    
    // Simple logic mirror of ContentBlock
    const isTiny = item.colSpan <= 2;
    const isSmall = item.colSpan <= 4;
    
    switch(item.type) {
        case 'headline':
            innerContent = `
            <div className="flex flex-col h-full justify-end gap-2">
                <div className="w-8 h-8 border border-black flex items-center justify-center mb-auto">H1</div>
                <div className="h-8 bg-black w-full" />
                <div className="h-8 bg-black w-3/4" />
            </div>`;
            break;
        case 'image':
             innerContent = `
             <div className="h-full w-full bg-zinc-100 relative flex items-center justify-center">
                ${!isTiny ? `<span className="font-mono text-xs text-zinc-400 absolute top-2 left-2">IMG_${item.id}</span>` : ''}
                <div className="border border-zinc-300 w-full h-full opacity-50"></div>
             </div>`;
             break;
        case 'statistic':
             if (isTiny) {
                 innerContent = `<div className="flex items-center justify-center h-full font-bold text-xl">84%</div>`;
             } else {
                 innerContent = `
                 <div className="flex flex-col h-full justify-between">
                    <span className="text-xs font-mono uppercase text-zinc-500">Metric</span>
                    <div className="text-4xl font-bold tracking-tighter">84%</div>
                 </div>`;
             }
             break;
        default: // Text
            if (isSmall) {
                 innerContent = `
                 <div className="flex flex-col justify-between h-full">
                     <div className="h-4 w-1/2 bg-zinc-800 mb-2" />
                     <div className="self-end text-zinc-400">→</div>
                 </div>`;
            } else {
                innerContent = `
                <div className="flex flex-col gap-2">
                    <div className="h-2 bg-zinc-300 w-full" />
                    <div className="h-2 bg-zinc-300 w-full" />
                    <div className="h-2 bg-zinc-300 w-2/3" />
                </div>`;
            }
    }

    return `
        <div 
            className="border border-black bg-white p-4 flex flex-col transition-all hover:shadow-lg relative overflow-hidden"
            style={{ 
                gridColumnStart: ${item.colStart},
                gridColumnEnd: 'span ${item.colSpan}',
                gridRowStart: ${item.rowStart},
                gridRowEnd: 'span ${item.rowSpan}'
            }}
        >
            ${!isTiny ? `
            <div className="mb-4 text-[10px] font-mono bg-black text-white w-max px-1">
                ${item.type.toUpperCase()}
            </div>` : ''}
            ${innerContent}
        </div>`;
  }).join('\n        ');

  return `import React from 'react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#f4f4f5] font-sans text-[#18181b]">
      <main className="max-w-7xl mx-auto min-h-screen flex flex-col">
        
        {/* Header */}
        <header className="p-8 border-b border-black flex justify-between items-end bg-white">
            <h1 className="text-4xl font-bold tracking-tighter">GENERATED LAYOUT</h1>
            <div className="font-mono text-xs">
                DENSITY: ${config.density.toUpperCase()}<br/>
                GRID: 12-COL
            </div>
        </header>

        {/* Grid Container */}
        <div 
            className="grid grid-cols-12 ${gapClass}"
            style={{ gridAutoRows: '${rowHeight}' }}
        >
            ${gridChildren}
        </div>
        
      </main>
    </div>
  );
}
`;
};

const generatePackageJSON = (projectName: string) => {
  return JSON.stringify({
    name: projectName,
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      lint: 'eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0',
      preview: 'vite preview'
    },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0',
      'lucide-react': '^0.300.0'
    },
    devDependencies: {
      '@types/react': '^18.2.43',
      '@types/react-dom': '^18.2.17',
      '@vitejs/plugin-react': '^4.2.1',
      autoprefixer: '^10.4.16',
      postcss: '^8.4.32',
      tailwindcss: '^3.4.0',
      vite: '^5.0.8'
    }
  }, null, 2);
};

const generateTailwindConfig = () => {
  return `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        'paper': '#f4f4f5',
        'ink': '#18181b',
      }
    },
  },
  plugins: [],
}`;
};

const generateIndexCSS = () => {
  return `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Space+Mono:wght@400;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #f4f4f5;
  color: #18181b;
}`;
};

export const generateScaffold = async (items: GridItem[], config: LayoutConfig) => {
  const zip = new JSZip();
  const projectName = 'swiss-grid-scaffold';

  // Root files
  zip.file('package.json', generatePackageJSON(projectName));
  zip.file('tailwind.config.js', generateTailwindConfig());
  zip.file('postcss.config.js', `export default { plugins: { tailwindcss: {}, autoprefixer: {}, }, }`);
  zip.file('vite.config.js', `import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react'; export default defineConfig({ plugins: [react()], });`);
  
  zip.file('index.html', `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Swiss Grid Export</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`);

  // Src folder
  const src = zip.folder('src');
  if (src) {
      src.file('App.jsx', generateAppJSX(items, config));
      src.file('index.css', generateIndexCSS());
      src.file('main.jsx', `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`);
  }

  // Generate and download
  const content = await zip.generateAsync({ type: 'blob' });
  // Handle file-saver import structure (defensive fallback for esm.sh)
  // @ts-ignore
  const saveAs = FileSaver.saveAs || FileSaver;
  saveAs(content, `${projectName}.zip`);
};
