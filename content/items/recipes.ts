/**
 * Crafting recipes (formerly the Artificer's field perk; owner decision v0.68 replaced crafting with store prices and catalyst finds, so no game screen uses these; design
 * document §20). Minerals from excavation go in, orbs or catalysts come out. `craft` in
 * src/engine/progression/items applies one. Only the Artificer crafts (`CRAFTING_CLASS`), as
 * primary or secondary class.
 */

export interface CraftRecipeData {
  readonly id: string;
  readonly inputs: Readonly<Record<string, number>>;
  readonly output: { readonly itemId: string; readonly count: number };
}

export const CRAFTING_CLASS = 'artificer';

export const CRAFT_RECIPES: readonly CraftRecipeData[] = [
  { id: 'craft-field-orb', inputs: { 'raw-quartz': 2 }, output: { itemId: 'field-orb', count: 2 } },
  {
    id: 'craft-keen-orb',
    inputs: { 'raw-quartz': 2, 'copper-seam': 1 },
    output: { itemId: 'keen-orb', count: 1 },
  },
  {
    id: 'craft-summit-orb',
    inputs: { 'iron-nodule': 2, 'copper-seam': 1, 'glow-amber': 1 },
    output: { itemId: 'summit-orb', count: 1 },
  },
  {
    id: 'craft-shore-orb',
    inputs: { 'raw-quartz': 1, 'salt-crystal': 1 },
    output: { itemId: 'shore-orb', count: 1 },
  },
  {
    id: 'craft-lull-orb',
    inputs: { 'raw-quartz': 1, 'glow-amber': 1 },
    output: { itemId: 'lull-orb', count: 1 },
  },
  {
    id: 'craft-growth-knot',
    inputs: { 'glow-amber': 2, 'copper-seam': 2 },
    output: { itemId: 'growth-knot', count: 1 },
  },
  {
    id: 'craft-thunder-quartz',
    inputs: { 'raw-quartz': 3, 'copper-seam': 2 },
    output: { itemId: 'thunder-quartz', count: 1 },
  },
];
