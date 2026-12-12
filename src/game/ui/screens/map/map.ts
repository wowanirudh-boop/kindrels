/**
 * The Map screen (track T26; ui-ux §3.5, UI-5): a region's areas as a schematic built from
 * region data (towns, routes, halls, landmarks, underground areas and the championship venue),
 * lines between areas that connect, the player's position, visited and unvisited areas, and the
 * link to the University hub. A world view lists the eight regions; advanced regions that are not
 * open yet read "After the five expeditions"; standard regions not booked yet say to book them at
 * the travel desk. Selecting an area shows its facts. Fast travel (track UX-W3): with `travel`
 * given, a town of the player's region whose mending house they have entered is marked Travel,
 * and selecting it asks "Travel here?"; Yes closes the Map and the game moves the player.
 * Crossing regions stays with the travel desk.
 *
 * Unvisited areas show their kind only ("Unexplored route"), as unseen Catalog entries hide
 * their names. Opened from the pause menu, or with `?scene=shell&screen=map` on a fixture
 * (`&region=<id>`, `&area=<id>`, `&visited=all|none`, `&open=all`, `&travel=1`: visited towns
 * accept travel, and Yes shows a toast).
 */
import type { RegionId } from '../../../../contracts/ids';
import type { RegionDef } from '../../../../contracts/world';
import { button, h, focusable as kitFocusable, openDialog, screen } from '../../kit';
import { regionName, tr } from '../catalog/strings';
import { ensureT26Styles } from '../catalog/styles';
import type { ScreenCtx, ScreenFactory, ScreenView } from '../host';
import { facts, subhead } from '../widgets';
import {
  HUB_NODE,
  type MapNode,
  type MapQuestPin,
  type MapWorld,
  type RegionLayout,
  regionAccess,
  regionLayout,
  resolveMapNodeId,
  visitedCount,
} from './model';
import { type MapArea, orderedRegions, worldData } from './regions';

export type { MapWorld } from './model';

export interface MapParams {
  world?: MapWorld;
  regionId?: RegionId;
  query?: Record<string, string>;
}

/** Fast travel from the Map (track UX-W3); the game owns the rule and the move. */
export interface MapTravel {
  /** Whether the player may travel to `areaId` now; when not, a line saying why (or null). */
  check(areaId: string): { ok: true } | { ok: false; reason: string | null };
  /** Travels there. The Map closes itself right after. */
  go(areaId: string): void;
}

export interface MapDeps {
  /** The player's live position and progress; null when not in the world. */
  world?: () => MapWorld | null;
  travel?: MapTravel;
}

interface MapState {
  world?: MapWorld;
  travel?: MapTravel;
  mode?: 'region' | 'world';
  regionId?: RegionId;
}

/** A fixture world: the region's first half visited (by layout order), the player at its town. */
export function mapFixture(q: Record<string, string>): { world: MapWorld; regionId: RegionId } {
  const data = worldData();
  const regions = orderedRegions(data.regions);
  const region = (data.regions.get(q.region as RegionId) ?? regions[0]) as RegionDef | undefined;
  const regionId = (region?.id ?? 'tidewater') as RegionId;
  const layout = region ? regionLayout(region, data.areas) : null;
  const areaIds = layout?.nodes.flatMap((n) => (n.area ? [n.id] : [])) ?? [];
  const visited =
    q.visited === 'all'
      ? areaIds
      : q.visited === 'none'
        ? []
        : areaIds.slice(0, Math.ceil(areaIds.length / 2));
  const here = q.area && data.areas.has(q.area) ? q.area : (region?.hubArea ?? null);
  const status: MapWorld['regionStatus'] = {};
  for (const r of regions)
    status[r.id] =
      r.id === regionId ? 'active' : q.open === 'all' || r.tier === 'standard' ? 'available' : 'locked';
  const hallNode = layout?.nodes.find((n) => n.area?.kind === 'hall');
  const townNode = layout?.nodes.find((n) => n.area?.kind === 'town' && n.id !== here);
  return {
    regionId,
    world: {
      areaId: here,
      visited: here ? [...new Set([...visited, here])] : visited,
      regionStatus: status,
      ...(hallNode?.area
        ? { goal: { text: `Win the crest at ${hallNode.area.name}.`, areaId: hallNode.id } }
        : {}),
      ...(townNode?.area
        ? {
            quests: [
              {
                id: 'fixture-quest',
                title: `Errand in ${townNode.area.name}`,
                step: `Speak with the elder in ${townNode.area.name}.`,
                areaId: townNode.id,
              },
            ],
          }
        : {}),
    },
  };
}

/** The fixture's travel: any visited town but the current one; Yes shows a toast. */
function fixtureTravel(ctx: ScreenCtx, world: MapWorld): MapTravel {
  const data = worldData();
  return {
    check: (id) =>
      data.areas.get(id)?.kind === 'town' && world.visited.includes(id) && world.areaId !== id
        ? { ok: true }
        : { ok: false, reason: null },
    go: (id) => ctx.host.toast(data.areas.get(id)?.name ?? id),
  };
}

function kindLabel(area: MapArea | null): string {
  return area ? tr(`map.kind.${area.kind}`) : tr('map.kind.hub');
}

export function mapScreen(deps: MapDeps = {}): ScreenFactory {
  return (ctx: ScreenCtx): ScreenView => {
    ensureT26Styles(ctx.kit.root.ownerDocument);
    const s = ctx.state as MapState;
    const p = (ctx.params ?? {}) as MapParams;
    const data = worldData();
    if (!s.world) {
      if (p.world) s.world = p.world;
      else if (p.query?.screen === 'map') {
        const fx = mapFixture(p.query);
        s.world = fx.world;
        s.regionId = fx.regionId;
        if (p.query.travel === '1') s.travel = fixtureTravel(ctx, fx.world);
      } else s.world = deps.world?.() ?? { areaId: null, visited: [] };
    }
    const world = s.world;
    s.travel ??= deps.travel;
    if (!s.regionId) {
      const here = world.areaId ? data.areas.get(world.areaId) : undefined;
      const fromArea = here && here.regionId !== 'hub' ? (here.regionId as RegionId) : undefined;
      s.regionId = p.regionId ?? fromArea ?? orderedRegions(data.regions)[0]?.id;
      // From the hub, or anywhere outside a region, the Map opens on the world view.
      s.mode ??= fromArea || p.regionId ? 'region' : 'world';
    }
    s.mode ??= 'region';
    const region = s.regionId ? data.regions.get(s.regionId) : undefined;
    if (s.mode === 'world' || !region) return worldView(ctx, s, world);
    return regionView(ctx, s, world, region);
  };
}

function worldView(ctx: ScreenCtx, s: MapState, world: MapWorld): ScreenView {
  const data = worldData();
  const cards = orderedRegions(data.regions).map((r) => {
    const access = regionAccess(r.id, world);
    const reason = access.open ? null : access.reason === 'five' ? tr('map.locked') : tr('map.lockedOrder');
    const busyElsewhere = Object.values(world.regionStatus ?? {}).includes('active');
    const status = !access.open
      ? tr('map.status.locked')
      : access.status === 'available' && busyElsewhere
        ? tr('map.status.availableLater')
        : tr(`map.status.${access.status}`);
    const b = h(
      'button',
      {
        type: 'button',
        class: 'kr-map-region',
        'aria-disabled': reason ? 'true' : undefined,
        'aria-label': tr('map.regionCard', { region: regionName(r.id), status: reason ?? status }),
        dataset: {
          key: `region-${r.id}`,
          region: r.id,
          open: access.open ? '1' : '0',
          status: access.open ? access.status : 'locked',
        },
        onclick: () => {
          if (reason) return;
          s.regionId = r.id;
          s.mode = 'region';
          ctx.redraw();
        },
      },
      h('span', { class: 'kr-map-region__name' }, regionName(r.id)),
      h('span', { class: 'kr-map-region__status' }, reason ?? status),
    );
    return b;
  });
  const el = screen({
    title: tr('map.title'),
    onBack: () => ctx.close(),
    body: [
      subhead(tr('map.worldTitle')),
      h('div', { class: 'kr-map-regions', dataset: { view: 'world' } }, ...cards),
    ],
  });
  el.classList.add('kr-map');
  el.dataset.view = 'world';
  markFocusable(cards);
  const current = cards.find((c) => c.dataset.region === s.regionId && c.dataset.open === '1') ?? cards[0];
  return { el, ...(current ? { initial: current } : {}) };
}

/** Plain buttons become kit focus stops (the kit's `button` has its own label markup). */
function markFocusable(els: HTMLElement[]): void {
  for (const e of els) kitFocusable(e);
}

function regionView(ctx: ScreenCtx, s: MapState, world: MapWorld, region: RegionDef): ScreenView {
  const data = worldData();
  const layout = regionLayout(region, data.areas);
  const visited = new Set(world.visited);
  const portrait = ctx.kit.root.dataset.krLayout === 'portrait';
  const nodeEls = new Map<string, HTMLElement>();
  const hereNodeId = resolveMapNodeId(layout, world.areaId);
  const goalNodeId = resolveMapNodeId(layout, world.goal?.areaId);
  const questsByNode = new Map<string, MapQuestPin[]>();
  for (const q of world.quests ?? []) {
    const nid = resolveMapNodeId(layout, q.areaId);
    if (!nid) continue;
    const list = questsByNode.get(nid) ?? [];
    list.push(q);
    questsByNode.set(nid, list);
  }
  const isNodeVisited = (n: MapNode): boolean => {
    if (!n.area) return true;
    if (visited.has(n.id)) return true;
    if (n.buildings?.some((b) => visited.has(b.id))) return true;
    return n.area.kind === 'town' && !!s.travel?.check(n.id).ok;
  };

  const infoPane = h('aside', { class: 'kr-map-info', 'aria-live': 'polite' });
  const renderInfo = (n: MapNode) => {
    const a = n.area;
    const been = isNodeVisited(n);
    const isHere = hereNodeId === n.id;
    const isGoal = goalNodeId === n.id;
    const nodeQuests = questsByNode.get(n.id) ?? [];
    const travelCheck = a?.kind === 'town' && s.travel ? s.travel.check(n.id) : null;
    const title = !a ? tr('map.hubLink') : been ? a.name : tr('map.unexplored', { kind: kindLabel(a) });
    const knownHab = new Set(world.habitats ?? []);
    const habitatList = (a?.habitats ?? [])
      .map((id) => data.habitats.get(id))
      .filter((x): x is NonNullable<typeof x> => !!x && (been || knownHab.has(x.id)));
    const questBlock =
      isGoal || nodeQuests.length
        ? h(
            'div',
            { class: 'kr-map-info__quests' },
            isGoal && world.goal
              ? h(
                  'p',
                  { class: 'kr-map-info__quest kr-map-info__quest--goal' },
                  h('span', { class: 'kr-map-qpin kr-map-qpin--goal', 'aria-hidden': 'true' }, '★'),
                  h('span', {}, world.goal.text),
                )
              : null,
            ...nodeQuests.map((q) =>
              h(
                'p',
                { class: 'kr-map-info__quest' },
                h('span', { class: 'kr-map-qpin', 'aria-hidden': 'true' }, '!'),
                h('span', {}, h('strong', {}, q.title), q.step ? ` — ${q.step}` : ''),
              ),
            ),
          )
        : null;
    const buildingsBlock =
      been && n.buildings?.length
        ? h(
            'p',
            { class: 'kr-map-info__sub' },
            h('strong', {}, 'Places: '),
            n.buildings.map((b) => b.name).join(', '),
          )
        : null;
    const habBlock =
      a && habitatList.length
        ? h(
            'p',
            { class: 'kr-map-info__sub' },
            h('strong', {}, `${tr('map.habitats')}: `),
            habitatList.map((x) => `${x.biome} (${tr(`method.${x.method}`)})`).join(', '),
          )
        : null;
    const travelBtn = travelCheck?.ok
      ? button({
          label: tr('map.travelYes'),
          variant: 'primary',
          onPress: () => areaSheet(ctx, n, layout, world, s.travel, questsByNode, goalNodeId),
        })
      : null;
    infoPane.replaceChildren(
      h(
        'div',
        { class: 'kr-map-info__head' },
        h('h3', { class: 'kr-map-info__name' }, title),
        h('span', { class: 'kr-map-info__kind', dataset: { kind: a?.kind ?? 'hub' } }, kindLabel(a)),
      ),
      h(
        'p',
        { class: 'kr-map-info__state' },
        isHere ? tr('map.you') : been ? tr('map.visited') : tr('map.unvisited'),
        a?.climate && been ? ` · ${tr(`climate.${a.climate}`)}` : '',
      ),
      questBlock ?? h('span', { hidden: true }),
      buildingsBlock ?? h('span', { hidden: true }),
      habBlock ?? h('span', { hidden: true }),
      travelBtn ?? h('span', { hidden: true }),
      h(
        'p',
        { class: 'kr-map-info__legend' },
        '★ Objective · ! Active quest · Red pin = You · Select a place for details',
      ),
    );
  };

  // Center each column vertically so the region reads as an organic map rather than a top-left spreadsheet.
  const rowsInCol = new Map<number, number>();
  for (const n of layout.nodes) rowsInCol.set(n.col, (rowsInCol.get(n.col) ?? 0) + 1);
  const posOf = (n: MapNode): { left: string; top: string } => {
    const colCount = Math.max(1, layout.cols);
    const inCol = rowsInCol.get(n.col) ?? 1;
    const u = colCount === 1 ? 0.5 : n.col / (colCount - 1);
    const v = inCol === 1 ? 0.5 : (n.row + 0.5) / inCol;
    const xPct = portrait ? 10 + v * 80 : 8 + u * 84;
    const yPct = portrait ? 8 + u * 84 : 12 + v * 76;
    return { left: `${xPct.toFixed(2)}%`, top: `${yPct.toFixed(2)}%` };
  };

  const nodeButton = (n: MapNode): HTMLElement => {
    const a = n.area;
    const isHub = !a;
    const kind = a?.kind ?? 'hub';
    const travel = !!a && a.kind === 'town' && !!s.travel?.check(n.id).ok;
    const been = isNodeVisited(n);
    const here = !!a && hereNodeId === n.id;
    const isGoal = goalNodeId === n.id;
    const nodeQuests = questsByNode.get(n.id) ?? [];
    const hasQuest = nodeQuests.length > 0;
    const name = isHub ? tr('map.hubLink') : been ? a.name : tr('map.unexplored', { kind: kindLabel(a) });
    const state = here ? tr('map.you') : been ? tr('map.visited') : tr('map.unvisited');
    // MVP TownMapScene style: only Towns, Halls, Venues, and Hub show short floating labels;
    // routes stay clean unmarked dots (details appear in the side info panel on focus/hover).
    const showLabel = kind !== 'route' && (been || kind === 'town' || kind === 'hall');
    const shortLabel = isHub ? 'University' : been ? a.name : '???';
    const pos = posOf(n);
    const el = h(
      'button',
      {
        type: 'button',
        class: 'kr-map-node',
        'aria-label': `${tr('map.areaLabel', { name, kind: kindLabel(a), state })}${travel ? `, ${tr('map.travelBadge')}` : ''}${isGoal ? ', Active objective' : ''}${hasQuest ? `, ${nodeQuests.length} active quest` : ''}`,
        style: { left: pos.left, top: pos.top },
        dataset: {
          key: `area-${n.id}`,
          area: n.id,
          kind,
          visited: been ? '1' : '0',
          here: here ? '1' : '0',
          travel: travel ? '1' : '0',
          goal: isGoal ? '1' : '0',
          quest: hasQuest ? '1' : '0',
        },
        onfocus: () => renderInfo(n),
        onmouseenter: () => renderInfo(n),
        onclick: () => {
          renderInfo(n);
          areaSheet(ctx, n, layout, world, s.travel, questsByNode, goalNodeId);
        },
      },
      h(
        'span',
        { class: 'kr-map-dot', 'aria-hidden': 'true' },
        !been && kind !== 'route' ? '?' : travel ? h('span', { class: 'kr-map-cross' }) : null,
      ),
      showLabel ? h('span', { class: 'kr-map-lbl', 'aria-hidden': 'true' }, shortLabel) : null,
      here ? h('span', { class: 'kr-map-here', 'aria-hidden': 'true' }) : null,
      isGoal || hasQuest
        ? h(
            'span',
            { class: 'kr-map-pins', 'aria-hidden': 'true' },
            isGoal
              ? h('span', { class: 'kr-map-pin kr-map-pin--goal', title: world.goal?.text ?? '' }, '★')
              : null,
            hasQuest
              ? h('span', { class: 'kr-map-pin kr-map-pin--quest', title: nodeQuests[0]?.title ?? '' }, '!')
              : null,
          )
        : null,
    );
    nodeEls.set(n.id, el);
    return el;
  };
  const nodes = layout.nodes.map(nodeButton);
  markFocusable(nodes);
  const svgNs = 'http://www.w3.org/2000/svg';
  const doc = ctx.kit.root.ownerDocument;
  const svg = doc.createElementNS(svgNs, 'svg');
  svg.setAttribute('class', 'kr-map-lines');
  svg.setAttribute('aria-hidden', 'true');
  const minW = (portrait ? layout.rows : layout.cols) * 76;
  const minH = (portrait ? layout.cols : layout.rows) * 72;
  const grid = h(
    'div',
    {
      class: 'kr-map-grid',
      style: {
        'min-width': `calc(var(--kr-dp) * ${minW})`,
        'min-height': `calc(var(--kr-dp) * ${minH})`,
      },
      dataset: { cols: String(layout.cols), rows: String(layout.rows), edges: String(layout.edges.length) },
    },
    ...nodes,
  );
  grid.prepend(svg);
  const scroller = h('div', { class: 'kr-map-scroll', dataset: { region: region.id, scroll: '1' } }, grid);
  const stage = h('div', { class: 'kr-map-stage' }, scroller, infoPane);

  let lastW = -1;
  let lastH = -1;
  const drawLines = () => {
    const w = grid.clientWidth || grid.scrollWidth;
    const hPx = grid.clientHeight || grid.scrollHeight;
    if (w <= 0 || hPx <= 0 || (w === lastW && hPx === lastH)) return;
    lastW = w;
    lastH = hPx;
    svg.setAttribute('viewBox', `0 0 ${w} ${hPx}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    const casings: SVGElement[] = [];
    const lines: SVGElement[] = [];
    for (const [a, b] of layout.edges) {
      const ea = nodeEls.get(a);
      const eb = nodeEls.get(b);
      if (!ea || !eb) continue;
      // `.kr-map-node` is centered via `transform: translate(-50%, -50%)`, so offsetLeft/offsetTop is its center.
      const x1 = ea.offsetLeft;
      const y1 = ea.offsetTop;
      const x2 = eb.offsetLeft;
      const y2 = eb.offsetTop;
      const known = (a === HUB_NODE || visited.has(a)) && (b === HUB_NODE || visited.has(b));
      // Outer road casing (path) + inner road line (line) for MVP double-stroked roads.
      const casing = doc.createElementNS(svgNs, 'path');
      casing.setAttribute('d', `M${x1} ${y1}L${x2} ${y2}`);
      casing.setAttribute('class', 'kr-map-road-casing');
      casing.setAttribute('data-known', known ? '1' : '0');
      casings.push(casing);
      const l = doc.createElementNS(svgNs, 'line');
      l.setAttribute('x1', String(x1));
      l.setAttribute('y1', String(y1));
      l.setAttribute('x2', String(x2));
      l.setAttribute('y2', String(y2));
      l.setAttribute('data-known', known ? '1' : '0');
      lines.push(l);
    }
    svg.replaceChildren(...casings, ...lines);
  };

  const counts = visitedCount(layout, world);
  const hereNode = layout.nodes.find((n) => n.id === hereNodeId) ?? layout.nodes[0];
  if (hereNode) renderInfo(hereNode);
  const hereArea = hereNode?.area;
  const regionsBtn = button({
    label: tr('map.world'),
    variant: 'secondary',
    onPress: () => {
      s.mode = 'world';
      ctx.redraw();
    },
  });
  regionsBtn.dataset.key = 'regions';
  const goalStrip = world.goal
    ? h(
        'div',
        { class: 'kr-map-goal', dataset: { area: goalNodeId ?? '' } },
        h('span', { class: 'kr-map-qpin kr-map-qpin--goal', 'aria-hidden': 'true' }, '★'),
        h('span', { class: 'kr-map-goal__text' }, world.goal.text),
      )
    : null;
  const body: Node[] = [
    h(
      'div',
      { class: 'kr-map-bar' },
      h('p', { class: 'kr-map-bar__name' }, regionName(region.id)),
      h(
        'p',
        {
          class: 'kr-map-counts',
          dataset: { visited: String(counts.visited), total: String(counts.total) },
        },
        tr('map.counts', counts),
        hereArea ? ` ${tr('map.youAt', { area: hereArea.name })}` : '',
      ),
      regionsBtn,
    ),
    ...(goalStrip ? [goalStrip] : []),
    layout.nodes.length > 1 ? stage : h('p', { class: 'kr-note' }, tr('map.noData')),
  ];
  const el = screen({ title: tr('map.title'), onBack: () => ctx.close(), body });
  el.classList.add('kr-map');
  el.dataset.view = 'region';

  const win = doc.defaultView;
  let roRaf = 0;
  const ro = win?.ResizeObserver
    ? new win.ResizeObserver(() => {
        if (roRaf) return;
        roRaf = win.requestAnimationFrame(() => {
          roRaf = 0;
          drawLines();
        });
      })
    : null;
  ro?.observe(grid);
  let raf = 0;
  if (win)
    raf = win.requestAnimationFrame(() => {
      drawLines();
      // Centre the player's area (or the hub link) in the scroller.
      const focus = (hereNodeId && nodeEls.get(hereNodeId)) || nodeEls.get(HUB_NODE);
      if (focus) {
        scroller.scrollLeft = Math.max(0, focus.offsetLeft - (scroller.clientWidth - focus.offsetWidth) / 2);
        scroller.scrollTop = Math.max(0, focus.offsetTop - (scroller.clientHeight - focus.offsetHeight) / 2);
      }
    });
  const initial = (hereNodeId && nodeEls.get(hereNodeId)) || nodeEls.get(HUB_NODE);
  return {
    el,
    ...(initial ? { initial } : {}),
    dispose: () => {
      ro?.disconnect();
      if (roRaf && win) win.cancelAnimationFrame(roRaf);
      if (raf && win) win.cancelAnimationFrame(raf);
    },
  };
}

function areaSheet(
  ctx: ScreenCtx,
  n: MapNode,
  layout: RegionLayout,
  world: MapWorld,
  travel: MapTravel | undefined,
  questsByNode?: ReadonlyMap<string, MapQuestPin[]>,
  goalNodeId?: string | null,
): void {
  const data = worldData();
  const a = n.area;
  const visited = new Set(world.visited);
  if (!a) {
    const d = openDialog(ctx.kit, {
      title: tr('map.hubLink'),
      body: h('div', {}, h('p', {}, tr('map.hubNote')), h('p', { class: 'kr-muted' }, tr('map.hubTravel'))),
      actions: [{ label: tr('cat.close'), onPress: () => d.close() }],
      onCancel: () => d.close(),
    });
    return;
  }
  const check = a.kind === 'town' && travel ? travel.check(a.id) : null;
  const been = visited.has(a.id) || !!n.buildings?.some((b) => visited.has(b.id)) || !!check?.ok;
  const title = been ? a.name : tr('map.unexplored', { kind: kindLabel(a) });
  const here = resolveMapNodeId(layout, world.areaId) === a.id;
  const nodeQuests = questsByNode?.get(a.id) ?? [];
  const isGoal = goalNodeId === a.id;
  const known = new Set(world.habitats ?? []);
  const habitatList = a.habitats
    .map((id) => data.habitats.get(id))
    .filter((x): x is NonNullable<typeof x> => !!x && (been || known.has(x.id)));
  const links = layout.edges
    .flatMap(([x, y]) => (x === a.id ? [y] : y === a.id ? [x] : []))
    .map((id) =>
      id === HUB_NODE ? tr('map.hubLink') : visited.has(id) ? (data.areas.get(id)?.name ?? id) : null,
    )
    .filter((x): x is string => !!x);
  const body = h(
    'div',
    { class: 'kr-map-sheet', dataset: { area: a.id } },
    facts([
      [tr('map.kind'), kindLabel(a)],
      ...(a.climate && been ? [[tr('map.climate'), tr(`climate.${a.climate}`)] as const] : []),
      [tr('map.state'), here ? tr('map.you') : been ? tr('map.visited') : tr('map.unvisited')],
      ...(been && n.buildings?.length
        ? [['Places', n.buildings.map((b) => b.name).join(', ')] as const]
        : []),
      ...(links.length ? [[tr('map.links'), links.join(', ')] as const] : []),
    ]),
    ...(isGoal && world.goal ? [subhead('Main objective'), h('p', {}, `★ ${world.goal.text}`)] : []),
    ...(nodeQuests.length
      ? [
          subhead('Active quests'),
          h('ul', {}, ...nodeQuests.map((q) => h('li', {}, `! ${q.title}${q.step ? ` — ${q.step}` : ''}`))),
        ]
      : []),
    subhead(tr('map.habitats')),
    !been && !habitatList.length
      ? h('p', { class: 'kr-muted' }, tr('map.habitatsHidden'))
      : habitatList.length
        ? h('ul', {}, ...habitatList.map((x) => h('li', {}, `${x.biome} · ${tr(`method.${x.method}`)}`)))
        : h('p', { class: 'kr-muted' }, tr('map.habitatsNone')),
  );
  if (check?.ok) {
    body.prepend(
      h(
        'div',
        { class: 'kr-map-ask', dataset: { travel: a.id } },
        h('p', { class: 'kr-map-ask__q' }, tr('map.travelAsk')),
        h('p', { class: 'kr-muted' }, tr('map.travelNote', { name: a.name })),
      ),
    );
  } else if (check && !check.ok && check.reason)
    body.append(h('p', { class: 'kr-muted kr-map-why' }, check.reason));
  const d = openDialog(ctx.kit, {
    title,
    body,
    actions: check?.ok
      ? [
          {
            label: tr('map.travelYes'),
            variant: 'primary',
            onPress: () => {
              d.close();
              travel?.go(a.id);
              ctx.close();
            },
          },
          { label: tr('map.travelNo'), onPress: () => d.close() },
        ]
      : [{ label: tr('cat.close'), onPress: () => d.close() }],
    onCancel: () => d.close(),
  });
  const yes = d.el.querySelector<HTMLElement>('.kr-dialog__actions button');
  if (check?.ok && yes) yes.dataset.key = 'travel-yes';
}
