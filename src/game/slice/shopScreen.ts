/**
 * The shop screen (track FIX-MENUS; playtests speedrun-iron-capital and speedrun-canopy: the shop
 * was a flat list of about 40 dialogue buttons, partly hidden under the HUD, with only 1 or 5 to
 * buy). Items stand in sections by kind; each row is one focus stop: Left and Right (or − and +)
 * choose how many, 1 up to what the player can afford (at most 99), and Confirm buys. The balance
 * and what the bag holds stay in view. The HUD is hidden while the screen is open.
 *
 * Buying is `runShop`'s (../campaign/shop): this file only draws and reports choices.
 */
import type { ItemId } from '../../contracts/ids';
import { maxBuyable, type ShopLine, type ShopScreenModel } from '../campaign/shop';
import { focusable, h, type Kit, keyHint, openDialog, svgIcon } from '../ui/kit';
import { ICONS } from '../ui/kit/icons';
import { itemIconImg } from '../ui/screens/itemIcon';
import { isTouch } from './guide';

export const SHOP_SCREEN_CSS = `
.kr-shop{display:flex;flex-direction:column;gap:calc(var(--kr-dp) * 10)}
.kr-shop__wallet{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:calc(var(--kr-dp) * 8);font-weight:700}
.kr-shop__help{display:flex;flex-wrap:wrap;gap:calc(var(--kr-dp) * 10);font-size:var(--kr-fs-xs);color:var(--kr-ink-soft)}
.kr-shop__section{display:flex;flex-direction:column;gap:calc(var(--kr-dp) * 6)}
.kr-shop__head{font-size:var(--kr-fs-s);font-weight:800;margin:calc(var(--kr-dp) * 4) 0 0;color:var(--kr-ink-soft);text-transform:uppercase;letter-spacing:.04em}
.kr-shop__row{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:calc(var(--kr-dp) * 8);padding:calc(var(--kr-dp) * 6) calc(var(--kr-dp) * 10);
  border:var(--kr-line-w) solid var(--kr-line);border-radius:calc(var(--kr-dp) * 10);background:var(--kr-card);min-height:var(--kr-hit)}
.kr-shop__row[aria-disabled="true"]{background:var(--kr-paper-deep)}
.kr-shop__info{display:flex;align-items:center;gap:calc(var(--kr-dp) * 10);min-width:0}
.kr-shop__name{font-weight:800}
.kr-shop__meta{display:block;font-size:var(--kr-fs-xs);color:var(--kr-ink-soft);font-weight:600}
.kr-shop__qty{display:inline-flex;align-items:center;gap:calc(var(--kr-dp) * 4)}
.kr-shop__step{display:inline-flex;align-items:center;justify-content:center;width:var(--kr-hit);height:var(--kr-hit);border-radius:calc(var(--kr-dp) * 8);border:var(--kr-line-w) solid var(--kr-ink);background:var(--kr-card);cursor:pointer}
.kr-shop__n{min-width:3ch;text-align:center;font-variant-numeric:tabular-nums;font-weight:800}
.kr-shop__buy{white-space:nowrap}
@media (max-width:560px){.kr-shop__row{grid-template-columns:1fr auto}.kr-shop__buy{grid-column:1/-1}}
`;

function ensureCss(doc: Document): void {
  if (doc.getElementById('kr-shop-css')) return;
  const style = doc.createElement('style');
  style.id = 'kr-shop-css';
  style.textContent = SHOP_SCREEN_CSS;
  doc.head.append(style);
}

/**
 * Opens the shop over the world. `hideHud` hides the HUD while it is open (the goal pill and the
 * Menu button sat over the old list).
 */
export function openShopScreen(
  kit: Kit,
  m: ShopScreenModel,
  hideHud: (hidden: boolean) => void,
): Promise<'sell' | 'done'> {
  ensureCss(kit.root.ownerDocument);
  hideHud(true);
  return new Promise((resolve) => {
    const qty = new Map<ItemId, number>();
    const balance = h('span', { class: 'kr-shop__balance', dataset: { marks: String(m.marks()) } });
    const sayBalance = () => {
      balance.textContent = `You have ${m.marks()} coins`;
      balance.dataset.marks = String(m.marks());
    };
    sayBalance();
    const rows: { line: ShopLine; render: () => void }[] = [];
    const row = (line: ShopLine) => {
      const n = h('span', { class: 'kr-shop__n', 'aria-live': 'polite' });
      const meta = h('span', { class: 'kr-shop__meta' });
      const buyLabel = h('span', { class: 'kr-btn__label' });
      const reason = h('span', { class: 'kr-reason' });
      const most = () => maxBuyable(line.price, m.marks());
      const count = () => Math.max(1, Math.min(qty.get(line.id) ?? 1, Math.max(1, most())));
      const set = (v: number): boolean => {
        const next = Math.max(1, Math.min(v, Math.max(1, most())));
        if (next === count()) return false;
        qty.set(line.id, next);
        render();
        return true;
      };
      const stepBtn = (icon: string, delta: number, label: string) =>
        h(
          'span',
          {
            class: 'kr-shop__step',
            role: 'button',
            'aria-label': label,
            onclick: (e: Event) => {
              e.stopPropagation();
              set(count() + delta);
            },
          },
          svgIcon(icon),
        );
      const buyNow = () => {
        if (most() < 1) return;
        const c = count();
        const err = m.buy(line.id, c);
        if (err) {
          reason.textContent = err;
          return;
        }
        qty.set(line.id, 1);
        sayBalance();
        for (const r of rows) r.render();
      };
      const buyBtn = h(
        'span',
        {
          class: 'kr-btn kr-btn--primary kr-shop__buy',
          role: 'button',
          onclick: (e: Event) => {
            e.stopPropagation();
            buyNow();
          },
        },
        buyLabel,
      );
      const icon = itemIconImg({
        id: line.id,
        name: line.name,
        kind: line.id.includes('orb') ? 'orb' : 'healing',
      });
      const el = h(
        'div',
        {
          class: 'kr-shop__row',
          role: 'group',
          'aria-label': line.name,
          dataset: { item: line.id, key: `shop-${line.id}` },
        },
        h(
          'span',
          { class: 'kr-shop__info' },
          icon,
          h('span', {}, h('span', { class: 'kr-shop__name' }, line.name), meta, reason),
        ),
        h(
          'span',
          { class: 'kr-shop__qty' },
          stepBtn(ICONS.minus, -1, 'One fewer'),
          n,
          stepBtn(ICONS.plus, 1, 'One more'),
        ),
        buyBtn,
      );
      const render = () => {
        const can = most() >= 1;
        n.textContent = String(count());
        el.dataset.qty = String(count());
        el.dataset.max = String(most());
        meta.textContent = `${line.price} coins each · You have ${m.owned(line.id)}`;
        buyLabel.textContent = can ? `Buy ${count()} · ${count() * line.price} coins` : 'Buy';
        el.setAttribute('aria-disabled', String(!can));
        buyBtn.setAttribute('aria-disabled', String(!can));
        reason.textContent = can ? '' : 'Not enough coins';
      };
      render();
      rows.push({ line, render });
      return focusable(el, {
        nav: (d) => (d === 'left' ? set(count() - 1) : d === 'right' ? set(count() + 1) : false),
        page: (d) => set(count() + d * 10),
        activate: buyNow,
      });
    };
    const sections = m.sections.map((s) =>
      h(
        'section',
        { class: 'kr-shop__section', dataset: { section: s.id }, 'aria-label': s.title },
        h('h3', { class: 'kr-shop__head' }, s.title),
        ...s.lines.map(row),
      ),
    );
    const help = h(
      'div',
      { class: 'kr-shop__help' },
      isTouch(kit) ? h('span', {}, 'Tap − and + to choose how many, then Buy') : null,
      isTouch(kit) ? null : keyHint(kit, 'left', 'Fewer'),
      isTouch(kit) ? null : keyHint(kit, 'right', 'More'),
      isTouch(kit) ? null : keyHint(kit, 'confirm', 'Buy'),
      isTouch(kit) ? null : keyHint(kit, 'cancel', 'Done'),
    );
    const body = h(
      'div',
      { class: 'kr-shop', dataset: { slice: 'shop' } },
      h('div', { class: 'kr-shop__wallet' }, balance, help),
      ...sections,
    );
    const finish = (v: 'sell' | 'done') => {
      d.close();
      hideHud(false);
      resolve(v);
    };
    const first =
      (m.initial ? body.querySelector<HTMLElement>(`[data-item="${CSS.escape(m.initial)}"]`) : null) ??
      body.querySelector<HTMLElement>('.kr-shop__row');
    const d = openDialog(kit, {
      title: 'Shop',
      body,
      actions: [
        { label: 'Sell finds', onPress: () => finish('sell') },
        { label: 'Done', variant: 'primary', onPress: () => finish('done') },
      ],
      onCancel: () => finish('done'),
      ...(first ? { initial: first } : {}),
    });
    d.el.classList.add('kr-slice-dialog', 'kr-shop-dialog');
  });
}
