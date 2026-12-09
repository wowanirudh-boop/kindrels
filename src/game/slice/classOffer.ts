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
  ]);
  for (;;) {
    const i = await ui.choose(
      CLASS_OFFER_SPEAKER,
      ['Which class will you register?'],
      roster.map((c) => c.name),
    );
    const c = roster[i];
    if (!c) continue;
    const yes = await ui.choose(
      CLASS_OFFER_SPEAKER,
      [CLASS_BLURBS[c.id] ?? c.name, enhancedCallsLine(g, c.id)].filter(Boolean),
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
