import { ResourceType } from './TileRegistry';

export enum ToolType {
  HAND = 'hand',
  AXE = 'axe',
  PICKAXE = 'pickaxe',
  HOE = 'hoe',
}

export interface ToolDefinition {
  id: ToolType;
  name: string;
  harvestSpeedMultiplier: number;
  staminaCost: number;
  validTargets: ResourceType[];
  requiredForHarvest: boolean;
}

export const TOOL_REGISTRY: Record<ToolType, ToolDefinition> = {
  [ToolType.HAND]: {
    id: ToolType.HAND,
    name: 'Hand',
    harvestSpeedMultiplier: 0.5,
    staminaCost: 1,
    validTargets: [ResourceType.BUSH, ResourceType.CROP],
    requiredForHarvest: false,
  },
  [ToolType.AXE]: {
    id: ToolType.AXE,
    name: 'Axe',
    harvestSpeedMultiplier: 1,
    staminaCost: 2,
    validTargets: [ResourceType.TREE, ResourceType.BUSH],
    requiredForHarvest: true,
  },
  [ToolType.PICKAXE]: {
    id: ToolType.PICKAXE,
    name: 'Pickaxe',
    harvestSpeedMultiplier: 1,
    staminaCost: 2,
    validTargets: [ResourceType.ROCK],
    requiredForHarvest: true,
  },
  [ToolType.HOE]: {
    id: ToolType.HOE,
    name: 'Hoe',
    harvestSpeedMultiplier: 1,
    staminaCost: 1,
    validTargets: [],
    requiredForHarvest: false,
  },
};

export function getToolDefinition(toolId: ToolType): ToolDefinition {
  return TOOL_REGISTRY[toolId];
}

export function getToolForResource(resourceType: ResourceType): ToolType | null {
  for (const [toolType, def] of Object.entries(TOOL_REGISTRY)) {
    if (def.requiredForHarvest && def.validTargets.includes(resourceType)) {
      return toolType as ToolType;
    }
  }
  return null;
}

export function canToolHarvest(toolId: ToolType, resourceType: ResourceType): boolean {
  const tool = TOOL_REGISTRY[toolId];
  return tool.validTargets.includes(resourceType);
}

export function mapHotbarIdToToolType(hotbarId: string): ToolType {
  switch (hotbarId) {
    case 'axe':
      return ToolType.AXE;
    case 'pickaxe':
      return ToolType.PICKAXE;
    case 'hoe':
      return ToolType.HOE;
    default:
      return ToolType.HAND;
  }
}
