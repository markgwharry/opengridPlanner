// openGrid uses a 28mm grid standard
export const GRID_SIZE_MM = 28;

// Common board sizes (in grid units)
export const BOARD_SIZES = [
  { width: 4, height: 4, label: '4×4 (112mm)' },
  { width: 5, height: 5, label: '5×5 (140mm)' },
  { width: 6, height: 6, label: '6×6 (168mm) - Recommended' },
  { width: 7, height: 7, label: '7×7 (196mm)' },
  { width: 8, height: 8, label: '8×8 (224mm)' },
  { width: 10, height: 10, label: '10×10 (280mm)' },
] as const;

export type BoardSize = typeof BOARD_SIZES[number];

export interface GridDimensions {
  widthMm: number;
  heightMm: number;
  widthUnits: number;
  heightUnits: number;
}

export interface BoardLayout {
  boardSize: BoardSize;
  columns: number;
  rows: number;
  totalBoards: number;
  coverageWidth: number;
  coverageHeight: number;
  wasteWidth: number;
  wasteHeight: number;
  efficiency: number;
}

export interface Position {
  x: number; // Grid unit
  y: number; // Grid unit
}

export interface GridCell {
  x: number;
  y: number;
  occupied: boolean;
  componentId?: string;
}
