import {
  GRID_SIZE_MM,
  BOARD_SIZES,
  GridDimensions,
  BoardLayout,
  BoardSize,
} from '../types/grid';

/**
 * Convert millimeters to grid units
 */
export function mmToGridUnits(mm: number): number {
  return mm / GRID_SIZE_MM;
}

/**
 * Convert grid units to millimeters
 */
export function gridUnitsToMm(units: number): number {
  return units * GRID_SIZE_MM;
}

/**
 * Convert inches to millimeters
 */
export function inchesToMm(inches: number): number {
  return inches * 25.4;
}

/**
 * Convert millimeters to inches
 */
export function mmToInches(mm: number): number {
  return mm / 25.4;
}

/**
 * Calculate grid dimensions from area measurements
 */
export function calculateGridDimensions(
  widthMm: number,
  heightMm: number
): GridDimensions {
  return {
    widthMm,
    heightMm,
    widthUnits: Math.floor(mmToGridUnits(widthMm)),
    heightUnits: Math.floor(mmToGridUnits(heightMm)),
  };
}

/**
 * Calculate how many boards of a given size fit in an area
 */
export function calculateBoardLayout(
  areaDimensions: GridDimensions,
  boardSize: BoardSize
): BoardLayout {
  const boardWidthMm = gridUnitsToMm(boardSize.width);
  const boardHeightMm = gridUnitsToMm(boardSize.height);

  const columns = Math.floor(areaDimensions.widthMm / boardWidthMm);
  const rows = Math.floor(areaDimensions.heightMm / boardHeightMm);

  const coverageWidth = columns * boardWidthMm;
  const coverageHeight = rows * boardHeightMm;

  const wasteWidth = areaDimensions.widthMm - coverageWidth;
  const wasteHeight = areaDimensions.heightMm - coverageHeight;

  const totalBoards = columns * rows;
  const efficiency =
    (coverageWidth * coverageHeight) /
    (areaDimensions.widthMm * areaDimensions.heightMm);

  return {
    boardSize,
    columns,
    rows,
    totalBoards,
    coverageWidth,
    coverageHeight,
    wasteWidth,
    wasteHeight,
    efficiency,
  };
}

/**
 * Calculate all possible board layouts for an area
 */
export function calculateAllBoardLayouts(
  areaDimensions: GridDimensions
): BoardLayout[] {
  return BOARD_SIZES.map((size) => calculateBoardLayout(areaDimensions, size))
    .filter((layout) => layout.totalBoards > 0)
    .sort((a, b) => b.efficiency - a.efficiency);
}

/**
 * Find the recommended board size for an area
 * Prefers 6x6 if it fits well, otherwise maximizes efficiency
 */
export function recommendBoardSize(
  areaDimensions: GridDimensions
): BoardLayout | null {
  const layouts = calculateAllBoardLayouts(areaDimensions);

  if (layouts.length === 0) {
    return null;
  }

  // Prefer 6x6 if it has good efficiency (>70%)
  const sixBySix = layouts.find(
    (l) => l.boardSize.width === 6 && l.boardSize.height === 6
  );
  if (sixBySix && sixBySix.efficiency >= 0.7) {
    return sixBySix;
  }

  // Otherwise return highest efficiency
  return layouts[0];
}

/**
 * Calculate grid coordinates from pixel position
 */
export function pixelToGrid(
  pixelX: number,
  pixelY: number,
  cellSizePx: number
): { x: number; y: number } {
  return {
    x: Math.floor(pixelX / cellSizePx),
    y: Math.floor(pixelY / cellSizePx),
  };
}

/**
 * Calculate pixel position from grid coordinates
 */
export function gridToPixel(
  gridX: number,
  gridY: number,
  cellSizePx: number
): { x: number; y: number } {
  return {
    x: gridX * cellSizePx,
    y: gridY * cellSizePx,
  };
}

/**
 * Snap a value to the nearest grid unit
 */
export function snapToGrid(value: number): number {
  return Math.round(value);
}

/**
 * Check if a position is within grid bounds
 */
export function isWithinBounds(
  x: number,
  y: number,
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number
): boolean {
  return x >= 0 && y >= 0 && x + width <= maxWidth && y + height <= maxHeight;
}

/**
 * Generate a unique ID for components
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
