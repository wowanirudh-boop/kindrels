/**
 * The kit gallery (`?scene=gallery`): every kit component on one page, reachable with the
 * keyboard, the gamepad and touch. The screenshot and reachability checks run against it
 * (tests/e2e/gallery.spec.ts).
 */
import { TYPE_IDS } from '../../../../contracts/ids';
import type { InputAction } from '../../../../contracts/input';
import { MAJOR_STATUS_IDS } from '../../../../contracts/statuses';
import { getInput } from '../../../../platform/input';
import { getViewport } from '../../../../platform/viewport';
import { t } from '../../strings';
import { typeChip } from '../../types/chip';
import { button, holdButton, iconButton, segmented, slider, stepper, toggle } from '../controls';
import {
  bar,
  expertiseBadge,
  type KindrelPreview,
  keyHint,
  kindrelPicker,
  kindrelPortrait,
  lockNotice,
  pips,
  stageBadge,
  statusChip,
} from '../display';
import { h } from '../dom';
import { domLayer } from '../focusDom';
import { ICONS } from '../icons';
import { textInput } from '../keyboard';
import { createKit, type Kit } from '../kit';
import { grid, panel, screen, tabs, virtualList } from '../layout';
import { confirmDialog, infoSheet, openDialog, textBox, toast, tooltip } from '../overlays';
import { type TouchControls, touchControls } from '../touch';

/** Placeholder Kindrels (flat art) until the creature pilot lands. */
const SAMPLE: KindrelPreview[] = [
  { uid: 'k1', name: 'Reedling', level: 12, types: ['grass', 'water'] },
  { uid: 'k2', name: 'Cindertail', level: 14, types: ['fire'] },
  { uid: 'k3', name: 'Gloomwisp', level: 9, types: ['ghost', 'dark'] },
  { uid: 'k4', name: 'Stoneback', level: 21, types: ['rock', 'terra'] },
];

const ROW =
  (cls = 'kr-row') =>
  (...c: Node[]) =>
    h('div', { class: cls }, ...c);
const row = ROW();

export interface Gallery {
  kit: Kit;
  dispose(): void;
}

export function mountGallery(host: HTMLElement): Gallery {
  const root = h('div', {
    class: 'kr-gallery',
    style: { position: 'fixed', inset: '0', overflow: 'auto', 'z-index': '5' },
  });
  host.append(root);
  const kit = createKit(root, getInput(), getViewport());
  const say = (text: string) => toast(kit, text, 'success');

  const look = panel({
    title: t('gallery.look'),
    body: [
      segmented({
        label: t('gallery.textSize'),
        options: [
          { value: 1, label: t('format.percent', { n: 100 }) },
          { value: 1.25, label: t('format.percent', { n: 125 }) },
          { value: 1.5, label: t('format.percent', { n: 150 }) },
        ] as const,
        value: kit.look().textScale,
        onChange: (v) => kit.setLook({ textScale: v }),
      }),
      toggle({
        label: t('gallery.highContrast'),
        value: false,
        onChange: (v) => kit.setLook({ highContrast: v }),
      }),
      segmented({
        label: t('gallery.motion'),
        options: [
          { value: 'full', label: t('gallery.motion.full') },
          { value: 'reduced', label: t('gallery.motion.reduced') },
          { value: 'minimal', label: t('gallery.motion.minimal') },
        ] as const,
        value: kit.look().motion,
        onChange: (v) => kit.setLook({ motion: v }),
      }),
    ],
  });

  const infoBtn = iconButton({
    icon: ICONS.info,
    label: t('gallery.info'),
    onPress: () => say(t('gallery.pressed')),
  });
  tooltip(kit, infoBtn, t('gallery.tooltip'));
  const buttons = panel({
    title: t('gallery.buttons'),
    body: [
      row(
        button({ label: t('gallery.primary'), variant: 'primary', onPress: () => say(t('gallery.pressed')) }),
        button({ label: t('gallery.secondary'), onPress: () => say(t('gallery.pressed')) }),
        button({ label: t('gallery.ghost'), variant: 'ghost', onPress: () => say(t('gallery.pressed')) }),
      ),
      row(
        button({
          label: t('gallery.evolve'),
          disabledReason: t('reason.needs', { thing: t('gallery.thing.ep') }),
        }),
        infoBtn,
        iconButton({
          icon: ICONS.menu,
          label: t('touch.button.menu'),
          onPress: () => say(t('gallery.pressed')),
        }),
        iconButton({
          icon: ICONS.edit,
          label: t('gallery.rename'),
          disabledReason: t('reason.lockedDuring', { thing: t('gallery.thing.championship') }),
        }),
      ),
    ],
  });

  const fields = panel({
    title: t('gallery.fields'),
    body: [
      toggle({ label: t('gallery.alwaysDay'), value: true }),
      segmented<1 | 2 | 'skip'>({
        label: t('gallery.battleSpeed'),
        options: [
          { value: 1, label: t('format.times', { n: 1 }) },
          { value: 2, label: t('format.times', { n: 2 }) },
          { value: 'skip', label: t('gallery.skip') },
        ],
        value: 1,
      }),
      slider({ label: t('gallery.music'), min: 0, max: 100, step: 5, value: 70 }),
      slider({
        label: t('gallery.sfx'),
        min: 0,
        max: 100,
        value: 40,
        disabledReason: t('reason.lockedDuring', { thing: t('gallery.thing.battle') }),
      }),
      stepper({ label: t('gallery.quantity'), min: 1, max: 99, value: 3 }),
      textInput(kit, { label: t('gallery.nickname'), value: 'Reedling', maxLength: 12 }),
      holdButton(kit, { label: t('gallery.release'), onConfirm: () => say(t('gallery.released')) }),
    ],
  });

  const listPanel = panel({
    title: t('gallery.lists'),
    body: [
      tabs({
        label: t('gallery.lists'),
        tabs: [
          {
            id: 'one',
            label: t('gallery.tab.expedition'),
            render: () => h('p', {}, t('gallery.tab.expeditionBody')),
          },
          {
            id: 'two',
            label: t('gallery.tab.championship'),
            render: () => h('p', {}, t('gallery.tab.championshipBody')),
          },
          {
            id: 'three',
            label: t('gallery.tab.locked'),
            render: () => h('p', {}),
            disabledReason: t('reason.needs', { thing: t('gallery.thing.badge') }),
          },
        ],
      }),
      virtualList(kit, {
        label: t('gallery.catalog'),
        count: 800,
        rowDp: 44,
        heightDp: 220,
        render: (i) => {
          const ty = TYPE_IDS[i % TYPE_IDS.length] ?? 'normal';
          return h('span', { class: 'kr-row' }, typeChip(ty), t('gallery.catalogRow', { n: i + 1 }));
        },
        onSelect: (i) => say(t('gallery.catalogRow', { n: i + 1 })),
      }),
    ],
  });

  const chips = panel({
    title: t('gallery.chips'),
    body: [
      h('div', { class: 'kr-row' }, ...TYPE_IDS.map((ty) => typeChip(ty, { size: 'full' }))),
      row(...[...MAJOR_STATUS_IDS, 'confused' as const].map((s) => statusChip(s))),
      row(
        stageBadge('atk', 2),
        stageBadge('spe', -1),
        stageBadge('accuracy', -6),
        expertiseBadge('fire', 42),
      ),
    ],
  });

  const bars = panel({
    title: t('gallery.bars'),
    body: [
      bar({ kind: 'hp', value: 96, max: 120, ghost: 70, numbers: true }),
      bar({ kind: 'hp', value: 50, max: 120, numbers: true }),
      bar({ kind: 'hp', value: 18, max: 120, numbers: true }),
      bar({ kind: 'hp', value: 30, max: 120 }),
      bar({ kind: 'stamina', value: 40, max: 60, numbers: true }),
      bar({ kind: 'xp', value: 12400, max: 20000, ghost: 15000, numbers: true }),
      bar({ kind: 'ep', value: 84, max: 120, numbers: true }),
      bar({ kind: 'expertise', value: 42, max: 100, numbers: true }),
      row(
        pips({ kind: 'cp', filled: 3, total: 5 }),
        pips({ kind: 'mastery', filled: 2, total: 4 }),
        pips({ kind: 'party', filled: 6, total: 8 }),
      ),
    ],
  });

  const hintActions: Array<[InputAction, string]> = [
    ['confirm', t('kit.confirm')],
    ['cancel', t('kit.back')],
    ['menu', t('touch.button.menu')],
    ['info', t('gallery.info')],
    ['run', t('touch.run')],
    ['tabNext', t('gallery.nextTab')],
  ];
  const hints = panel({
    title: t('gallery.hints'),
    body: [
      row(...hintActions.map(([a, label]) => keyHint(kit, a, label))),
      lockNotice(t('reason.lockedDuring', { thing: t('gallery.thing.championship') })),
    ],
  });

  const kindrels = panel({
    title: t('gallery.kindrels'),
    body: [
      row(...SAMPLE.map((k) => kindrelPortrait(k, 72))),
      kindrelPicker({
        entries: SAMPLE,
        filter: (uid) => (uid === 'k3' ? t('gallery.caughtOutside') : null),
        onPick: (uid) => say(t('gallery.picked', { name: SAMPLE.find((k) => k.uid === uid)?.name ?? uid })),
      }),
    ],
  });

  const overlays = panel({
    title: t('gallery.overlays'),
    body: [
      row(
        button({
          label: t('gallery.openDialog'),
          onPress: () => {
            const d = openDialog(kit, {
              title: t('gallery.dialogTitle'),
              body: h('p', {}, t('gallery.dialogBody')),
              actions: [
                { label: t('kit.cancel'), onPress: () => d.close() },
                { label: t('kit.confirm'), variant: 'primary', onPress: () => d.close() },
              ],
              onCancel: () => d.close(),
            });
          },
        }),
        button({
          label: t('gallery.openConfirm'),
          onPress: async () => {
            const ok = await confirmDialog(kit, {
              title: t('gallery.confirmTitle'),
              body: t('gallery.confirmBody'),
            });
            say(ok ? t('kit.confirm') : t('kit.cancel'));
          },
        }),
        button({
          label: t('gallery.openHold'),
          onPress: async () => {
            const ok = await confirmDialog(kit, {
              title: t('gallery.releaseTitle'),
              body: t('gallery.releaseBody'),
              hold: true,
              confirmLabel: t('gallery.release'),
            });
            if (ok) say(t('gallery.released'));
          },
        }),
        button({
          label: t('gallery.openSheet'),
          onPress: () =>
            void infoSheet(kit, {
              title: t('gallery.sheetTitle'),
              body: h('div', {}, row(typeChip('fire', { size: 'full' })), h('p', {}, t('gallery.sheetBody'))),
            }),
        }),
        button({ label: t('gallery.openToast'), onPress: () => toast(kit, t('gallery.saved'), 'success') }),
        button({
          label: t('gallery.openText'),
          onPress: async () => {
            const choice = await textBox(kit, {
              lines: [
                { speaker: t('gallery.speaker'), text: t('gallery.line1') },
                {
                  speaker: t('gallery.speaker'),
                  text: t('gallery.line2'),
                  choices: [t('gallery.yes'), t('gallery.no')],
                },
              ],
            });
            if (choice !== null) say(choice === 0 ? t('gallery.yes') : t('gallery.no'));
          },
        }),
      ),
    ],
  });

  // Touch controls, inline, with a live readout of what they hold.
  const readout = h('p', { class: 'kr-touch-readout', 'aria-live': 'off' });
  const touchHost = h('div', {});
  let touch: TouchControls | null = null;
  const mountTouch = (layout: 'stick' | 'dpad', leftHanded: boolean) => {
    touch?.dispose();
    touch = touchControls(kit, { layout, leftHanded, inline: true });
    touchHost.replaceChildren(touch.el);
  };
  let touchLayout: 'stick' | 'dpad' = 'stick';
  let leftHanded = false;
  mountTouch(touchLayout, leftHanded);
  const touchPanel = panel({
    title: t('gallery.touch'),
    body: [
      segmented({
        label: t('gallery.touchLayout'),
        options: [
          { value: 'stick', label: t('gallery.stick') },
          { value: 'dpad', label: t('gallery.dpad') },
        ] as const,
        value: touchLayout,
        onChange: (v) => {
          touchLayout = v;
          mountTouch(touchLayout, leftHanded);
        },
      }),
      toggle({
        label: t('gallery.leftHanded'),
        value: false,
        onChange: (v) => {
          leftHanded = v;
          mountTouch(touchLayout, leftHanded);
        },
      }),
      touchHost,
      readout,
    ],
  });
  const win = root.ownerDocument.defaultView as Window;
  let frame = 0;
  const actions: InputAction[] = ['up', 'down', 'left', 'right', 'confirm', 'cancel', 'menu', 'run'];
  const tick = () => {
    const v = kit.input.stickVector();
    const held = actions.filter((a) => kit.input.held(a)).join(' ');
    readout.textContent = t('gallery.readout', {
      x: v.x.toFixed(2),
      y: v.y.toFixed(2),
      held: held || '–',
      device: kit.input.lastDevice(),
    });
    frame = win.requestAnimationFrame(tick);
  };
  tick();

  const page = screen({
    title: t('gallery.title'),
    onBack: () => say(t('kit.back')),
    actions: [keyHint(kit, 'confirm', t('kit.confirm')), keyHint(kit, 'cancel', t('kit.back'))],
    body: [grid([look, buttons, fields, listPanel, chips, bars, hints, kindrels, overlays, touchPanel], 340)],
  });
  root.insertBefore(page, kit.overlay);
  const layer = domLayer(kit.focus, page, { name: 'gallery', onCancel: () => say(t('kit.back')) });

  return {
    kit,
    dispose: () => {
      win.cancelAnimationFrame(frame);
      touch?.dispose();
      layer.pop();
      kit.dispose();
      root.remove();
    },
  };
}
