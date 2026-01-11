# Swiss Grid Generator

A sophisticated generative design tool that creates aesthetic, Swiss-style grid layouts using an "elastic Tetris" packing algorithm. Built for designers and developers to explore editorial-grade layouts programmatically and export them as production-ready code.

## ⚡ Features

- **Generative Layout Engine**: A custom algorithm that intelligently packs diverse content types (Headlines, Images, Text, Statistics) into a strict 12-column grid.
- **Dynamic Design Parameters**:
  - **Density**: Toggle between `Compact` (Data-driven) and `Airy` (Editorial) whitespace.
  - **Rhythm**: Apply different visual cadences including `Uniform`, `Dynamic` (Fibonacci-based), `Alternating`, and `Random`.
  - **Balance**: Shift the weight between `Text-Heavy` and `Visual-Heavy` content.
- **Interactive Workbench**: Add, shuffle, and reset content items in real-time to see how the engine adapts.
- **Instant Scaffolding**: One-click export to a downloadable `.zip` containing a complete React + Tailwind CSS project pre-configured with your generated layout.

## 🛠️ Tech Stack

- **Core**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Exports**: [JSZip](https://stuk.github.io/jszip/) & [FileSaver](https://github.com/eligrey/FileSaver.js/)

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**

### Installation

1. Clone or download this repository.
2. Install the necessary dependencies:
   ```bash
   npm install
   ```

### Running Locally

Start the development server:
```bash
npm run dev
```
By default, the app will be available at `http://localhost:3000`.


## 🧠 Architecture

### The Layout Engine (`lib/layoutEngine.ts`)
The engine treats the grid as a 2D map. It identifies the next available "anchor" point and selects the most appropriate item from the queue based on the selected **Rhythm** and **Constraints**. If an item doesn't fit perfectly, the engine applies "elastic" logic to stretch adjacent items or inject spacers, ensuring no "dead air" in the Swiss grid.

### Project Generator (`lib/projectGenerator.ts`)
This module converts the virtual grid state into static React components. It generates a full project structure on-the-fly, including:
- `App.jsx` with hardcoded grid spans.
- `tailwind.config.js` with the project's color palette.
- A functional `package.json` for immediate `npm install`.
