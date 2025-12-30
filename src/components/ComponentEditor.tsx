import {
  PlannedComponent,
  ChannelComponent,
  GripComponent,
  ItemHolderComponent,
  VerticalMountComponent,
  CableRouteComponent,
} from '../types';

interface ComponentEditorProps {
  component: PlannedComponent | undefined;
  onUpdate: (id: string, updates: Partial<PlannedComponent>) => void;
  onRotate: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ComponentEditor({
  component,
  onUpdate,
  onRotate,
  onDelete,
}: ComponentEditorProps) {
  if (!component) {
    return (
      <div className="component-editor empty">
        <h3>Component Properties</h3>
        <p className="help-text">Select a component to edit its properties</p>
      </div>
    );
  }

  const updateParams = (paramUpdates: Record<string, unknown>) => {
    const currentParams = (component as unknown as { params: Record<string, unknown> }).params;
    onUpdate(component.id, {
      ...component,
      params: { ...currentParams, ...paramUpdates },
    } as unknown as Partial<PlannedComponent>);
  };

  return (
    <div className="component-editor">
      <h3>Component Properties</h3>

      <div className="component-type">
        <span className="label">Type:</span>
        <span className="value">{formatType(component.type)}</span>
      </div>

      <div className="position-info">
        <span className="label">Position:</span>
        <span className="value">
          ({component.position.x}, {component.position.y})
        </span>
        <span className="label">Rotation:</span>
        <span className="value">{component.rotation}°</span>
      </div>

      <div className="editor-actions">
        <button onClick={() => onRotate(component.id)}>Rotate 90°</button>
        <button className="delete" onClick={() => onDelete(component.id)}>
          Delete
        </button>
      </div>

      <div className="params-editor">
        {component.type === 'channel' && (
          <ChannelEditor
            channel={component as ChannelComponent}
            onUpdate={updateParams}
          />
        )}
        {component.type === 'grip' && (
          <GripEditor
            grip={component as GripComponent}
            onUpdate={updateParams}
          />
        )}
        {component.type === 'itemHolder' && (
          <ItemHolderEditor
            holder={component as ItemHolderComponent}
            onUpdate={updateParams}
          />
        )}
        {component.type === 'verticalMount' && (
          <VerticalMountEditor
            mount={component as VerticalMountComponent}
            onUpdate={updateParams}
          />
        )}
        {component.type === 'cableRoute' && (
          <CableRouteEditor
            route={component as CableRouteComponent}
            onUpdate={updateParams}
          />
        )}
      </div>
    </div>
  );
}

function formatType(type: string): string {
  const names: Record<string, string> = {
    channel: 'Cable Channel',
    grip: 'Cable Grip',
    itemHolder: 'Item Holder',
    verticalMount: 'Vertical Mount',
    cableRoute: 'Cable Route',
  };
  return names[type] || type;
}

function ChannelEditor({
  channel,
  onUpdate,
}: {
  channel: ChannelComponent;
  onUpdate: (updates: Record<string, unknown>) => void;
}) {
  return (
    <>
      <div className="field">
        <label>Length (grid units)</label>
        <input
          type="number"
          value={channel.params.lengthUnits}
          onChange={(e) =>
            onUpdate({ lengthUnits: parseInt(e.target.value) || 1 })
          }
          min="1"
          max="20"
        />
      </div>
      <div className="field">
        <label>Width</label>
        <select
          value={channel.params.width}
          onChange={(e) => onUpdate({ width: e.target.value })}
        >
          <option value="small">Small (15mm)</option>
          <option value="medium">Medium (25mm)</option>
          <option value="large">Large (40mm)</option>
          <option value="custom">Custom</option>
        </select>
      </div>
      {channel.params.width === 'custom' && (
        <div className="field">
          <label>Custom Width (mm)</label>
          <input
            type="number"
            value={channel.params.customWidthMm || 25}
            onChange={(e) =>
              onUpdate({ customWidthMm: parseFloat(e.target.value) || 25 })
            }
            min="5"
            max="100"
          />
        </div>
      )}
      <div className="field">
        <label>Depth</label>
        <select
          value={channel.params.depth}
          onChange={(e) => onUpdate({ depth: e.target.value })}
        >
          <option value="shallow">Shallow (10mm)</option>
          <option value="medium">Medium (15mm)</option>
          <option value="deep">Deep (25mm)</option>
          <option value="custom">Custom</option>
        </select>
      </div>
      {channel.params.depth === 'custom' && (
        <div className="field">
          <label>Custom Depth (mm)</label>
          <input
            type="number"
            value={channel.params.customDepthMm || 15}
            onChange={(e) =>
              onUpdate({ customDepthMm: parseFloat(e.target.value) || 15 })
            }
            min="5"
            max="50"
          />
        </div>
      )}
      <div className="field checkbox">
        <label>
          <input
            type="checkbox"
            checked={channel.params.lidded}
            onChange={(e) => onUpdate({ lidded: e.target.checked })}
          />
          Include Lid
        </label>
      </div>
    </>
  );
}

function GripEditor({
  grip,
  onUpdate,
}: {
  grip: GripComponent;
  onUpdate: (updates: Record<string, unknown>) => void;
}) {
  return (
    <>
      <div className="field">
        <label>Style</label>
        <select
          value={grip.params.style}
          onChange={(e) => onUpdate({ style: e.target.value })}
        >
          <option value="standard">Standard</option>
          <option value="flared">Flared</option>
          <option value="locking">Locking</option>
        </select>
      </div>
      <div className="field">
        <label>Cable Size</label>
        <select
          value={grip.params.cableSize}
          onChange={(e) => onUpdate({ cableSize: e.target.value })}
        >
          <option value="small">Small (6mm)</option>
          <option value="medium">Medium (10mm)</option>
          <option value="large">Large (16mm)</option>
          <option value="custom">Custom</option>
        </select>
      </div>
      {grip.params.cableSize === 'custom' && (
        <div className="field">
          <label>Custom Size (mm)</label>
          <input
            type="number"
            value={grip.params.customSizeMm || 10}
            onChange={(e) =>
              onUpdate({ customSizeMm: parseFloat(e.target.value) || 10 })
            }
            min="2"
            max="30"
          />
        </div>
      )}
      <div className="field">
        <label>Finger Count</label>
        <input
          type="number"
          value={grip.params.count}
          onChange={(e) => onUpdate({ count: parseInt(e.target.value) || 2 })}
          min="1"
          max="6"
        />
      </div>
      {grip.params.style === 'flared' && (
        <div className="field">
          <label>Flare Angle (°)</label>
          <input
            type="number"
            value={grip.params.flareAngle || 15}
            onChange={(e) =>
              onUpdate({ flareAngle: parseFloat(e.target.value) || 15 })
            }
            min="0"
            max="45"
          />
        </div>
      )}
    </>
  );
}

function ItemHolderEditor({
  holder,
  onUpdate,
}: {
  holder: ItemHolderComponent;
  onUpdate: (updates: Record<string, unknown>) => void;
}) {
  return (
    <>
      <div className="field">
        <label>Item Width (mm)</label>
        <input
          type="number"
          value={holder.params.widthMm}
          onChange={(e) =>
            onUpdate({ widthMm: parseFloat(e.target.value) || 100 })
          }
          min="20"
          max="500"
        />
      </div>
      <div className="field">
        <label>Item Height (mm)</label>
        <input
          type="number"
          value={holder.params.heightMm}
          onChange={(e) =>
            onUpdate({ heightMm: parseFloat(e.target.value) || 30 })
          }
          min="5"
          max="200"
        />
      </div>
      <div className="field">
        <label>Item Depth (mm)</label>
        <input
          type="number"
          value={holder.params.depthMm}
          onChange={(e) =>
            onUpdate({ depthMm: parseFloat(e.target.value) || 80 })
          }
          min="10"
          max="300"
        />
      </div>
      <div className="field">
        <label>Style</label>
        <select
          value={holder.params.style}
          onChange={(e) => onUpdate({ style: e.target.value })}
        >
          <option value="clamshell">Clamshell</option>
          <option value="bracket">Bracket</option>
          <option value="cradle">Cradle</option>
        </select>
      </div>
      <div className="field">
        <label>Grip Strength</label>
        <select
          value={holder.params.gripStrength}
          onChange={(e) => onUpdate({ gripStrength: e.target.value })}
        >
          <option value="light">Light</option>
          <option value="medium">Medium</option>
          <option value="firm">Firm</option>
        </select>
      </div>
      <div className="field checkbox">
        <label>
          <input
            type="checkbox"
            checked={holder.params.ventilation}
            onChange={(e) => onUpdate({ ventilation: e.target.checked })}
          />
          Add Ventilation
        </label>
      </div>
    </>
  );
}

function VerticalMountEditor({
  mount,
  onUpdate,
}: {
  mount: VerticalMountComponent;
  onUpdate: (updates: Record<string, unknown>) => void;
}) {
  return (
    <>
      <div className="field">
        <label>Style</label>
        <select
          value={mount.params.style}
          onChange={(e) => onUpdate({ style: e.target.value })}
        >
          <option value="hook">Hook</option>
          <option value="peg">Peg</option>
          <option value="shelf">Shelf</option>
          <option value="bracket">Bracket</option>
        </select>
      </div>
      <div className="field">
        <label>Load Capacity</label>
        <select
          value={mount.params.loadCapacity}
          onChange={(e) => onUpdate({ loadCapacity: e.target.value })}
        >
          <option value="light">Light</option>
          <option value="medium">Medium</option>
          <option value="heavy">Heavy</option>
        </select>
      </div>
      <div className="field">
        <label>Length (mm)</label>
        <input
          type="number"
          value={mount.params.lengthMm}
          onChange={(e) =>
            onUpdate({ lengthMm: parseFloat(e.target.value) || 50 })
          }
          min="10"
          max="200"
        />
      </div>
      <div className="field">
        <label>Width (grid units)</label>
        <input
          type="number"
          value={mount.params.widthUnits}
          onChange={(e) =>
            onUpdate({ widthUnits: parseInt(e.target.value) || 1 })
          }
          min="1"
          max="4"
        />
      </div>
    </>
  );
}

function CableRouteEditor({
  route,
  onUpdate,
}: {
  route: CableRouteComponent;
  onUpdate: (updates: Record<string, unknown>) => void;
}) {
  return (
    <>
      <div className="field">
        <label>Cable Type</label>
        <input
          type="text"
          value={route.params.cableType}
          onChange={(e) => onUpdate({ cableType: e.target.value })}
          placeholder="e.g., power, ethernet, HDMI"
        />
      </div>
      <div className="field">
        <label>Cable Diameter (mm)</label>
        <input
          type="number"
          value={route.params.cableDiameterMm}
          onChange={(e) =>
            onUpdate({ cableDiameterMm: parseFloat(e.target.value) || 8 })
          }
          min="1"
          max="50"
        />
      </div>
      <div className="field">
        <label>Route Color</label>
        <input
          type="color"
          value={route.params.color}
          onChange={(e) => onUpdate({ color: e.target.value })}
        />
      </div>
      <div className="route-info">
        <p>Waypoints: {route.params.waypoints.length}</p>
        <p className="help-text">
          Cable routes are for planning only and don't generate printable parts.
        </p>
      </div>
    </>
  );
}
