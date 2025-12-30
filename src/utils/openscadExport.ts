import {
  PlannedComponent,
  ChannelComponent,
  GripComponent,
  ItemHolderComponent,
  VerticalMountComponent,
  CHANNEL_WIDTH_MM,
  CHANNEL_DEPTH_MM,
  GRIP_SIZE_MM,
} from '../types/components';
import { GRID_SIZE_MM, BoardLayout } from '../types/grid';
import { gridUnitsToMm } from './gridMath';

export interface OpenSCADParams {
  [key: string]: string | number | boolean;
}

export interface PrintItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  openscadFile: string;
  params: OpenSCADParams;
  makerWorldUrl?: string;
  notes?: string;
}

export interface PrintList {
  boards: PrintItem[];
  components: PrintItem[];
  totalPrintTime?: string;
  summary: string;
}

/**
 * Generate OpenSCAD parameters for a channel
 */
export function channelToOpenSCAD(channel: ChannelComponent): OpenSCADParams {
  const lengthMm = gridUnitsToMm(channel.params.lengthUnits);
  const widthMm =
    channel.params.width === 'custom'
      ? channel.params.customWidthMm || 25
      : CHANNEL_WIDTH_MM[channel.params.width];
  const depthMm =
    channel.params.depth === 'custom'
      ? channel.params.customDepthMm || 15
      : CHANNEL_DEPTH_MM[channel.params.depth];

  return {
    // Underware-compatible parameters
    Grid_Size: GRID_SIZE_MM,
    Channel_Length: lengthMm,
    Channel_Width: widthMm,
    Channel_Depth: depthMm,
    Add_Lid: channel.params.lidded,
    Separator_Positions: channel.params.separators.join(',') || 'none',
    Mounting_Style: 'openGrid',
    Rotation: channel.rotation,
  };
}

/**
 * Generate OpenSCAD parameters for a grip
 */
export function gripToOpenSCAD(grip: GripComponent): OpenSCADParams {
  const sizeMm =
    grip.params.cableSize === 'custom'
      ? grip.params.customSizeMm || 10
      : GRIP_SIZE_MM[grip.params.cableSize];

  return {
    Grid_Size: GRID_SIZE_MM,
    Grip_Style: grip.params.style,
    Cable_Diameter: sizeMm,
    Finger_Count: grip.params.count,
    Flare_Angle: grip.params.flareAngle || 0,
    Mounting_Style: 'openGrid',
  };
}

/**
 * Generate OpenSCAD parameters for an item holder
 */
export function itemHolderToOpenSCAD(
  holder: ItemHolderComponent
): OpenSCADParams {
  return {
    Grid_Size: GRID_SIZE_MM,
    Item_Width: holder.params.widthMm,
    Item_Height: holder.params.heightMm,
    Item_Depth: holder.params.depthMm,
    Holder_Style: holder.params.style,
    Grip_Strength: holder.params.gripStrength,
    Add_Ventilation: holder.params.ventilation,
    Mounting_Style: 'openGrid',
  };
}

/**
 * Generate OpenSCAD parameters for a vertical mount
 */
export function verticalMountToOpenSCAD(
  mount: VerticalMountComponent
): OpenSCADParams {
  return {
    Grid_Size: GRID_SIZE_MM,
    Mount_Style: mount.params.style,
    Load_Capacity: mount.params.loadCapacity,
    Mount_Length: mount.params.lengthMm,
    Width_Units: mount.params.widthUnits,
    Mounting_Style: 'openGrid',
  };
}

/**
 * Generate OpenSCAD parameters for a board
 */
export function boardToOpenSCAD(layout: BoardLayout): OpenSCADParams {
  return {
    Grid_Size: GRID_SIZE_MM,
    Board_Width_Units: layout.boardSize.width,
    Board_Height_Units: layout.boardSize.height,
    Board_Style: 'full', // or 'lite'
    Screw_Hole_Style: 'countersunk',
  };
}

/**
 * Get the appropriate OpenSCAD file for a component
 */
export function getOpenSCADFile(component: PlannedComponent): string {
  switch (component.type) {
    case 'channel':
      return 'Underware/channel.scad';
    case 'grip':
      return 'Underware/grip.scad';
    case 'itemHolder':
      return 'Underware/itemHolder.scad';
    case 'verticalMount':
      return 'VerticalMountingSeries/mount.scad';
    case 'cableRoute':
      return ''; // Not a printable component
    default:
      return '';
  }
}

/**
 * Get MakerWorld customizer URL for a component type
 */
export function getMakerWorldUrl(type: string): string | undefined {
  const urls: Record<string, string> = {
    channel:
      'https://makerworld.com/en/models/1329404-underware-for-opengrid-customizer-beta',
    grip: 'https://makerworld.com/en/models/783010-underware-2-0-infinite-cable-management',
    itemHolder:
      'https://makerworld.com/en/models/783010-underware-2-0-infinite-cable-management',
    board: 'https://makerworld.com/en/models/1304337-opengrid-tile-generator',
  };
  return urls[type];
}

/**
 * Generate a print list from planned components
 */
export function generatePrintList(
  components: PlannedComponent[],
  boardLayout: BoardLayout | null
): PrintList {
  const items: PrintItem[] = [];

  // Group similar components
  const grouped = groupComponents(components);

  for (const [key, group] of Object.entries(grouped)) {
    const component = group[0];
    let params: OpenSCADParams;
    let name: string;
    let description: string;

    switch (component.type) {
      case 'channel':
        params = channelToOpenSCAD(component as ChannelComponent);
        name = `Channel ${(component as ChannelComponent).params.lengthUnits}u`;
        description = `${(component as ChannelComponent).params.width} width, ${(component as ChannelComponent).params.depth} depth`;
        break;
      case 'grip':
        params = gripToOpenSCAD(component as GripComponent);
        name = `Grip ${(component as GripComponent).params.style}`;
        description = `${(component as GripComponent).params.cableSize} size, ${(component as GripComponent).params.count} fingers`;
        break;
      case 'itemHolder':
        params = itemHolderToOpenSCAD(component as ItemHolderComponent);
        name = 'Item Holder';
        description = `${(component as ItemHolderComponent).params.widthMm}×${(component as ItemHolderComponent).params.heightMm}mm`;
        break;
      case 'verticalMount':
        params = verticalMountToOpenSCAD(component as VerticalMountComponent);
        name = `Vertical Mount ${(component as VerticalMountComponent).params.style}`;
        description = `${(component as VerticalMountComponent).params.lengthMm}mm`;
        break;
      default:
        continue;
    }

    items.push({
      id: key,
      name,
      description,
      quantity: group.length,
      openscadFile: getOpenSCADFile(component),
      params,
      makerWorldUrl: getMakerWorldUrl(component.type),
    });
  }

  // Add boards
  const boards: PrintItem[] = [];
  if (boardLayout && boardLayout.totalBoards > 0) {
    boards.push({
      id: 'board',
      name: `openGrid Board ${boardLayout.boardSize.label}`,
      description: `${boardLayout.columns}×${boardLayout.rows} layout`,
      quantity: boardLayout.totalBoards,
      openscadFile: 'openGrid/board.scad',
      params: boardToOpenSCAD(boardLayout),
      makerWorldUrl: getMakerWorldUrl('board'),
    });
  }

  const componentCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const summary = `${boards.length > 0 ? boardLayout!.totalBoards + ' boards, ' : ''}${componentCount} components`;

  return {
    boards,
    components: items,
    summary,
  };
}

/**
 * Group components by their params for quantity counting
 */
function groupComponents(
  components: PlannedComponent[]
): Record<string, PlannedComponent[]> {
  const groups: Record<string, PlannedComponent[]> = {};

  for (const component of components) {
    // Skip cable routes as they're not printable
    if (component.type === 'cableRoute') continue;

    const key = `${component.type}-${JSON.stringify(
      (component as unknown as { params: unknown }).params
    )}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(component);
  }

  return groups;
}

/**
 * Format OpenSCAD parameters as a string for copying
 */
export function formatParamsForOpenSCAD(params: OpenSCADParams): string {
  return Object.entries(params)
    .map(([key, value]) => {
      if (typeof value === 'string') {
        return `${key} = "${value}";`;
      } else if (typeof value === 'boolean') {
        return `${key} = ${value ? 'true' : 'false'};`;
      } else {
        return `${key} = ${value};`;
      }
    })
    .join('\n');
}

/**
 * Export the print list as JSON
 */
export function exportPrintListAsJSON(printList: PrintList): string {
  return JSON.stringify(printList, null, 2);
}

/**
 * Export the print list as a simple text format
 */
export function exportPrintListAsText(printList: PrintList): string {
  let text = '=== openGrid Print List ===\n\n';

  if (printList.boards.length > 0) {
    text += '--- Boards ---\n';
    for (const board of printList.boards) {
      text += `• ${board.quantity}× ${board.name}\n`;
      text += `  ${board.description}\n`;
      if (board.makerWorldUrl) {
        text += `  Customizer: ${board.makerWorldUrl}\n`;
      }
      text += '\n';
    }
  }

  if (printList.components.length > 0) {
    text += '--- Components ---\n';
    for (const component of printList.components) {
      text += `• ${component.quantity}× ${component.name}\n`;
      text += `  ${component.description}\n`;
      if (component.makerWorldUrl) {
        text += `  Customizer: ${component.makerWorldUrl}\n`;
      }
      text += '\n  OpenSCAD Parameters:\n';
      text += formatParamsForOpenSCAD(component.params)
        .split('\n')
        .map((line) => `    ${line}`)
        .join('\n');
      text += '\n\n';
    }
  }

  text += `\nSummary: ${printList.summary}\n`;

  return text;
}
