import { Position } from './grid';

// Base component interface
export interface BaseComponent {
  id: string;
  type: ComponentType;
  position: Position;
  rotation: 0 | 90 | 180 | 270;
  label?: string;
}

export type ComponentType =
  | 'channel'
  | 'grip'
  | 'itemHolder'
  | 'verticalMount'
  | 'cableRoute';

// Channel - for running cables along
export interface ChannelComponent extends BaseComponent {
  type: 'channel';
  params: ChannelParams;
}

export interface ChannelParams {
  lengthUnits: number; // Length in grid units
  width: 'small' | 'medium' | 'large' | 'custom';
  customWidthMm?: number;
  depth: 'shallow' | 'medium' | 'deep' | 'custom';
  customDepthMm?: number;
  lidded: boolean;
  separators: number[]; // Positions of internal separators (0-1 relative)
}

// Grip - for securing cables at a point
export interface GripComponent extends BaseComponent {
  type: 'grip';
  params: GripParams;
}

export interface GripParams {
  style: 'standard' | 'flared' | 'locking';
  cableSize: 'small' | 'medium' | 'large' | 'custom';
  customSizeMm?: number;
  flareAngle?: number; // For flared style
  count: number; // Number of grip fingers
}

// Item Holder - for devices, power strips, etc.
export interface ItemHolderComponent extends BaseComponent {
  type: 'itemHolder';
  params: ItemHolderParams;
}

export interface ItemHolderParams {
  widthMm: number;
  heightMm: number;
  depthMm: number;
  style: 'clamshell' | 'bracket' | 'cradle';
  gripStrength: 'light' | 'medium' | 'firm';
  ventilation: boolean;
}

// Vertical Mount - for things that hang down
export interface VerticalMountComponent extends BaseComponent {
  type: 'verticalMount';
  params: VerticalMountParams;
}

export interface VerticalMountParams {
  style: 'hook' | 'peg' | 'shelf' | 'bracket';
  loadCapacity: 'light' | 'medium' | 'heavy';
  lengthMm: number;
  widthUnits: number;
}

// Cable Route - visual planning aid
export interface CableRouteComponent extends BaseComponent {
  type: 'cableRoute';
  params: CableRouteParams;
}

export interface CableRouteParams {
  waypoints: Position[];
  cableType: string;
  cableDiameterMm: number;
  color: string;
}

export type PlannedComponent =
  | ChannelComponent
  | GripComponent
  | ItemHolderComponent
  | VerticalMountComponent
  | CableRouteComponent;

// Default parameters for quick creation
export const DEFAULT_CHANNEL_PARAMS: ChannelParams = {
  lengthUnits: 4,
  width: 'medium',
  depth: 'medium',
  lidded: false,
  separators: [],
};

export const DEFAULT_GRIP_PARAMS: GripParams = {
  style: 'standard',
  cableSize: 'medium',
  count: 2,
};

export const DEFAULT_ITEM_HOLDER_PARAMS: ItemHolderParams = {
  widthMm: 100,
  heightMm: 30,
  depthMm: 80,
  style: 'clamshell',
  gripStrength: 'medium',
  ventilation: true,
};

export const DEFAULT_VERTICAL_MOUNT_PARAMS: VerticalMountParams = {
  style: 'hook',
  loadCapacity: 'medium',
  lengthMm: 50,
  widthUnits: 1,
};

export const DEFAULT_CABLE_ROUTE_PARAMS: CableRouteParams = {
  waypoints: [],
  cableType: 'power',
  cableDiameterMm: 8,
  color: '#3b82f6',
};

// Size mappings to actual mm values (based on Underware specs)
export const CHANNEL_WIDTH_MM: Record<string, number> = {
  small: 15,
  medium: 25,
  large: 40,
};

export const CHANNEL_DEPTH_MM: Record<string, number> = {
  shallow: 10,
  medium: 15,
  deep: 25,
};

export const GRIP_SIZE_MM: Record<string, number> = {
  small: 6,
  medium: 10,
  large: 16,
};
