import { useRef, useEffect, useCallback } from 'react';
import {
  BoardLayout,
  PlannedComponent,
  ComponentType,
  Position,
  ChannelComponent,
  GripComponent,
  ItemHolderComponent,
  VerticalMountComponent,
  CableRouteComponent,
} from '../types';
import { pixelToGrid } from '../utils/gridMath';

interface GridVisualizerProps {
  layout: BoardLayout | null;
  components: PlannedComponent[];
  selectedComponentId: string | null;
  activeTool: ComponentType | 'select' | 'delete' | null;
  onCellClick: (position: Position) => void;
  onComponentSelect: (id: string | null) => void;
  onComponentMove: (id: string, position: Position) => void;
  onComponentDelete: (id: string) => void;
}

const CELL_SIZE = 20; // Pixels per grid unit
const BOARD_COLORS = [
  '#e8f4f8',
  '#f0e8f4',
  '#f4f0e8',
  '#e8f4e8',
];

export function GridVisualizer({
  layout,
  components,
  selectedComponentId,
  activeTool,
  onCellClick,
  onComponentSelect,
  onComponentMove,
  onComponentDelete,
}: GridVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    componentId: string;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const totalWidth = layout
    ? layout.columns * layout.boardSize.width * CELL_SIZE
    : 0;
  const totalHeight = layout
    ? layout.rows * layout.boardSize.height * CELL_SIZE
    : 0;

  // Draw the grid
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw boards
    for (let row = 0; row < layout.rows; row++) {
      for (let col = 0; col < layout.columns; col++) {
        const x = col * layout.boardSize.width * CELL_SIZE;
        const y = row * layout.boardSize.height * CELL_SIZE;
        const w = layout.boardSize.width * CELL_SIZE;
        const h = layout.boardSize.height * CELL_SIZE;

        // Board background (alternating colors)
        ctx.fillStyle = BOARD_COLORS[(row + col) % BOARD_COLORS.length];
        ctx.fillRect(x, y, w, h);

        // Board border
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
      }
    }

    // Draw grid lines
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 0.5;

    const gridWidth = layout.columns * layout.boardSize.width;
    const gridHeight = layout.rows * layout.boardSize.height;

    for (let x = 0; x <= gridWidth; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, gridHeight * CELL_SIZE);
      ctx.stroke();
    }

    for (let y = 0; y <= gridHeight; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(gridWidth * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }

    // Draw components
    for (const component of components) {
      drawComponent(ctx, component, component.id === selectedComponentId);
    }
  }, [layout, components, selectedComponentId]);

  // Draw a single component
  const drawComponent = (
    ctx: CanvasRenderingContext2D,
    component: PlannedComponent,
    isSelected: boolean
  ) => {
    const x = component.position.x * CELL_SIZE;
    const y = component.position.y * CELL_SIZE;

    ctx.save();

    // Apply rotation
    if (component.rotation) {
      ctx.translate(x + CELL_SIZE / 2, y + CELL_SIZE / 2);
      ctx.rotate((component.rotation * Math.PI) / 180);
      ctx.translate(-x - CELL_SIZE / 2, -y - CELL_SIZE / 2);
    }

    switch (component.type) {
      case 'channel':
        drawChannel(ctx, x, y, component as ChannelComponent, isSelected);
        break;
      case 'grip':
        drawGrip(ctx, x, y, component as GripComponent, isSelected);
        break;
      case 'itemHolder':
        drawItemHolder(ctx, x, y, component as ItemHolderComponent, isSelected);
        break;
      case 'verticalMount':
        drawVerticalMount(
          ctx,
          x,
          y,
          component as VerticalMountComponent,
          isSelected
        );
        break;
      case 'cableRoute':
        drawCableRoute(ctx, component as CableRouteComponent, isSelected);
        break;
    }

    ctx.restore();
  };

  const drawChannel = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    channel: ChannelComponent,
    isSelected: boolean
  ) => {
    const length = channel.params.lengthUnits * CELL_SIZE;
    const width = CELL_SIZE * 0.6;
    const offsetY = (CELL_SIZE - width) / 2;

    ctx.fillStyle = isSelected ? '#3b82f6' : '#64748b';
    ctx.fillRect(x, y + offsetY, length, width);

    ctx.strokeStyle = isSelected ? '#1d4ed8' : '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + offsetY, length, width);

    // Draw separators
    if (channel.params.separators.length > 0) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      for (const sep of channel.params.separators) {
        const sepX = x + sep * length;
        ctx.beginPath();
        ctx.moveTo(sepX, y + offsetY);
        ctx.lineTo(sepX, y + offsetY + width);
        ctx.stroke();
      }
    }
  };

  const drawGrip = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    grip: GripComponent,
    isSelected: boolean
  ) => {
    ctx.fillStyle = isSelected ? '#10b981' : '#22c55e';
    ctx.strokeStyle = isSelected ? '#059669' : '#16a34a';
    ctx.lineWidth = 2;

    // Draw grip as a semi-circle with fingers
    ctx.beginPath();
    ctx.arc(
      x + CELL_SIZE / 2,
      y + CELL_SIZE / 2,
      CELL_SIZE * 0.35,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();

    // Draw finger count indicator
    ctx.fillStyle = '#fff';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      grip.params.count.toString(),
      x + CELL_SIZE / 2,
      y + CELL_SIZE / 2
    );
  };

  const drawItemHolder = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    holder: ItemHolderComponent,
    isSelected: boolean
  ) => {
    // Calculate size based on dimensions (approximate grid units)
    const widthUnits = Math.max(2, Math.ceil(holder.params.widthMm / 28));
    const heightUnits = Math.max(1, Math.ceil(holder.params.depthMm / 28));

    const w = widthUnits * CELL_SIZE;
    const h = heightUnits * CELL_SIZE;

    ctx.fillStyle = isSelected ? '#f59e0b' : '#fbbf24';
    ctx.strokeStyle = isSelected ? '#d97706' : '#f59e0b';
    ctx.lineWidth = 2;

    // Draw as rounded rectangle
    const radius = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.stroke();

    // Draw ventilation holes if enabled
    if (holder.params.ventilation) {
      ctx.fillStyle = isSelected ? '#fcd34d' : '#fef3c7';
      const holeSize = 3;
      const spacing = 8;
      for (let hx = x + spacing; hx < x + w - spacing; hx += spacing) {
        for (let hy = y + spacing; hy < y + h - spacing; hy += spacing) {
          ctx.beginPath();
          ctx.arc(hx, hy, holeSize / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  };

  const drawVerticalMount = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    mount: VerticalMountComponent,
    isSelected: boolean
  ) => {
    const w = mount.params.widthUnits * CELL_SIZE;

    ctx.fillStyle = isSelected ? '#8b5cf6' : '#a78bfa';
    ctx.strokeStyle = isSelected ? '#7c3aed' : '#8b5cf6';
    ctx.lineWidth = 2;

    // Draw as L-shape for hook, or rectangle for others
    if (mount.params.style === 'hook') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + CELL_SIZE * 0.3);
      ctx.lineTo(x + w * 0.3, y + CELL_SIZE * 0.3);
      ctx.lineTo(x + w * 0.3, y + CELL_SIZE);
      ctx.lineTo(x, y + CELL_SIZE);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(x, y, w, CELL_SIZE);
      ctx.strokeRect(x, y, w, CELL_SIZE);
    }
  };

  const drawCableRoute = (
    ctx: CanvasRenderingContext2D,
    route: CableRouteComponent,
    isSelected: boolean
  ) => {
    if (route.params.waypoints.length < 2) return;

    ctx.strokeStyle = route.params.color;
    ctx.lineWidth = isSelected ? 4 : 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    const first = route.params.waypoints[0];
    ctx.moveTo(
      first.x * CELL_SIZE + CELL_SIZE / 2,
      first.y * CELL_SIZE + CELL_SIZE / 2
    );

    for (let i = 1; i < route.params.waypoints.length; i++) {
      const point = route.params.waypoints[i];
      ctx.lineTo(
        point.x * CELL_SIZE + CELL_SIZE / 2,
        point.y * CELL_SIZE + CELL_SIZE / 2
      );
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };

  // Handle canvas click
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!layout) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const gridPos = pixelToGrid(x, y, CELL_SIZE);

    // Check if clicking on a component
    const clickedComponent = findComponentAt(gridPos.x, gridPos.y);

    if (activeTool === 'select') {
      onComponentSelect(clickedComponent?.id || null);
    } else if (activeTool === 'delete') {
      if (clickedComponent) {
        onComponentDelete(clickedComponent.id);
      }
    } else if (activeTool) {
      // Place new component
      onCellClick(gridPos);
    }
  };

  // Find component at grid position
  const findComponentAt = (gridX: number, gridY: number): PlannedComponent | null => {
    // Search in reverse order (top components first)
    for (let i = components.length - 1; i >= 0; i--) {
      const comp = components[i];
      const pos = comp.position;

      // Simple hit test (can be improved for different component sizes)
      let width = 1;
      let height = 1;

      if (comp.type === 'channel') {
        width = (comp as ChannelComponent).params.lengthUnits;
      } else if (comp.type === 'itemHolder') {
        const holder = comp as ItemHolderComponent;
        width = Math.max(2, Math.ceil(holder.params.widthMm / 28));
        height = Math.max(1, Math.ceil(holder.params.depthMm / 28));
      } else if (comp.type === 'verticalMount') {
        width = (comp as VerticalMountComponent).params.widthUnits;
      }

      if (
        gridX >= pos.x &&
        gridX < pos.x + width &&
        gridY >= pos.y &&
        gridY < pos.y + height
      ) {
        return comp;
      }
    }
    return null;
  };

  // Handle mouse down for dragging
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool !== 'select' || !selectedComponentId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const gridPos = pixelToGrid(x, y, CELL_SIZE);

    const comp = findComponentAt(gridPos.x, gridPos.y);
    if (comp && comp.id === selectedComponentId) {
      dragRef.current = {
        componentId: comp.id,
        startX: x,
        startY: y,
        offsetX: gridPos.x - comp.position.x,
        offsetY: gridPos.y - comp.position.y,
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !layout) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const gridPos = pixelToGrid(x, y, CELL_SIZE);

    const newX = Math.max(
      0,
      Math.min(
        gridPos.x - dragRef.current.offsetX,
        layout.columns * layout.boardSize.width - 1
      )
    );
    const newY = Math.max(
      0,
      Math.min(
        gridPos.y - dragRef.current.offsetY,
        layout.rows * layout.boardSize.height - 1
      )
    );

    onComponentMove(dragRef.current.componentId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  // Redraw when dependencies change
  useEffect(() => {
    draw();
  }, [draw]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComponentSelect(null);
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedComponentId) {
          onComponentDelete(selectedComponentId);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedComponentId, onComponentSelect, onComponentDelete]);

  if (!layout) {
    return (
      <div className="grid-visualizer empty">
        <p>Enter area dimensions and calculate to see the grid</p>
      </div>
    );
  }

  return (
    <div className="grid-visualizer" ref={containerRef}>
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          width={totalWidth}
          height={totalHeight}
          onClick={handleClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ cursor: activeTool === 'select' ? 'default' : 'crosshair' }}
        />
      </div>
      <div className="grid-info">
        {layout.columns * layout.boardSize.width} ×{' '}
        {layout.rows * layout.boardSize.height} grid units | {components.length}{' '}
        components placed
      </div>
    </div>
  );
}
