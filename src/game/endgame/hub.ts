/**
 * The Atlas board (track I7; rebuilt by track ENDGAME): the endgame's panels, opened from the
 * menu, from the epilogue, or from the people of the Horizon Quarter (the endgame hub area,
 * content/hub/world/horizon-quarter.area.ts), each of whom opens one section:
 * - **World Arena**: the global championship as a bracket view: the round, the next opponent,
 *   a Battle button, a rest when the rules allow one, and the world standings once complete;
 * - **Rare expeditions**: the open legendary sites with Start, the expedition under way with
 *   Continue and Leave;
 * - **Facilities**: the eight venues (content/endgame/facilities.ts), each with its rules (set
 *   style in all of them), its record and Enter / Continue / Leave; the Horizon Spire also shows
 *   its rental format, the Loan Ladder (track FRONTIER: Borrow a team, Battle, Take / Give a
 *   swap after a win, Leave);
 * - **Grandmaster trials**: the trial board, each open trial with Play.
 *
 * The board as a whole (`section: 'all'`) lists every facility and the trials with Open buttons;
 * a section opened directly shows only that panel. The caller runs battles (`runBattle`, e.g.
 * play.ts's `BattleView`), saves and closes. The board hides itself while a battle runs. Main
 * buttons carry `data-endgame="…"` for e2e tests (the Horizon Spire keeps its `spire-*` names).
 */
import { FACILITIES, facilityById, HORIZON_SPIRE } from '../../../content/endgame/facilities';
import { LOAN_HOST_ID, LOAN_LADDER, LOAN_STREAK } from '../../../content/endgame/rentals';
import { TOURNAMENTS, tournamentById } from '../../../content/endgame/tournaments';
import type { BattleResult } from '../../contracts/battle';
import type { FacilityDef, TournamentDef } from '../../contracts/endgame';
import { facilityPartner, facilityRestriction, setIndexOf } from '../../engine/endgame';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { titledName } from '../battle/describe';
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
  enterLoan,
  leaveLoan,
  loanName,
  loanOpponent,
  loanRecord,
  loanSwapIssues,
  loanSwapOffer,
  prepareLoanBattle,
  reportLoanBattle,
  swapLoan,
} from './loan';
import {
  enterSpire,
  leaveSpire,
  prepareSpireBattle,
  reportSpireBattle,
  SET_STYLE_RULE,
  spireAtBoundary,
  spireEntryIssues,
  spireOpponent,
  spireRecord,
} from './spire';
import {
  enterTournament,
  leaveTournament,
  prepareTournamentBattle,
  reportTournamentBattle,
  roundName,
  tournamentEntryIssue,
  tournamentMatch,
  tournamentRecord,
} from './tournament';
import { prepareTrialBattle, reportTrialBattle, trialBoard } from './trials';

export const ENDGAME_HUB_TITLE = 'Atlas board — endgame';
/** Standings rows the hub lists once the World Arena is complete. */
export const HUB_STANDINGS_SHOWN = 10;

export interface EndgameHubCallbacks {
  /** Runs a prepared battle to its end (the battle view, or a headless driver). */
  runBattle(prepared: PreparedBattle): Promise<BattleResult>;
  save(): Promise<void>;
  close(): void;
  /**
   * The journey (track ENDGAME): closes the board and takes the player to an expedition's site
   * area. Absent (headless use): expeditions play from the board only.
   */
  goTo?(areaId: string): void;
  /** The area the player stands in (the board offers the journey only away from the site). */
  here?(): string;
}

export interface EndgameHub {
  readonly kit: Kit;
  /** Re-reads the save and redraws. */
  refresh(): void;
  dispose(): void;
}

/**
 * What the board shows: everything (`all`), or one section: `arena`, `expeditions`,
 * `trials`, or `facility:<id>`.
 */
export type HubSection =
  | 'all'
  | 'arena'
  | 'expeditions'
  | 'trials'
  | `facility:${string}`
  | `tournament:${string}`;

export interface EndgameHubOptions {
  /** Where the overlay mounts; defaults to `document.body`. */
  parent?: HTMLElement;
  /** An existing kit to draw into instead of creating one. */
  kit?: Kit;
  /** The section to open (default `all`). */
  section?: HubSection;
}

/** The tournament venue a section names, or null. */
export function sectionTournament(section: string): TournamentDef | null {
  return section.startsWith('tournament:')
    ? (tournamentById(section.slice('tournament:'.length)) ?? null)
    : null;
}

/** The facility a section names, or null. */
export function sectionFacility(section: string): FacilityDef | null {
  return section.startsWith('facility:') ? (facilityById(section.slice('facility:'.length)) ?? null) : null;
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
  /** Kindrel uids picked for a facility entry. */
  const picked = new Set<string>();
  /** The beaten opponent's Kindrel picked for a Loan Ladder swap. */
  let loanTake: string | null = null;
  const opened: HubSection = o.section ?? 'all';
  let view: HubSection = opened;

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
      body.push(line(`Next: ${titledName(info.trainer)}`, { endgame: 'global-opponent' }));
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
          // A win needs no "Victory." here: the battle's end card has just said it (BATTLE-INTRO).
          if (r.after.end !== 'won') say(['Defeat: the stage starts over.']);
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
          row(
            ...(cb.goTo && site.siteArea && cb.here?.() !== site.siteArea
              ? [
                  tag(
                    button({
                      label: 'Travel to the site',
                      variant: 'primary',
                      onPress: () => {
                        const to = site.siteArea;
                        if (to && !busy) cb.goTo?.(to);
                      },
                    }),
                    'expedition-travel',
                  ),
                ]
              : []),
            tag(go, 'expedition-continue'),
            tag(leave, 'expedition-leave'),
          ),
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
              void act(async () => {
                startSiteExpedition(g, s.slot);
                // The journey: off to the site, unless the player already stands there.
                if (cb.goTo && s.siteArea && cb.here?.() !== s.siteArea) {
                  await cb.save();
                  cb.goTo(s.siteArea);
                }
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

  // ---- Facilities ----------------------------------------------------------------------------

  /** Data tags: the Horizon Spire keeps `spire-*`; the other venues use `facility-*`. */
  const facTag = (def: FacilityDef, el: HTMLElement, what: string): HTMLElement => {
    tag(el, `${def.id === HORIZON_SPIRE.id ? 'spire' : 'facility'}-${what}`);
    el.dataset.facility = def.id;
    return el;
  };

  /** The rule line for the set a run is in (restricted venues and co-op partners). */
  const ruleLines = (def: FacilityDef, streak: number, runNumber: number): HTMLElement[] => {
    const out: HTMLElement[] = [];
    const rule = facilityRestriction(def, setIndexOf(def, streak));
    if (rule) out.push(line(`This set: ${rule.label}.`, { endgame: 'facility-rule' }));
    const partner = facilityPartner(def, runNumber);
    if (partner) out.push(line(`Your partner: ${partner.name}.`, { endgame: 'facility-partner' }));
    return out;
  };

  const facility = (def: FacilityDef): HTMLElement => {
    const rec = spireRecord(g, def);
    const body: HTMLElement[] = [];
    if (def.blurb) body.push(line(def.blurb));
    body.push(facTag(def, line(SET_STYLE_RULE), 'set-style'));
    body.push(
      facTag(def, line(`Runs ${rec.runs} · best streak ${rec.bestStreak} · wins ${rec.totalWins}`), 'record'),
    );
    const run = rec.run;
    if (run && !run.suspended) {
      const opp = spireOpponent(g, def);
      body.push(
        line(`Streak ${run.streak}${opp ? ` · next: ${opp.trainer.name}, ${opp.trainer.title}` : ''}`),
        ...ruleLines(def, run.streak, run.number),
      );
      const go = button({
        label: 'Continue',
        variant: 'primary',
        onPress: () =>
          void act(async () => {
            const b = prepareSpireBattle(g, def);
            const r = reportSpireBattle(g, b, await battle(b));
            // A win needs no "Victory." here: the battle's end card has just said it (BATTLE-INTRO).
            if (r.report.effect === 'runEnded') say([`The run ends at ${run.streak}.`]);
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
      body.push(row(facTag(def, go, 'battle'), facTag(def, leave, 'leave')));
      return facTag(def, panel({ title: def.name, body }), 'panel');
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
      body.push(row(facTag(def, resume, 'enter')));
      return facTag(def, panel({ title: def.name, body }), 'panel');
    }
    const lv =
      def.levelRule.kind === 'fixed' ? `at level ${def.levelRule.level}` : `capped at ${def.levelRule.level}`;
    body.push(
      line(
        `Pick ${def.entrySize} Kindrels. They fight ${lv}${def.bansLegendaries ? '; no legendaries' : ''}${def.uniqueFamilies ? ', no family twice' : ''}.`,
      ),
    );
    if (def.style?.kind === 'guard') body.push(line('The second Kindrel in party order is the ward.'));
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
    body.push(row(facTag(def, enter, 'enter')));
    return facTag(def, panel({ title: def.name, body }), 'panel');
  };

  /**
   * The Loan Ladder (track FRONTIER): the Horizon Spire's rental format. A team is loaned from
   * a fixed pool; after a win one loaned Kindrel may be swapped for one of the beaten team's.
   */
  const loanPanel = (): HTMLElement => {
    const loanTag = (el: HTMLElement, what: string) => tag(el, `loan-${what}`);
    const rec = loanRecord(g);
    const body: HTMLElement[] = [];
    if (LOAN_LADDER.blurb) body.push(line(LOAN_LADDER.blurb));
    body.push(
      loanTag(line('Your own Kindrels, levels, held items and bag stay at home.'), 'rules'),
      loanTag(line(SET_STYLE_RULE), 'set-style'),
      loanTag(
        line(`Runs ${rec.runs} · best streak ${rec.bestStreak} of ${LOAN_STREAK} · wins ${rec.totalWins}`),
        'record',
      ),
    );
    const run = rec.run;
    if (!run) {
      loanTake = null;
      const enter = button({
        label: 'Borrow a team',
        variant: 'primary',
        onPress: () =>
          void act(() => {
            enterLoan(g);
          }),
      });
      body.push(row(loanTag(enter, 'enter')));
      return loanTag(panel({ title: `${HORIZON_SPIRE.name}: ${LOAN_LADDER.name}`, body }), 'panel');
    }
    body.push(loanTag(line(`Your loaned team: ${run.entry.map((s) => loanName(g, s)).join(', ')}.`), 'team'));
    if (run.suspended) {
      body.push(line('The team waits for its first battle.'));
      const resume = button({
        label: 'Resume',
        variant: 'primary',
        onPress: () =>
          void act(() => {
            enterLoan(g);
          }),
      });
      body.push(row(loanTag(resume, 'enter')));
      return loanTag(panel({ title: `${HORIZON_SPIRE.name}: ${LOAN_LADDER.name}`, body }), 'panel');
    }
    const opp = loanOpponent(g);
    body.push(
      loanTag(
        line(`Battle ${run.streak + 1} of ${LOAN_STREAK}${opp ? ` · next: ${opp.trainer.name}` : ''}`),
        'next',
      ),
    );
    const offer = loanSwapOffer(g);
    if (offer) {
      if (loanTake && !offer.members.includes(loanTake)) loanTake = null;
      body.push(
        loanTag(
          line(
            loanTake
              ? `Swap in ${loanName(g, loanTake)}: pick the loaned Kindrel to give up.`
              : 'Swap (optional): pick one Kindrel of the team you beat.',
          ),
          'swap',
        ),
      );
      if (!loanTake)
        body.push(
          row(
            ...offer.members.map((m) => {
              const b = loanTag(
                button({
                  label: `Take ${loanName(g, m)}`,
                  onPress: () => {
                    loanTake = m;
                    render();
                  },
                }),
                'take',
              );
              b.dataset.pick = m;
              return b;
            }),
          ),
        );
      else {
        const take = loanTake;
        body.push(
          row(
            ...run.entry.map((s, i) => {
              const issues = loanSwapIssues(g, i, take);
              const why = typeof issues === 'string' ? issues : (issues[0]?.message ?? null);
              const b = loanTag(
                button({
                  label: `Give ${loanName(g, s)}`,
                  disabledReason: why ? 'That would put a family on the team twice.' : null,
                  onPress: () =>
                    void act(() => {
                      swapLoan(g, i, take);
                      say([`${loanName(g, take)} joins your loaned team.`], 'success');
                      loanTake = null;
                    }),
                }),
                'give',
              );
              b.dataset.slot = String(i);
              return b;
            }),
            loanTag(
              button({
                label: 'Cancel',
                onPress: () => {
                  loanTake = null;
                  render();
                },
              }),
              'swap-cancel',
            ),
          ),
        );
      }
    }
    const go = button({
      label: 'Battle',
      variant: 'primary',
      onPress: () =>
        void act(async () => {
          loanTake = null;
          const b = prepareLoanBattle(g);
          const r = reportLoanBattle(g, b, await battle(b));
          say(r.lines, r.completed || r.rewards.length > 0 ? 'success' : 'info');
        }),
    });
    const leave = button({
      label: run.streak === 0 ? 'Leave (keep the team)' : 'Leave (ends the run)',
      onPress: () =>
        void act(() => {
          loanTake = null;
          leaveLoan(g);
        }),
    });
    body.push(row(loanTag(go, 'battle'), loanTag(leave, 'leave')));
    return loanTag(panel({ title: `${HORIZON_SPIRE.name}: ${LOAN_LADDER.name}`, body }), 'panel');
  };

  /** Every venue in one list, each with Open (the whole board). */
  const facilityList = (): HTMLElement =>
    panel({
      title: 'Facilities',
      body: FACILITIES.map((def) => {
        const rec = spireRecord(g, def);
        const open = tag(
          button({
            label: 'Open',
            onPress: () => {
              picked.clear();
              view = `facility:${def.id}`;
              render();
            },
          }),
          'facility-open',
        );
        open.dataset.facility = def.id;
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
          h('span', {}, `${def.name}: best ${rec.bestStreak}${rec.run ? ` · streak ${rec.run.streak}` : ''}`),
          open,
        );
      }),
    });

  // ---- Tournaments ---------------------------------------------------------------------------

  const tournament = (def: TournamentDef): HTMLElement => {
    const rec = tournamentRecord(g, def);
    const body: HTMLElement[] = [
      line(def.blurb),
      line(
        `Cups ${rec.cups} · titles ${rec.titles}${rec.bestFinish !== null ? ` · best finish ${rec.bestFinish}` : ''}`,
        { endgame: 'tournament-record' },
      ),
    ];
    if (rec.cup) {
      const m = tournamentMatch(g, def);
      if (m) body.push(line(`${roundName(m.label)}: ${m.foe}`, { endgame: 'tournament-round' }));
      const go = button({
        label: 'Battle',
        variant: 'primary',
        onPress: () =>
          void act(async () => {
            const b = prepareTournamentBattle(g, def);
            const r = reportTournamentBattle(g, b, await battle(b));
            say(r.lines, r.report.finish === 1 ? 'success' : 'info');
          }),
      });
      const leave = button({
        label: 'Leave (forfeits the cup)',
        onPress: () =>
          void act(() => {
            say(leaveTournament(g, def).lines);
          }),
      });
      body.push(row(tag(go, 'tournament-battle'), tag(leave, 'tournament-leave')));
      return tag(panel({ title: def.name, body }), 'tournament');
    }
    body.push(line(`Pick ${def.entrySize} Kindrels. They fight at level ${def.level}; no legendaries.`));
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
    const enter = button({
      label: 'Enter the cup',
      variant: 'primary',
      disabledReason: tournamentEntryIssue(g, uids, def),
      onPress: () =>
        void act(() => {
          enterTournament(g, uids, def);
          picked.clear();
        }),
    });
    body.push(row(tag(enter, 'tournament-enter')));
    return tag(panel({ title: def.name, body }), 'tournament');
  };

  const tournamentList = (): HTMLElement =>
    panel({
      title: 'Tournaments',
      body: TOURNAMENTS.map((def) => {
        const rec = tournamentRecord(g, def);
        const open = tag(
          button({
            label: 'Open',
            onPress: () => {
              picked.clear();
              view = `tournament:${def.id}`;
              render();
            },
          }),
          'tournament-open',
        );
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
          h('span', {}, `${def.name}: titles ${rec.titles}${rec.cup ? ' · cup under way' : ''}`),
          open,
        );
      }),
    });

  // ---- Grandmaster trials ------------------------------------------------------------------

  const trials = (): HTMLElement => {
    const board = trialBoard(g);
    const body: HTMLElement[] = [
      line(`Cleared ${board.filter((t) => t.cleared).length} of ${board.length}.`, {
        endgame: 'trials-count',
      }),
    ];
    for (const t of board) {
      const play = button({
        label: t.cleared ? 'Replay' : 'Play',
        variant: t.cleared ? 'secondary' : 'primary',
        disabledReason: t.open ? null : 'Clear the trial before it first.',
        onPress: () =>
          void act(async () => {
            const b = prepareTrialBattle(g, t.def.id);
            const r = reportTrialBattle(g, b, await battle(b));
            say(r.lines, r.verdict.cleared ? 'success' : 'warn');
          }),
      });
      play.dataset.endgame = 'trial-play';
      play.dataset.trial = t.def.id;
      const item = h(
        'div',
        { style: { margin: '6px 0' }, dataset: { endgame: 'trial', trial: t.def.id } },
        h('strong', {}, `${t.def.name}${t.cleared ? ' (cleared)' : ''}`),
        line(t.def.brief),
        ...(t.hint ? [line(`Hint: ${t.def.hint}`, { endgame: 'trial-hint' })] : []),
        row(play),
      );
      body.push(item);
    }
    return tag(panel({ title: 'Grandmaster trials', body }), 'trials');
  };

  const trialsSummary = (): HTMLElement => {
    const board = trialBoard(g);
    const open = tag(
      button({
        label: 'Open',
        onPress: () => {
          view = 'trials';
          render();
        },
      }),
      'trials-open',
    );
    return panel({
      title: 'Grandmaster trials',
      body: [line(`Cleared ${board.filter((t) => t.cleared).length} of ${board.length}.`), row(open)],
    });
  };

  const section = (f: () => HTMLElement): HTMLElement => {
    try {
      return f();
    } catch (e) {
      return panel({ body: [lockNotice(e instanceof Error ? e.message : String(e))] });
    }
  };

  /** Back to the whole board (only when it was opened whole). */
  const back = (): HTMLElement[] =>
    opened === 'all'
      ? [
          row(
            tag(
              button({
                label: 'Back to the board',
                onPress: () => {
                  view = 'all';
                  render();
                },
              }),
              'back',
            ),
          ),
        ]
      : [];

  function render(): void {
    const fac = sectionFacility(view);
    const cup = sectionTournament(view);
    if (fac)
      body.replaceChildren(
        ...back(),
        section(() => facility(fac)),
        ...(fac.id === LOAN_HOST_ID ? [section(loanPanel)] : []),
      );
    else if (cup)
      body.replaceChildren(
        ...back(),
        section(() => tournament(cup)),
      );
    else if (view === 'arena') body.replaceChildren(section(arena));
    else if (view === 'expeditions') body.replaceChildren(section(expeditions));
    else if (view === 'trials') body.replaceChildren(...back(), section(trials));
    else
      body.replaceChildren(
        section(arena),
        section(expeditions),
        section(() => facility(HORIZON_SPIRE)),
        section(loanPanel),
        section(facilityList),
        section(tournamentList),
        section(trialsSummary),
      );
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
