/**
 * A database for the item tests: the content items and moves, the content trees, and fixture
 * forms built for each item path (a form that can be taught anything, one whose evolutions use
 * every content catalyst, and a fossil form).
 */
import { CONTENT } from '../../../content/index';
import { ANATOMY_TAGS } from '../../../src/contracts/art';
import type { ContentDb } from '../../../src/contracts/content';
import type { FormDef } from '../../../src/contracts/form';
import { type FormId, formId, type ItemId, type KindrelUid, trainerId } from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import { MOVE_TAGS } from '../../../src/contracts/move';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { fxForm } from '../../../src/engine/progression/learnsets/catalog.fixture';

export const itemsOf = (kind: string) => [...CONTENT.items.values()].filter((i) => i.kind === kind);

/** Can learn every move: every anatomy tag and every teachable tag. */
export const SCHOLAR = formId('fx-scholar');
/** Can learn nothing taught. */
export const DUNCE = formId('fx-dunce');
/** Evolves to `fx-after-<catalyst>` with each content catalyst. */
export const CHANGELING = formId('fx-changeling');
export const FOSSIL_FORM = formId('fx-fossil-form');

export function itemsDb(): ContentDb {
  const forms: FormDef[] = [
    { ...fxForm('fx-scholar', ['normal'], [...ANATOMY_TAGS]), teachable: [...MOVE_TAGS] },
    { ...fxForm('fx-dunce', ['normal'], []), teachable: [] },
    {
      ...fxForm('fx-changeling', ['normal'], [], false),
      evolutions: itemsOf('catalyst').map((c) => ({
        to: formId(`fx-after-${c.id}`),
        ep: 50,
        conditions: [{ kind: 'catalyst' as const, itemId: c.id }],
      })),
    },
    ...itemsOf('catalyst').map((c) => ({ ...fxForm(`fx-after-${c.id}`, ['normal']), stage: 2 as const })),
    { ...fxForm('fx-fossil-form', ['rock', 'water']), obtain: ['excavation'] },
  ];
  return { ...CONTENT, forms: new Map(forms.map((f) => [f.id, f])) };
}

let n = 0;
export function fxKindrel(db: ContentDb, form: FormId, level: number, o: Partial<Kindrel> = {}): Kindrel {
  n++;
  const k = createKindrel(
    {
      uid: `it-${n}` as KindrelUid,
      formId: form,
      level,
      capture: {
        method: 'beam',
        regionId: 'tidewater',
        gameDay: 1,
        realTime: 0,
        level,
        formId: form,
        originalTrainer: trainerId('player'),
      },
    },
    db,
  );
  return { ...k, ...o };
}

export const iid = (s: string) => s as ItemId;
