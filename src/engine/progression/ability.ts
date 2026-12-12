import type { Ability, FormDef } from '../../contracts/form';
import type { TypeId } from '../../contracts/ids';

export function levitates(form: Pick<FormDef, 'anatomy'> & Partial<Pick<FormDef, 'types'>>): boolean {
  return form.types?.includes('dragon') === true && form.anatomy.includes('wings');
}

/** Grounded dragon families whose briefs connect them to mud, faults or dunes. */
export function dragonTerraCompatible(
  form: Pick<FormDef, 'anatomy'> & Partial<Pick<FormDef, 'types' | 'familyId'>>,
): boolean {
  if (!form.types?.includes('dragon')) return true;
  return (
    !levitates(form) &&
    (form.types.includes('terra') || ['clodskip', 'fissurefang', 'humdrom'].includes(form.familyId ?? ''))
  );
}

export function abilityOf(form: Pick<FormDef, 'types' | 'anatomy' | 'base'>): Ability {
  const { anatomy: body, types } = form;
  if (levitates(form)) return 'Levitate';
  if (body.includes('shell')) return 'Shell Lock';
  if (body.includes('roots')) return 'Deep Roots';
  if (body.includes('stinger') || types.includes('poison')) return 'Venom Rush';
  if (body.includes('fins') || body.includes('tentacles')) return 'Undertow Grip';
  if (types.includes('rock') || types.includes('metal')) return 'Stonehide';
  if (body.includes('wings') || body.includes('beak')) return 'Slipstream';
  if (body.includes('floating') || types.includes('ghost')) return 'Veil';
  if (body.includes('horns') && form.base.atk > form.base.spa) return 'Last Charge';
  if (body.includes('claws') || body.includes('jaws')) return 'Cornered';
  if (body.includes('hands')) return 'Riposte';
  return 'Second Wind';
}

export const ABILITY_TEXT: Record<Ability, string> = {
  Levitate: 'Floats above terrain and takes no damage from Terra attacks. Cannot use Terra moves.',
  'Shell Lock': 'Below one third HP, takes 10% less physical damage.',
  'Deep Roots': 'Below one third HP, takes 10% less special damage.',
  'Venom Rush': 'Deals 10% more damage to poisoned foes.',
  'Undertow Grip': 'Deals 10% more damage to foes with no stamina.',
  Stonehide: 'Takes 10% less damage from super-effective hits below one third HP.',
  Slipstream: 'Below one third HP, deals 10% more damage to slower foes.',
  Veil: 'Takes 10% less special damage while affected by a major status.',
  'Last Charge': 'Below one third HP, physical attacks deal 10% more damage.',
  Cornered: 'Deals 10% more damage while affected by a major status.',
  Riposte: 'Below one third HP, deals 10% more damage to faster foes.',
  'Second Wind': 'Below one third HP, attacks matching either of its types deal 10% more damage.',
};

type PublicTraits = { ability?: Ability; status: string | null };
type Combatant = (PublicTraits | { view: PublicTraits }) & {
  types: readonly TypeId[];
  hp: number;
  stats: { hp: number; spe: number };
  stamina: number;
};

/** Use the same public ability and unmodified speed in battle and in the move preview. */
export function abilityMultiplier(
  user: Combatant,
  target: Combatant,
  type: TypeId | null,
  physical: boolean,
  eff: number,
): number {
  const attacker = 'view' in user ? user.view : user;
  const defender = 'view' in target ? target.view : target;
  const low = user.hp * 3 < user.stats.hp;
  const hurt = target.hp * 3 < target.stats.hp;
  let boost = false;
  switch (attacker.ability) {
    case 'Venom Rush':
      boost = defender.status === 'poison' || defender.status === 'venom';
      break;
    case 'Undertow Grip':
      boost = target.stamina === 0;
      break;
    case 'Slipstream':
      boost = low && user.stats.spe > target.stats.spe;
      break;
    case 'Last Charge':
      boost = low && physical;
      break;
    case 'Cornered':
      boost = attacker.status !== null;
      break;
    case 'Riposte':
      boost = low && user.stats.spe < target.stats.spe;
      break;
    case 'Second Wind':
      boost = low && type !== null && user.types.includes(type);
      break;
  }
  const guard =
    (defender.ability === 'Shell Lock' && physical && hurt) ||
    (defender.ability === 'Deep Roots' && !physical && hurt) ||
    (defender.ability === 'Stonehide' && eff > 1 && hurt) ||
    (defender.ability === 'Veil' && !physical && defender.status !== null);
  return (boost ? 1.1 : 1) * (guard ? 0.9 : 1);
}
