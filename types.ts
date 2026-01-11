
export enum ContentType {
  HEADLINE = 'headline',
  TEXT = 'text',
  IMAGE = 'image',
  STATISTIC = 'statistic',
  SPACER = 'spacer', // Structural filler
}

export enum AspectRatio {
  SQUARE = 'square', // 1:1
  LANDSCAPE = 'landscape', // 16:9
  PORTRAIT = 'portrait', // 3:4
}

export enum Density {
  COMPACT = 'compact',
  AIRY = 'airy',
}

export enum Rhythm {
  UNIFORM = 'uniform', // Matches content weight linearly
  DYNAMIC = 'dynamic', // Matches content weight exponentially (Fibonacci)
  ALTERNATING = 'alternating', // Structural ABAB pattern (Structure > Content)
  RANDOM = 'random', // Syncopated / Jazz (Chaos > Content)
}

export enum Balance {
  TEXT_HEAVY = 'text-heavy',
  VISUAL_HEAVY = 'visual-heavy',
}

export interface ContentItem {
  id: string;
  type: ContentType;
  weight: 1 | 2 | 3 | 4; // Visual importance
  aspectRatio: AspectRatio;
  label?: string; // For the wireframe display
}

export interface LayoutConfig {
  density: Density;
  rhythm: Rhythm;
  balance: Balance;
}

export interface GridItem extends ContentItem {
  colSpan: number;
  rowSpan: number;
  colStart: number;
  rowStart: number;
  className?: string;
}
