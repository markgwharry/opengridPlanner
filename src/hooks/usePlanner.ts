import { useState, useCallback, useMemo } from 'react';
import {
  GridDimensions,
  BoardLayout,
  PlannedComponent,
  ComponentType,
  ChannelComponent,
  GripComponent,
  ItemHolderComponent,
  VerticalMountComponent,
  CableRouteComponent,
  DEFAULT_CHANNEL_PARAMS,
  DEFAULT_GRIP_PARAMS,
  DEFAULT_ITEM_HOLDER_PARAMS,
  DEFAULT_VERTICAL_MOUNT_PARAMS,
  DEFAULT_CABLE_ROUTE_PARAMS,
  Position,
} from '../types';
import {
  calculateGridDimensions,
  calculateAllBoardLayouts,
  recommendBoardSize,
  generateId,
} from '../utils/gridMath';
import { generatePrintList, PrintList } from '../utils/openscadExport';

export interface PlannerState {
  // Area dimensions
  widthMm: number;
  heightMm: number;
  useInches: boolean;

  // Calculated values
  gridDimensions: GridDimensions | null;
  boardLayouts: BoardLayout[];
  selectedLayout: BoardLayout | null;

  // Planned components
  components: PlannedComponent[];
  selectedComponentId: string | null;

  // Tool state
  activeTool: ComponentType | 'select' | 'delete' | null;

  // Print list
  printList: PrintList | null;
}

export function usePlanner() {
  const [state, setState] = useState<PlannerState>({
    widthMm: 500,
    heightMm: 300,
    useInches: false,
    gridDimensions: null,
    boardLayouts: [],
    selectedLayout: null,
    components: [],
    selectedComponentId: null,
    activeTool: 'select',
    printList: null,
  });

  // Set area dimensions
  const setDimensions = useCallback((widthMm: number, heightMm: number) => {
    const gridDimensions = calculateGridDimensions(widthMm, heightMm);
    const boardLayouts = calculateAllBoardLayouts(gridDimensions);
    const selectedLayout = recommendBoardSize(gridDimensions);

    setState((prev) => ({
      ...prev,
      widthMm,
      heightMm,
      gridDimensions,
      boardLayouts,
      selectedLayout,
    }));
  }, []);

  // Toggle unit system
  const toggleUnits = useCallback(() => {
    setState((prev) => ({ ...prev, useInches: !prev.useInches }));
  }, []);

  // Select a board layout
  const selectLayout = useCallback((layout: BoardLayout) => {
    setState((prev) => ({ ...prev, selectedLayout: layout }));
  }, []);

  // Set active tool
  const setActiveTool = useCallback(
    (tool: ComponentType | 'select' | 'delete' | null) => {
      setState((prev) => ({ ...prev, activeTool: tool }));
    },
    []
  );

  // Add a component at a position
  const addComponent = useCallback(
    (type: ComponentType, position: Position) => {
      const id = generateId();
      let component: PlannedComponent;

      switch (type) {
        case 'channel':
          component = {
            id,
            type: 'channel',
            position,
            rotation: 0,
            params: { ...DEFAULT_CHANNEL_PARAMS },
          } as ChannelComponent;
          break;
        case 'grip':
          component = {
            id,
            type: 'grip',
            position,
            rotation: 0,
            params: { ...DEFAULT_GRIP_PARAMS },
          } as GripComponent;
          break;
        case 'itemHolder':
          component = {
            id,
            type: 'itemHolder',
            position,
            rotation: 0,
            params: { ...DEFAULT_ITEM_HOLDER_PARAMS },
          } as ItemHolderComponent;
          break;
        case 'verticalMount':
          component = {
            id,
            type: 'verticalMount',
            position,
            rotation: 0,
            params: { ...DEFAULT_VERTICAL_MOUNT_PARAMS },
          } as VerticalMountComponent;
          break;
        case 'cableRoute':
          component = {
            id,
            type: 'cableRoute',
            position,
            rotation: 0,
            params: { ...DEFAULT_CABLE_ROUTE_PARAMS, waypoints: [position] },
          } as CableRouteComponent;
          break;
        default:
          return;
      }

      setState((prev) => ({
        ...prev,
        components: [...prev.components, component],
        selectedComponentId: id,
      }));
    },
    []
  );

  // Update a component
  const updateComponent = useCallback(
    (id: string, updates: Partial<PlannedComponent>) => {
      setState((prev) => ({
        ...prev,
        components: prev.components.map((c) =>
          c.id === id ? ({ ...c, ...updates } as PlannedComponent) : c
        ),
      }));
    },
    []
  );

  // Delete a component
  const deleteComponent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.filter((c) => c.id !== id),
      selectedComponentId:
        prev.selectedComponentId === id ? null : prev.selectedComponentId,
    }));
  }, []);

  // Select a component
  const selectComponent = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, selectedComponentId: id }));
  }, []);

  // Move a component
  const moveComponent = useCallback((id: string, position: Position) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, position } : c
      ),
    }));
  }, []);

  // Rotate a component
  const rotateComponent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id
          ? { ...c, rotation: (((c.rotation + 90) % 360) as 0 | 90 | 180 | 270) }
          : c
      ),
    }));
  }, []);

  // Clear all components
  const clearComponents = useCallback(() => {
    setState((prev) => ({
      ...prev,
      components: [],
      selectedComponentId: null,
    }));
  }, []);

  // Generate print list
  const generateList = useCallback(() => {
    setState((prev) => {
      const printList = generatePrintList(prev.components, prev.selectedLayout);
      return { ...prev, printList };
    });
  }, []);

  // Get selected component
  const selectedComponent = useMemo(() => {
    return state.components.find((c) => c.id === state.selectedComponentId);
  }, [state.components, state.selectedComponentId]);

  return {
    state,
    setDimensions,
    toggleUnits,
    selectLayout,
    setActiveTool,
    addComponent,
    updateComponent,
    deleteComponent,
    selectComponent,
    moveComponent,
    rotateComponent,
    clearComponents,
    generateList,
    selectedComponent,
  };
}
