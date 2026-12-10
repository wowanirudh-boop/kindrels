/** Pieces shared by the screens: region marks, Kindrel cards, lock banners and stat rows. */
import type { ContentDb } from '../../../contracts/content';
import type { Kindrel } from '../../../contracts/kindrel';
import type { LockReason } from '../../../contracts/ui';
import { formOf, maxHpOf } from '../../../engine/progression/kindrel';
import { bar, focusable, h, lockNotice, regionAccent, statusChip } from '../kit';
import { typeChip } from '../types';
import { formPortrait } from './art';
import { kindrelName } from './model';
import { type StringKey, st } from './strings';

/**
 * A region's mark: its accent and the region's short name ("Tidewater", "Sky Shelf"); UX1
 * replaced the two-letter code, which players read as jargon.
 */
export function regionMark(regionId: string): HTMLElement {
  const a = regionAccent(regionId);
  const name = st(`region.${regionId}` as StringKey);
  return h(
    'span',
    {
      class: 'kr-region-mark',
      style: { background: a.accent, color: a.accentInk },
      title: st('region.caughtIn', { region: name }),
      dataset: { region: regionId },
    },
    h('span', { 'aria-hidden': 'true' }, name.replace(/ (Delta|Highlands|Desert|Isles|Ruins)$/, '')),
    h('span', { class: 'kr-sr' }, st('region.caughtIn', { region: name })),
  );
}

/** The lock banner at the top of an edit screen; locked controls stay visible and disabled. */
export function lockBanner(lock: LockReason | null): HTMLElement | null {
  if (!lock) return null;
  const el = lockNotice(lock.text);
  el.dataset.lock = lock.code;
  return el;
}

export interface KindrelCardOptions {
  /** Shown dimmed with this reason (hall eligibility). */
  dimReason?: string | null;
  onPress?: () => void;
  /** Extra controls under the card text. */
  extra?: Node[];
  /** EP-ready dot: the Kindrel can evolve now. */
  ready?: boolean;
  /** The party lead: sent out first in every battle (track FIX-GUIDANCE). */
  lead?: boolean;
  key?: string;
}

/** A team or storage card: portrait, name, level, HP, status, region of capture, ready dot. */
export function kindrelCard(k: Kindrel, db: ContentDb, o: KindrelCardOptions = {}): HTMLElement {
  const form = formOf(db, k.formId);
  const name = kindrelName(k, db);
  const maxHp = Math.max(1, maxHpOf(form, k.level));
  const main = h(
    'button',
    {
      type: 'button',
      class: 'kr-tcard__main',
      'aria-label': st('team.cardLabel', { name, level: k.level }),
      dataset: o.key ? { key: o.key } : {},
    },
    formPortrait(k.formId, { name, types: form.types, sizeDp: 64 }),
    h(
      'span',
      { class: 'kr-tcard__text' },
      h(
        'span',
        { class: 'kr-tcard__name' },
        h('span', { class: 'kr-tcard__title' }, name),
        h('span', { class: 'kr-tcard__lv' }, st('kindrel.level', { level: k.level })),
        o.lead
          ? h(
              'span',
              { class: 'kr-ready-dot kr-lead', title: st('team.leadTitle'), dataset: { lead: '1' } },
              st('team.lead'),
            )
          : null,
        o.ready ? h('span', { class: 'kr-ready-dot', title: st('team.ready') }, st('team.readyShort')) : null,
      ),
      h('span', { class: 'kr-tcard__types' }, ...form.types.map((t) => typeChip(t, { size: 'full' }))),
    ),
  );
  if (o.onPress) main.addEventListener('click', () => o.onPress?.());
  focusable(main);
  const status =
    k.hp <= 0
      ? h('span', { class: 'kr-chip kr-fainted' }, st('team.fainted'))
      : k.status
        ? statusChip(k.status)
        : null;
  return h(
    'div',
    {
      class: 'kr-tcard',
      dataset: { uid: k.uid, dim: o.dimReason ? '1' : '0' },
      'aria-disabled': o.dimReason ? 'true' : undefined,
    },
    main,
    h(
      'div',
      { class: 'kr-tcard__meta' },
      regionMark(k.capture.regionId),
      status,
      bar({ kind: 'hp', value: Math.max(0, k.hp), max: maxHp, numbers: true }),
    ),
    o.dimReason ? h('span', { class: 'kr-reason' }, o.dimReason) : null,
    o.extra?.length ? h('div', { class: 'kr-tcard__extra' }, ...o.extra) : null,
  );
}

/** An empty team slot. */
export function emptySlot(index: number): HTMLElement {
  return h('div', { class: 'kr-tcard kr-tcard--empty', dataset: { slot: String(index) } }, st('team.empty'));
}

/** A two-column list of label and value. */
export function facts(rows: readonly (readonly [string, Node | string])[]): HTMLElement {
  return h('dl', { class: 'kr-facts' }, ...rows.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
}

/** A heading inside a panel. */
export const subhead = (text: string): HTMLElement => h('h3', { class: 'kr-subhead' }, text);
