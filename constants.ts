import { ContentType, AspectRatio, ContentItem } from './types';

export const INITIAL_ITEMS: ContentItem[] = [
  { id: '1', type: ContentType.HEADLINE, weight: 4, aspectRatio: AspectRatio.LANDSCAPE, label: 'MAIN_TITLE' },
  { id: '2', type: ContentType.TEXT, weight: 2, aspectRatio: AspectRatio.SQUARE, label: 'INTRO_COPY' },
  { id: '3', type: ContentType.IMAGE, weight: 2, aspectRatio: AspectRatio.SQUARE, label: 'HERO_IMG' },
  { id: '4', type: ContentType.STATISTIC, weight: 1, aspectRatio: AspectRatio.SQUARE, label: 'KPI_01' },
  { id: '5', type: ContentType.STATISTIC, weight: 1, aspectRatio: AspectRatio.SQUARE, label: 'KPI_02' },
  { id: '6', type: ContentType.TEXT, weight: 3, aspectRatio: AspectRatio.LANDSCAPE, label: 'BODY_TEXT_A' },
  { id: '7', type: ContentType.IMAGE, weight: 3, aspectRatio: AspectRatio.LANDSCAPE, label: 'DETAIL_SHOT' },
  { id: '8', type: ContentType.TEXT, weight: 1, aspectRatio: AspectRatio.PORTRAIT, label: 'SIDE_NOTE' },
  { id: '9', type: ContentType.TEXT, weight: 1, aspectRatio: AspectRatio.PORTRAIT, label: 'REF_LINK' },
  { id: '10', type: ContentType.IMAGE, weight: 4, aspectRatio: AspectRatio.LANDSCAPE, label: 'FULL_WIDTH_IMG' },
  { id: '11', type: ContentType.TEXT, weight: 2, aspectRatio: AspectRatio.SQUARE, label: 'CONCLUSION' },
  { id: '12', type: ContentType.STATISTIC, weight: 2, aspectRatio: AspectRatio.SQUARE, label: 'FINAL_METRIC' },
];