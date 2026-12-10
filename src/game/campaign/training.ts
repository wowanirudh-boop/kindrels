/**
 * The mending house coach (track ECON; design document §14 v0.32: move mastery grows through
 * battle use and training). Behind the script command `campaign.train`, in the dialogue box like
 * the shop: pick a party Kindrel, pick a learned move below the training cap, confirm the fee.
 * The rule and the fees are the engine's (`trainMove`, `TRAINING_FEE_BY_RANK`).
 */
import { COACH_SPEAKER, TOWN_TRAIN_COMMAND } from '../../../content/_lib/townsfolk';
import {
  TRAINING_MAX_RANK,
  trainableMoves,
  trainMove,
  withTrainingBonus,
} from '../../engine/progression/library';
import { trainingBonusShare } from '../../engine/trainers/classes';
import type { SliceGame } from '../slice/game';
import { walletDeltaText } from '../slice/walletToast';
import type { WorldUi } from '../world/systems/ui';
import type { CampaignDeps } from './deps';

const moveName = (g: Pick<SliceGame, 'db'>, id: string): string => g.db.moves.get(id as never)?.name ?? id;

const kindrelName = (g: Pick<SliceGame, 'db'>, k: { nickname?: string; formId: string }): string =>
  k.nickname || g.db.forms.get(k.formId as never)?.name || k.formId;

/** "Ember · rank 0 → 1 · 100 coins" */
export function trainingLine(name: string, rank: number, fee: number): string {
  return `${name} · rank ${rank} → ${rank + 1} · ${fee} coins`;
}

/** Runs the coach in the dialogue box until the player is done. */
export async function runTraining(
  g: SliceGame,
  ui: Pick<WorldUi, 'say' | 'choose' | 'toast'>,
): Promise<void> {
  let note = '';
  /** Drills paid this visit (track CLASS: one `trainingSession` per visit that drilled). */
  let drills = 0;
  const finish = () => {
    if (drills > 0) {
      const regionId = g.world.get().activeRegion;
      g.recordAccomplishment('trainingSession', { ...(regionId ? { regionId } : {}), stats: { drills } });
    }
  };
  for (;;) {
    const party = g.party();
    if (!party.length) {
      await ui.say(COACH_SPEAKER, ['Come back with a Kindrel and we can drill its moves.']);
      finish();
      return;
    }
    const who = await ui.choose(
      COACH_SPEAKER,
      [`${note}You have ${g.marks()} coins. Whose moves shall we drill?`],
      [
        ...party.map((k) => {
          const n = trainableMoves(k).length;
          return `${kindrelName(g, k)} · ${n ? `${n} move${n === 1 ? '' : 's'} to drill` : 'all drilled'}`;
        }),
        'Done',
      ],
      party.length, // Cancel (Esc) is Done
      { instant: true },
    );
    note = '';
    const k = party[who];
    if (!k) {
      await ui.say(COACH_SPEAKER, ['Good work. Use those moves in real battles to go further.']);
      finish();
      return;
    }
    const moves = trainableMoves(k);
    if (!moves.length) {
      note = `${kindrelName(g, k)}'s moves are all at rank ${TRAINING_MAX_RANK} or higher. Only battles teach more. `;
      continue;
    }
    const pick = await ui.choose(
      COACH_SPEAKER,
      [`Which of ${kindrelName(g, k)}'s moves?`],
      [...moves.map((m) => trainingLine(moveName(g, m.moveId), m.rank, m.fee)), 'Back'],
      moves.length, // Cancel (Esc) is Back
      { instant: true },
    );
    const m = moves[pick];
    if (!m) continue;
    const before = g.marks();
    const r = trainMove(k, m.moveId, g.wallet.get());
    if (!r.ok) {
      note =
        r.reason === 'cannotAfford'
          ? 'You don’t have enough coins for that drill. '
          : 'That move can’t be drilled here. ';
      continue;
    }
    g.wallet.set(r.wallet);
    // Track CLASS: the Beastmaster's field perk adds extra mastery progress to each drill.
    const c = g.classes();
    const share = trainingBonusShare(c.primary, c.secondary);
    g.replaceKindrels([withTrainingBonus(r.kindrel, m.moveId, share)]);
    drills++;
    const done = `${kindrelName(g, k)}'s ${moveName(g, m.moveId)} reached mastery rank ${r.rank}.${share > 0 ? ' Your Beastmaster training adds a little extra.' : ''}`;
    ui.toast(walletDeltaText(before, g.marks()) ?? done);
    note = `${done} `;
  }
}

/** `campaign.train {}`: the mending house coach. */
export function registerTraining(d: Pick<CampaignDeps, 'game' | 'systems' | 'ui'>): void {
  d.systems.scripts.registerCommand(TOWN_TRAIN_COMMAND, async () => {
    await runTraining(d.game, d.ui);
    d.systems.requestSave();
  });
}
