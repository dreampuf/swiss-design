
import { ContentItem, LayoutConfig, GridItem, Rhythm, Balance, ContentType, AspectRatio } from '../types';

const COLS = 12;

// --- 1. Rule Matrix (The Physics) ---
const CONSTRAINTS: Record<ContentType, { minW: number; maxW: number; minH: number; maxH: number }> = {
  [ContentType.HEADLINE]: { minW: 6, maxW: 12, minH: 1, maxH: 4 },
  [ContentType.TEXT]: { minW: 4, maxW: 12, minH: 2, maxH: 8 },
  [ContentType.IMAGE]: { minW: 3, maxW: 12, minH: 2, maxH: 12 },
  [ContentType.STATISTIC]: { minW: 2, maxW: 6, minH: 1, maxH: 4 },
  [ContentType.SPACER]: { minW: 1, maxW: 12, minH: 1, maxH: 12 },
};

// --- 2. Shape Logic ---
interface Dimensions {
    w: number;
    h: number;
}

const getPreferredShape = (item: ContentItem, config: LayoutConfig, index: number): Dimensions => {
    let w = 4;
    let h = 2; // Default

    switch (config.rhythm) {
        case Rhythm.UNIFORM:
            w = item.weight * 3;
            h = item.aspectRatio === AspectRatio.PORTRAIT ? 2 : 1;
            break;
        case Rhythm.DYNAMIC:
            if (item.weight === 1) { w = 2; h = 1; }
            if (item.weight === 2) { w = 3; h = 2; }
            if (item.weight === 3) { w = 6; h = 3; }
            if (item.weight === 4) { w = 8; h = 5; }
            break;
        case Rhythm.ALTERNATING:
            w = index % 2 === 0 ? 8 : 4;
            h = 4;
            break;
        case Rhythm.RANDOM:
            const seed = item.id.charCodeAt(0) + index;
            const sizes = [{w:3,h:2}, {w:4,h:2}, {w:4,h:4}, {w:6,h:3}, {w:2,h:2}];
            const s = sizes[seed % sizes.length];
            w = s.w; h = s.h;
            if (item.weight === 4) { w = 8; h = 6; }
            break;
    }

    if (config.rhythm !== Rhythm.UNIFORM) {
        if (item.aspectRatio === AspectRatio.SQUARE) h = Math.max(1, Math.round(w / 1.5));
        else if (item.aspectRatio === AspectRatio.PORTRAIT) h = w + 1;
        else if (item.aspectRatio === AspectRatio.LANDSCAPE) h = Math.max(1, Math.floor(w / 2));
    }

    if (config.balance === Balance.VISUAL_HEAVY && item.type === ContentType.IMAGE) {
        w += 2; h += 1;
    }

    // Apply Constraints (Clamping)
    const rules = CONSTRAINTS[item.type];
    w = Math.max(rules.minW, Math.min(rules.maxW, w));
    h = Math.max(rules.minH, Math.min(rules.maxH, h));

    return { w, h };
};

// --- 3. The 2D Grid Map Logic ---

class GridMap {
    // Store Item ID (string) or NULL if empty
    cells: (string | null)[][] = [];

    constructor() {
        this.expand(10);
    }

    expand(rowsNeeded: number) {
        for (let i = 0; i < rowsNeeded; i++) {
            this.cells.push(new Array(COLS).fill(null));
        }
    }

    findAnchor(): { r: number, c: number } {
        for (let r = 0; r < this.cells.length; r++) {
            for (let c = 0; c < COLS; c++) {
                if (this.cells[r][c] === null) {
                    return { r, c };
                }
            }
        }
        const currentLen = this.cells.length;
        this.expand(5);
        return { r: currentLen, c: 0 };
    }

    // Check if a range is completely empty
    isEmpty(r: number, c: number, w: number, h: number): boolean {
        if (c + w > COLS) return false;
        if (r + h > this.cells.length) this.expand((r + h) - this.cells.length);

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (this.cells[r + y][c + x] !== null) return false;
            }
        }
        return true;
    }

    occupy(r: number, c: number, w: number, h: number, id: string) {
        if (r + h > this.cells.length) this.expand((r + h) - this.cells.length);
        for (let y = 0; y < h; y++) {
             for (let x = 0; x < w; x++) {
                this.cells[r + y][c + x] = id;
            }
        }
    }

    getItemId(r: number, c: number): string | null {
        if (r < 0 || r >= this.cells.length || c < 0 || c >= COLS) return null;
        return this.cells[r][c];
    }
}

// --- 4. Main Generator (Elastic Tetris) ---

export const generateLayout = (items: ContentItem[], config: LayoutConfig): GridItem[] => {
  const map = new GridMap();
  const processedItems: GridItem[] = [];
  
  // Clone items to a queue we can mutate (remove from)
  let queue = [...items];

  // Track max row used to know where to stop filling spacers
  let maxRowUsed = 0;

  // Safety break
  let safetyCounter = 0;
  while (queue.length > 0 && safetyCounter < 1000) {
    safetyCounter++;
    
    // 1. Find the Anchor
    const anchor = map.findAnchor();

    // 2. Scan available width
    let maxAvailableW = 0;
    while (
        anchor.c + maxAvailableW < COLS && 
        map.getItemId(anchor.r, anchor.c + maxAvailableW) === null
    ) {
        maxAvailableW++;
    }

    // 3. Find Best Candidate
    let candidateIdx = -1;
    let placement = { w: 0, h: 0 };

    for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        const rules = CONSTRAINTS[item.type];
        
        if (rules.minW > maxAvailableW) continue;

        const preferred = getPreferredShape(item, config, i);
        let testW = Math.min(preferred.w, maxAvailableW);
        let testH = preferred.h;
        
        if (testW < rules.minW) testW = rules.minW;

        // Attempt fit with height shrinkage
        while (testH >= rules.minH) {
            if (map.isEmpty(anchor.r, anchor.c, testW, testH)) {
                candidateIdx = i;
                placement = { w: testW, h: testH };
                break;
            }
            testH--;
        }

        // Attempt fit with width shrinkage
        if (candidateIdx === -1) {
             let shrinkW = testW;
             while (shrinkW >= rules.minW) {
                 let shrinkH = preferred.h;
                 while (shrinkH >= rules.minH) {
                     if (map.isEmpty(anchor.r, anchor.c, shrinkW, shrinkH)) {
                         candidateIdx = i;
                         placement = { w: shrinkW, h: shrinkH };
                         break;
                     }
                     shrinkH--;
                 }
                 if (candidateIdx !== -1) break;
                 shrinkW--;
             }
        }

        if (candidateIdx !== -1) break; 
    }

    // 4. Action
    if (candidateIdx !== -1) {
        // MATCH FOUND: Optimization - Horizontal Gap Eating
        // Check if there's a small gap left in this row that no other item can likely fill
        let finalW = placement.w;
        const remainingW = maxAvailableW - finalW;
        
        let gapIsUsable = false;
        // Check if any other item in queue could fit in the remaining space
        if (remainingW >= 2) {
             for (let j = 0; j < queue.length; j++) {
                 if (j === candidateIdx) continue;
                 if (CONSTRAINTS[queue[j].type].minW <= remainingW) {
                     gapIsUsable = true;
                     break;
                 }
             }
        }

        // If the gap is not usable (or very small), expand current item to consume it
        // This prevents 1-2 col spacers at end of rows
        if (!gapIsUsable && remainingW > 0) {
            const itemType = queue[candidateIdx].type;
            const proposedW = finalW + remainingW;
            if (proposedW <= CONSTRAINTS[itemType].maxW) {
                finalW = proposedW;
            }
        }
        
        // Finalize Placement
        const item = queue[candidateIdx];
        map.occupy(anchor.r, anchor.c, finalW, placement.h, item.id);
        
        // Update maxRow
        const bottom = anchor.r + placement.h;
        if (bottom > maxRowUsed) maxRowUsed = bottom;

        processedItems.push({
            ...item,
            colStart: anchor.c + 1,
            rowStart: anchor.r + 1,
            colSpan: finalW,
            rowSpan: placement.h
        });
        queue.splice(candidateIdx, 1);
    } else {
        // NO MATCH: Handle Dead Space
        
        // Strategy A: Vertical Elasticity (Stretch Item Above)
        // Check if there is an item directly above that we can extend down
        let expanded = false;
        
        // We look at the item above the anchor position
        const idAbove = map.getItemId(anchor.r - 1, anchor.c);
        
        if (idAbove) {
            // Find that item in our processed list
            const itemAbove = processedItems.find(i => i.id === idAbove);
            
            if (itemAbove) {
                const rules = CONSTRAINTS[itemAbove.type];

                // Check Max Height Constraint to prevent "super long content blocks"
                if (itemAbove.rowSpan < rules.maxH) {
                    // Ensure the item above lines up with our anchor horizontally
                    const expansionRow = (itemAbove.rowStart - 1) + itemAbove.rowSpan;
                    
                    // Only expand if the expansion would cover the current anchor row
                    // and the grid is empty there.
                    if (map.isEmpty(expansionRow, itemAbove.colStart - 1, itemAbove.colSpan, 1)) {
                        // Update Item
                        itemAbove.rowSpan += 1;
                        // Update Map
                        map.occupy(expansionRow, itemAbove.colStart - 1, itemAbove.colSpan, 1, itemAbove.id);
                        
                        // Update maxRow if expansion pushed it down
                        if (expansionRow + 1 > maxRowUsed) maxRowUsed = expansionRow + 1;
                        
                        expanded = true;
                    }
                }
            }
        }
        
        // Strategy B: Filler Injection (In-Loop)
        // If we couldn't expand (e.g. blockage, max height reached, or top row), insert a 1x1 Spacer to move forward
        if (!expanded) {
             const spacerId = `spacer-${anchor.r}-${anchor.c}`;
             map.occupy(anchor.r, anchor.c, 1, 1, spacerId);
             
             // Update maxRow
             if (anchor.r + 1 > maxRowUsed) maxRowUsed = anchor.r + 1;

             processedItems.push({
                 id: spacerId,
                 type: ContentType.SPACER,
                 weight: 1,
                 aspectRatio: AspectRatio.SQUARE,
                 colStart: anchor.c + 1,
                 rowStart: anchor.r + 1,
                 colSpan: 1,
                 rowSpan: 1
             });
        }
    }
  }

  // 5. Cleanup Pass (Post-Loop)
  // Fill any remaining holes in the grid structure up to maxRowUsed
  for (let r = 0; r < maxRowUsed; r++) {
      for (let c = 0; c < COLS; c++) {
          if (map.getItemId(r, c) === null) {
              // Found a hole
              // Determine width
              let w = 0;
              while (c + w < COLS && map.getItemId(r, c + w) === null) {
                  w++;
              }
              
              const spacerId = `filler-${r}-${c}`;
              map.occupy(r, c, w, 1, spacerId);
              processedItems.push({
                  id: spacerId,
                  type: ContentType.SPACER,
                  weight: 1,
                  aspectRatio: AspectRatio.SQUARE,
                  colStart: c + 1,
                  rowStart: r + 1,
                  colSpan: w,
                  rowSpan: 1 // Default to 1-row strips for texture
              });
              
              // Skip the columns we just filled
              c += w - 1;
          }
      }
  }

  return processedItems;
};
