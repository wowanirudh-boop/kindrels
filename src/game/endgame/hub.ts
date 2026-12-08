/**
 * The endgame hub (track I7): "Atlas board — endgame", a PLAIN PLACEHOLDER overlay built from
 * the UI kit (like the slice's menu) with three sections:
 * - **World Arena**: the global championship as a plain bracket view: the round, the next
 *   opponent, a Battle button, a rest when the rules allow one, and the world standings once
 *   it is complete;
 * - **Rare expeditions**: the open legendary sites with Start, the expedition under way with
 *   Continue and Leave;
 * - **Horizon Spire**: the record, the best streak, and Enter / Continue / Leave.
 *
 * The caller runs battles (`runBattle`, e.g. play.ts's `BattleView`), saves and closes. The
 * hub hides itself while a battle runs. Main buttons carry `data-endgame="…"` for e2e tests.
 */
import { HORIZON_SPIRE } from '../../../content/endgame/facilities';
import type { BattleResult } from '../../contracts/battle';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { formName } from '../slice/catalog';
import type { PreparedBattle, SliceGame } from '../slice/game';
import {
  button,
  createKit,
  type DialogHandle,
  h,
  type Kit,
  lockNotice,
  openDialog,
  panel,
  toast,
  toggle,
} from '../ui/kit';
import {
  activeExpeditionSite,
  currentExpeditionEncounter,
  expeditionsState,
  leaveExpedition,
  openExpeditionSites,
  prepareExpeditionBattle,
  reportExpeditionBattle,
  siteDestination,
  siteExpedition,
  siteLegendaryForm,
  startSiteExpedition,
} from './expeditions';
import { GlobalChampionshipRun, globalChampionshipLock, regionName } from './global';
import {
  enterSpire,
  leaveSpire,
  prepareSpireBattle,
  reportSpireBattle,
  spireAtBoundary,
  spireEntryIssues,
  spireOpponent,
  spireRecord,
} from './spire';

export const ENDGAME_HUB_TITLE = 'Atlas board — endgame';
/** Standings rows the hub lists once the World Arena is complete. */
export const HUB_STANDINGS_SHOWN = 10;

export interface EndgameHubCallbacks {
  /** Runs a prepared battle to its end (the battle view, or a headless driver). */
  runBattle(prepared: PreparedBattle): Promise<BattleResult>;
  save(): Promise<void>;
  close(): void;
}

export interface EndgameHub {
  readonly kit: Kit;
  /** Re-reads the save and redraws. */
  refresh(): void;
  dispose(): void;
}

export interface EndgameHubOptions {
  /** Where the overlay mounts; defaults to `document.body`. */
  parent?: HTMLElement;
  /** An existing kit to draw into instead of creating one. */
  kit?: Kit;
}

const tag = (el: HTMLElement, id: string): HTMLElement => {
  el.dataset.endgame = id;
  return el;
};

const line = (text: string, extra: Record<string, string> = {}) =>
  h('p', { style: { margin: '4px 0' }, dataset: extra }, text);

/** An item's display name (its id when the content lacks it). */
const itemName = (g: SliceGame, id: string): string => g.db.items.get(id as never)?.name ?? id;

const row = (...children: HTMLElement[]) =>
  h('div', { style: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap', margin: '6px 0' } }, ...children);

export function mountEndgameHub(
  g: SliceGame,
  cb: EndgameHubCallbacks,
  o: EndgameHubOptions = {},
): EndgameHub {
  const ownRoot = o.kit
    ? null
    : h('div', {
        class: 'kr-endgame-hub',
        style: { position: 'fixed', inset: '0', 'z-index': '7', 'pointer-events': 'none' },
      });
  if (ownRoot) (o.parent ?? document.body).append(ownRoot);
  const kit = o.kit ?? createKit(ownRoot as HTMLElement, getInput(), getViewport());
  const global = new GlobalChampionshipRun(g);
  const body = h('div', { class: 'kr-endgame', style: { display: 'grid', gap: '12px' } });
  let dialog: DialogHandle | null = null;
  let busy = false;
  let disposed = false;
  /** Kindrel uids picked for a Spire entry. */
  const picked = new Set<string>();

  const say = (lines: readonly string[], kind: 'info' | 'success' | 'warn' = 'info') => {
    for (const l of lines) toast(kit, l, kind);
  };

  const fail = (e: unknown) => say([e instanceof Error ? e.message : String(e)], 'warn');

  /** Runs an action that may battle: the hub hides meanwhile, then saves and redraws. */
  const act = async (f: () => Promise<void> | void) => {
    if (busy || disposed) return;
    busy = true;
    try {
      await f();
      await cb.save();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
      if (ownRoot) ownRoot.style.display = '';
      if (!disposed) render();
    }
  };

  const battle = async <B extends PreparedBattle>(prepared: B): Promise<BattleResult> => {
    if (ownRoot) ownRoot.style.display = 'none';
    try {
      return await cb.runBattle(prepared);
    } finally {
      if (ownRoot) ownRoot.style.display = '';
    }
  };

  // ---- World Arena -------------------------------------------------------------------------

  const arena = (): HTMLElement => {
    const lock = globalChampionshipLock(g);
    if (lock) return panel({ title: 'World Arena', body: [lockNotice(lock)] });
    const s = global.state();
    if (!s)
      return panel({
        title: 'World Arena',
        body: [
          line('Sixty-four trainers, one bracket, the World Council and the world number one.'),
          row(
            tag(
              button({
                label: 'Enter the World Arena',
                variant: 'primary',
                onPress: () =>
                  void act(() => {
                    global.ensure();
                  }),
              }),
              'global-enter',
            ),
          ),
        ],
      });
    const standings = global.standings();
    if (standings) {
      const list = h(
        'ol',
        { style: { margin: '4px 0', 'padding-left': '20px' }, dataset: { endgame: 'global-standings' } },
        ...standings
          .slice(0, HUB_STANDINGS_SHOWN)
          .map((x) => h('li', {}, `${global.nameOf(x.id)}${x.kind === 'rival' ? ' (rival)' : ''}`)),
      );
      return panel({
        title: 'World Arena',
        body: [line('Complete. You are the world number one.'), list],
      });
    }
    const info = global.current();
    const rules = global.recovery();
    const body: HTMLElement[] = [];
    if (info) {
      body.push(line(`Round: ${info.label}`, { endgame: 'global-round' }));
      body.push(line(`Next: ${info.trainer.title} ${info.trainer.name}`, { endgame: 'global-opponent' }));
      // A rival's lines (track CHAMP v2).
      if (info.trainer.intro.length > 0) body.push(line(`“${info.trainer.intro.join(' ')}”`));
      if (s.attempt > 1) body.push(line(`Bracket attempt ${s.attempt}`));
    }
    const battleBtn = button({
      label: 'Battle',
      variant: 'primary',
      disabledReason: info ? null : 'No battle is waiting.',
      onPress: () =>
        void act(async () => {
          const prepared = global.prepare();
          const foe = info?.trainer;
          const r = global.reportResult(prepared, await battle(prepared));
          if (r.after.end === 'won' && foe && foe.defeat.length > 0)
            say([`${foe.name}: ${foe.defeat.join(' ')}`]);
          say(r.after.lines);
          say([r.after.end === 'won' ? 'Victory.' : 'Defeat: the stage starts over.']);
          if (r.complete) say(['The World Arena is yours.'], 'success');
        }),
    });
    const rest = button({
      label: 'Rest',
      disabledReason: rules?.freeRecovery ? null : 'No rest inside a stage; heal with items.',
      onPress: () =>
        void act(() => {
          g.healAll();
          say(['Your Kindrels are rested.']);
        }),
    });
    body.push(row(tag(battleBtn, 'global-battle'), tag(rest, 'global-rest')));
    return panel({ title: 'World Arena', body });
  };

  // ---- Rare expeditions --------------------------------------------------------------------

  const expeditions = (): HTMLElement => {
    const site = activeExpeditionSite(g);
    const enc = currentExpeditionEncounter(g);
    if (site && enc) {
      const ex = siteExpedition(site);
      const where = `${ex.title}: ${siteDestination(site)}, ${regionName(g, site.regionId)}`;
      const what =
        enc.phase === 'approach'
          ? `Approach battle ${enc.index + 1} of ${site.approachBattles}`
          : `The legendary: one capture throw${enc.captureBonus > 0 ? `, +${Math.round(enc.captureBonus * 100)}% from earlier meetings` : ''}`;
      const go = button({
        label: 'Continue',
        variant: 'primary',
        onPress: () =>
          void act(async () => {
            const b = prepareExpeditionBattle(g);
            const r = reportExpeditionBattle(g, b, await battle(b));
            say(r.after.lines);
            if (r.legendary) say([`${formName(g.db, r.legendary.formId)} joins you.`], 'success');
            if (r.rewards?.length)
              say(
                [
                  `Found at the site: ${r.rewards.map((x) => `${itemName(g, x.itemId)} ×${x.count}`).join(', ')}.`,
                ],
                'success',
              );
            else if (r.effects.includes('failed'))
              say(['The expedition is over. You can try again.'], 'warn');
          }),
      });
      const leave = button({
        label: 'Leave',
        onPress: () =>
          void act(() => {
            leaveExpedition(g);
          }),
      });
      return panel({
        title: 'Rare expeditions',
        body: [
          site.siteArea ? line(where, { endgame: 'expedition-site', area: site.siteArea }) : line(where),
          line(ex.lead),
          line(what, { endgame: 'expedition-phase' }),
          row(tag(go, 'expedition-continue'), tag(leave, 'expedition-leave')),
        ],
      });
    }
    const open = openExpeditionSites(g);
    if (open.length === 0)
      return panel({
        title: 'Rare expeditions',
        body: [lockNotice('Expeditions open once the World Arena is won.')],
      });
    const records = expeditionsState(g).sites;
    const list = h(
      'div',
      { style: { display: 'grid', gap: '4px', 'max-height': '40vh', overflow: 'auto' } },
      ...open.map((s) => {
        const rec = records[s.slot];
        const start = tag(
          button({
            label: 'Start',
            onPress: () =>
              void act(() => {
                startSiteExpedition(g, s.slot);
              }),
          }),
          'expedition-start',
        );
        start.dataset.slot = s.slot;
        return h(
          'div',
          {
            style: {
              display: 'flex',
              'justify-content': 'space-between',
              gap: '8px',
              'align-items': 'center',
            },
          },
          h(
            'span',
            {},
            `${regionName(g, s.regionId)}: ${siteExpedition(s).title}${rec?.failedMeetings ? ` (met ${formName(g.db, siteLegendaryForm(g, s))} ${rec.failedMeetings}×)` : ''}`,
          ),
          start,
        );
      }),
    );
    return panel({ title: 'Rare expeditions', body: [list] });
  };

  // ---- Horizon Spire -----------------------------------------------------------------------

  const spire = (): HTMLElement => {
    const def = HORIZON_SPIRE;
    const rec = spireRecord(g, def);
    const body: HTMLElement[] = [
      line(`Runs ${rec.runs} · best streak ${rec.bestStreak} · wins ${rec.totalWins}`, {
        endgame: 'spire-record',
      }),
    ];
    const run = rec.run;
    if (run && !run.suspended) {
      const opp = spireOpponent(g, def);
      body.push(
        line(`Streak ${run.streak}${opp ? ` · next: ${opp.trainer.name}, ${opp.trainer.title}` : ''}`),
      );
      const go = button({
        label: 'Continue',
        variant: 'primary',
        onPress: () =>
          void act(async () => {
            const b = prepareSpireBattle(g, def);
            const r = reportSpireBattle(g, b, await battle(b));
            say([r.report.effect === 'runEnded' ? `The run ends at ${run.streak}.` : 'Victory.']);
            for (const x of r.rewards)
              say([`Reward: ${g.db.items.get(x.itemId)?.name ?? x.itemId} ×${x.count}`], 'success');
          }),
      });
      const leave = button({
        label: spireAtBoundary(g, def) && run.streak > 0 ? 'Leave (keep the streak)' : 'Leave (ends the run)',
        onPress: () =>
          void act(() => {
            leaveSpire(g, def);
          }),
      });
      body.push(row(tag(go, 'spire-battle'), tag(leave, 'spire-leave')));
      return panel({ title: def.name, body });
    }
    if (run?.suspended) {
      body.push(line(`A run waits at streak ${run.streak}.`));
      const resume = button({
        label: 'Resume',
        variant: 'primary',
        onPress: () =>
          void act(() => {
            enterSpire(g, run.entry, def);
          }),
      });
      body.push(row(tag(resume, 'spire-enter')));
      return panel({ title: def.name, body });
    }
    body.push(
      line(
        `Pick ${def.entrySize} Kindrels. They fight at level ${def.levelRule.level}; no legendaries, no family twice.`,
      ),
    );
    const party = g.party();
    for (const u of [...picked]) if (!party.some((k) => k.uid === u)) picked.delete(u);
    for (const k of party)
      body.push(
        toggle({
          label: `${k.nickname ?? formName(g.db, k.formId)} Lv ${k.level}`,
          value: picked.has(k.uid),
          onChange: (v) => {
            if (v) picked.add(k.uid);
            else picked.delete(k.uid);
            render();
          },
        }),
      );
    const uids = party.map((k) => k.uid as string).filter((u) => picked.has(u));
    const issues = spireEntryIssues(g, uids, def);
    const enter = button({
      label: 'Enter',
      variant: 'primary',
      disabledReason: issues[0]?.message ?? null,
      onPress: () =>
        void act(() => {
          enterSpire(g, uids, def);
          picked.clear();
        }),
    });
    body.push(row(tag(enter, 'spire-enter')));
    return panel({ title: def.name, body });
  };

  const section = (f: () => HTMLElement): HTMLElement => {
    try {
      return f();
    } catch (e) {
      return panel({ body: [lockNotice(e instanceof Error ? e.message : String(e))] });
    }
  };

  function render(): void {
    body.replaceChildren(section(arena), section(expeditions), section(spire));
  }

  const close = () => {
    if (busy) return;
    dispose();
    cb.close();
  };

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    dialog?.close();
    dialog = null;
    if (ownRoot) {
      kit.dispose();
      ownRoot.remove();
    }
  }

  render();
  dialog = openDialog(kit, {
    title: ENDGAME_HUB_TITLE,
    body,
    actions: [{ label: 'Close', onPress: close }],
    onCancel: close,
  });
  dialog.el.dataset.endgame = 'hub';
  const closeBtn = dialog.el.querySelector('.kr-dialog__actions button');
  if (closeBtn instanceof HTMLElement) closeBtn.dataset.endgame = 'close';

  return { kit, refresh: render, dispose };
}
