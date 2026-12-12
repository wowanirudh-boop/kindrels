import { PASSIVES, REACTIONS, REWARDS, type Reaction, TRIGGERS } from '../../contracts/abilities';
import type { Ability, FormDef } from '../../contracts/form';
import type { TypeId } from '../../contracts/ids';
import { familiesA } from './familiesA';
import { familiesB } from './familiesB';
import { familiesC } from './familiesC';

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

const assigned: Readonly<Record<string, Ability>> = { ...familiesA, ...familiesB, ...familiesC };

export function abilityOf(form: Pick<FormDef, 'id'>): Ability {
  return assigned[form.id] as Ability;
}

export function reactionFor(name: Ability | undefined): Reaction | undefined {
  return name && Object.hasOwn(REACTIONS, name) ? REACTIONS[name as keyof typeof REACTIONS] : undefined;
}

function triggerText(key: Reaction[0]): string {
  if (key.startsWith('take ')) return `when hit by ${key.slice(5)} damage`;
  if (key.startsWith('deal ')) return `on dealing ${key.slice(5)} damage`;
  if (key.startsWith('tag ')) return `on landing a ${key.slice(4)} attack`;
  if (key.startsWith('sky ')) return `at turn end in ${key.slice(4)}`;
  return TRIGGERS[key as keyof typeof TRIGGERS];
}
export const ABILITY_TEXT: Record<Ability, string> = {
  ...PASSIVES,
  ...Object.fromEntries(
    Object.entries(REACTIONS).map(([name, [when, reward]]) => [
      name,
      `Once per battle, ${triggerText(when)}, ${REWARDS[reward]}.`,
    ]),
  ),
} as Record<Ability, string>;

type PublicTraits = { exhausted?: boolean; ability?: Ability; status: string | null };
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
  exhausted = false,
  onTrigger?: (side: 'user' | 'target') => void,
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
      boost = exhausted || defender.exhausted || target.stamina === 0;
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
    case 'True Colours':
      boost = low && type !== null && user.types.includes(type);
      break;
  }
  const guard =
    (defender.ability === 'Shell Lock' && physical && hurt) ||
    (defender.ability === 'Root Shelter' && !physical && hurt) ||
    (defender.ability === 'Stonehide' && eff > 1 && hurt) ||
    (defender.ability === 'Veil' && !physical && defender.status !== null);
  if (boost) onTrigger?.('user');
  if (guard) onTrigger?.('target');
  return (boost ? 1.1 : 1) * (guard ? 0.9 : 1);
}
