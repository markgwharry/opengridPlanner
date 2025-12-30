import { ComponentType } from '../types';

interface ComponentPaletteProps {
  activeTool: ComponentType | 'select' | 'delete' | null;
  onSelectTool: (tool: ComponentType | 'select' | 'delete' | null) => void;
  onClear: () => void;
}

const TOOLS: {
  id: ComponentType | 'select' | 'delete';
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    id: 'select',
    label: 'Select',
    icon: '↖',
    description: 'Select and move components',
  },
  {
    id: 'channel',
    label: 'Channel',
    icon: '═',
    description: 'Cable routing channel',
  },
  {
    id: 'grip',
    label: 'Grip',
    icon: '⊓',
    description: 'Cable grip/clip',
  },
  {
    id: 'itemHolder',
    label: 'Holder',
    icon: '⊔',
    description: 'Device/item holder',
  },
  {
    id: 'verticalMount',
    label: 'V-Mount',
    icon: '⌐',
    description: 'Vertical mount/hook',
  },
  {
    id: 'cableRoute',
    label: 'Route',
    icon: '~',
    description: 'Plan cable path (visual only)',
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: '✕',
    description: 'Delete components',
  },
];

export function ComponentPalette({
  activeTool,
  onSelectTool,
  onClear,
}: ComponentPaletteProps) {
  return (
    <div className="component-palette">
      <h3>Components</h3>
      <p className="help-text">Select a tool and click on the grid to place</p>

      <div className="tool-grid">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            className={`tool-btn ${activeTool === tool.id ? 'active' : ''} ${tool.id === 'delete' ? 'delete' : ''}`}
            onClick={() => onSelectTool(tool.id)}
            title={tool.description}
          >
            <span className="tool-icon">{tool.icon}</span>
            <span className="tool-label">{tool.label}</span>
          </button>
        ))}
      </div>

      <button className="clear-btn" onClick={onClear}>
        Clear All Components
      </button>

      <div className="keyboard-hints">
        <h4>Keyboard Shortcuts</h4>
        <ul>
          <li>
            <kbd>R</kbd> Rotate selected
          </li>
          <li>
            <kbd>Del</kbd> Delete selected
          </li>
          <li>
            <kbd>Esc</kbd> Deselect
          </li>
        </ul>
      </div>
    </div>
  );
}
