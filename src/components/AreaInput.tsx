import { useState, useEffect } from 'react';
import { inchesToMm, mmToInches } from '../utils/gridMath';

interface AreaInputProps {
  widthMm: number;
  heightMm: number;
  useInches: boolean;
  onDimensionsChange: (width: number, height: number) => void;
  onToggleUnits: () => void;
}

export function AreaInput({
  widthMm,
  heightMm,
  useInches,
  onDimensionsChange,
  onToggleUnits,
}: AreaInputProps) {
  const [width, setWidth] = useState(
    useInches ? mmToInches(widthMm).toFixed(2) : widthMm.toString()
  );
  const [height, setHeight] = useState(
    useInches ? mmToInches(heightMm).toFixed(2) : heightMm.toString()
  );

  useEffect(() => {
    if (useInches) {
      setWidth(mmToInches(widthMm).toFixed(2));
      setHeight(mmToInches(heightMm).toFixed(2));
    } else {
      setWidth(widthMm.toString());
      setHeight(heightMm.toString());
    }
  }, [useInches, widthMm, heightMm]);

  const handleApply = () => {
    const w = parseFloat(width);
    const h = parseFloat(height);
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return;

    const widthMm = useInches ? inchesToMm(w) : w;
    const heightMm = useInches ? inchesToMm(h) : h;
    onDimensionsChange(widthMm, heightMm);
  };

  const unit = useInches ? 'in' : 'mm';

  return (
    <div className="area-input">
      <h3>Mounting Area</h3>
      <p className="help-text">
        Enter the dimensions of your mounting surface
      </p>

      <div className="input-row">
        <div className="input-group">
          <label htmlFor="width">Width ({unit})</label>
          <input
            id="width"
            type="number"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            onBlur={handleApply}
            min="0"
            step={useInches ? '0.5' : '10'}
          />
        </div>

        <span className="separator">×</span>

        <div className="input-group">
          <label htmlFor="height">Height ({unit})</label>
          <input
            id="height"
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            onBlur={handleApply}
            min="0"
            step={useInches ? '0.5' : '10'}
          />
        </div>
      </div>

      <div className="unit-toggle">
        <button
          className={`unit-btn ${!useInches ? 'active' : ''}`}
          onClick={() => useInches && onToggleUnits()}
        >
          Millimeters
        </button>
        <button
          className={`unit-btn ${useInches ? 'active' : ''}`}
          onClick={() => !useInches && onToggleUnits()}
        >
          Inches
        </button>
      </div>

      <button className="apply-btn" onClick={handleApply}>
        Calculate Grid
      </button>
    </div>
  );
}
