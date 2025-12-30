import { BoardLayout, GRID_SIZE_MM } from '../types';

interface BoardRecommendationProps {
  layouts: BoardLayout[];
  selectedLayout: BoardLayout | null;
  onSelectLayout: (layout: BoardLayout) => void;
}

export function BoardRecommendation({
  layouts,
  selectedLayout,
  onSelectLayout,
}: BoardRecommendationProps) {
  if (layouts.length === 0) {
    return (
      <div className="board-recommendation">
        <h3>Board Recommendations</h3>
        <p className="no-layouts">
          Area too small for any standard board size. Minimum area is 112×112mm
          (4×4 grid).
        </p>
      </div>
    );
  }

  return (
    <div className="board-recommendation">
      <h3>Board Recommendations</h3>
      <p className="help-text">
        Select a board size. Larger boards mean fewer seams but require bigger
        print beds.
      </p>

      <div className="layout-list">
        {layouts.map((layout, i) => {
          const isSelected =
            selectedLayout?.boardSize.width === layout.boardSize.width &&
            selectedLayout?.boardSize.height === layout.boardSize.height;
          const isRecommended = i === 0;

          return (
            <div
              key={`${layout.boardSize.width}x${layout.boardSize.height}`}
              className={`layout-card ${isSelected ? 'selected' : ''} ${isRecommended ? 'recommended' : ''}`}
              onClick={() => onSelectLayout(layout)}
            >
              <div className="layout-header">
                <span className="board-size">{layout.boardSize.label}</span>
                {isRecommended && (
                  <span className="badge recommended">Best Fit</span>
                )}
                {layout.boardSize.width === 6 &&
                  layout.boardSize.height === 6 && (
                    <span className="badge standard">Standard</span>
                  )}
              </div>

              <div className="layout-details">
                <div className="detail">
                  <span className="label">Layout:</span>
                  <span className="value">
                    {layout.columns} × {layout.rows} boards
                  </span>
                </div>
                <div className="detail">
                  <span className="label">Total:</span>
                  <span className="value">{layout.totalBoards} boards</span>
                </div>
                <div className="detail">
                  <span className="label">Coverage:</span>
                  <span className="value">
                    {layout.coverageWidth}×{layout.coverageHeight}mm
                  </span>
                </div>
                <div className="detail">
                  <span className="label">Efficiency:</span>
                  <span
                    className={`value ${layout.efficiency >= 0.8 ? 'good' : layout.efficiency >= 0.6 ? 'ok' : 'poor'}`}
                  >
                    {(layout.efficiency * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              {(layout.wasteWidth > 0 || layout.wasteHeight > 0) && (
                <div className="waste-info">
                  Unused space: {layout.wasteWidth.toFixed(0)}mm ×{' '}
                  {layout.wasteHeight.toFixed(0)}mm
                </div>
              )}

              <div className="grid-info">
                {layout.columns * layout.boardSize.width} ×{' '}
                {layout.rows * layout.boardSize.height} grid units ({GRID_SIZE_MM}
                mm each)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
