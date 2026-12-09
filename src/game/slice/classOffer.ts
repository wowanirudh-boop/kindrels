/**
 * The first trainer-class choice (design document §18 v0.36: "players select a primary class";
 * track CLASS). The design document does not place it, so it comes, as the brief's fallback
 * says, from the University once the first partner has joined: as soon as the player has a
 * Kindrel, no class and nothing else running, the University's Atlas Project asks them to
 * register one. The class can be changed later in Menu → Trainer, outside battle.
 */
import type { ClassId } from '../../contracts/ids';
import { CLASS_BLURBS } from '../trainer/playerClass';
import { withArticle } from '../ui/article';
import type { WorldUi } from '../world/systems/ui';
import type { SliceGame } from './game';

/** The script command that runs the offer. */
export const CLASS_OFFER_COMMAND = 'slice.chooseClass';
/** Who speaks the offer. */
export const CLASS_OFFER_SPEAKER = 'Atlas Project';

/**
 * Set on test starts (`../campaign/testStart`): the offer does not interrupt them; the class is
 * still chosen in Menu → Trainer.
 */
export const CLASS_OFFER_LATER_FLAG = 'class-offer-later';

/** True when the offer should run: a partner, no class, and classes may change now. */
export function classOfferPending(g: SliceGame): boolean {
  if (g.classes().primary !== null) return false;
  if (g.flags.get()[CLASS_OFFER_LATER_FLAG as never] === true) return false;
  if (g.party().length === 0 && g.stored().length === 0) return false;
  return g.classLock() === null;
}

/** The class roster in the order the content gives it (GDD v0.56: all six). */
export function classRoster(g: SliceGame): { id: ClassId; name: string }[] {
  return [...g.db.classes.values()].map((c) => ({ id: c.id, name: c.name }));
}

/**
 * Each class in plain words, shown on the choice itself (track FIX-GUIDANCE; speedrun-starwell:
 * the descriptions came only after the pick, in jargon). `short` rides on the choice button;
 * `plain` is the confirm page's description, with no unexplained term.
 */
export const CLASS_PICK_TEXT: Readonly<Record<string, { short: string; plain: string }>> = Object.freeze({
  tactician: {
    short: 'smart switching',
    plain:
      'A Tactician switches well: a Kindrel you call back to the bench can still make a light attack on the way out.',
  },
  beastmaster: {
    short: 'raising and evolving Kindrels',
    plain:
      'A Beastmaster raises strong Kindrels: its rallying command restores more of a Kindrel’s stamina (the energy moves spend), and evolving a Kindrel counts toward mastery.',
  },
  'combat-specialist': {
    short: 'cheaper combos',
    plain:
      'A Combat Specialist builds combos (two moves used together in one turn): they cost less stamina, the energy moves spend, and its focus command also powers up the move.',
  },
  naturalist: {
    short: 'weather, terrain and catching',
    plain:
      'A Naturalist knows the wild: weather and terrain in battle last longer, and orbs catch Kindrels more often.',
  },
  artificer: {
    short: 'items, orbs and digging',
    plain:
      'An Artificer works with gear: one more item use in each battle, cheaper orbs, stronger healing commands, and more finds when digging.',
  },
  warden: {
    short: 'defence and team protection',
    plain:
      'A Warden protects the team: defensive moves cost less stamina, its guarding command shields both Kindrels in a double battle, and battle hazards do no harm.',
  },
});

/** The choice button's label: the class name and its plain summary. */
export function classChoiceLabel(c: { id: ClassId; name: string }): string {
  const t = CLASS_PICK_TEXT[c.id];
  return t ? `${c.name}: ${t.short}` : c.name;
}

/** One line naming a class's enhanced Calls. */
export function enhancedCallsLine(g: SliceGame, id: ClassId): string {
  const def = g.db.classes.get(id);
  const names = (def?.enhancedCalls ?? []).map((c) => g.db.calls.get(c)?.name ?? c);
  return names.length ? `Enhanced Calls: ${names.join(' and ')}.` : '';
}

/** Runs the offer until a class is chosen (there is no way to skip: every trainer has one). */
export async function runClassOffer(g: SliceGame, ui: WorldUi): Promise<ClassId | null> {
  if (!classOfferPending(g)) return null;
  const roster = classRoster(g);
  await ui.say(CLASS_OFFER_SPEAKER, [
    'A message from the University: now that a partner travels with you, register your trainer class.',
    'A class changes how you battle, not how strong your Kindrels are. You can change it later from Menu, Trainer.',
    'In battle you also give Calls: trainer commands, paid with Call points (CP) that build up as the battle goes on. Each class makes two Calls stronger.',
  ]);
  for (;;) {
    const i = await ui.choose(
      CLASS_OFFER_SPEAKER,
      ['Which class will you register? Each says what it is good at.'],
      roster.map(classChoiceLabel),
    );
    const c = roster[i];
    if (!c) continue;
    const yes = await ui.choose(
      CLASS_OFFER_SPEAKER,
      [CLASS_PICK_TEXT[c.id]?.plain ?? CLASS_BLURBS[c.id] ?? c.name, enhancedCallsLine(g, c.id)].filter(
        Boolean,
      ),
      [`Register as ${c.name}`, 'See the others'],
      1,
    );
    if (yes !== 0) continue;
    g.setPrimaryClass(c.id);
    await ui.say(CLASS_OFFER_SPEAKER, [
      `You are registered as ${withArticle(c.name)}. Your Calls now follow your class.`,
    ]);
    return c.id;
  }
}
