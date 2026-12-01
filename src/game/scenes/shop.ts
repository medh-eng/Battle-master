/* ============================================================
   Battle Master — the Shop: No Ads and card backs, bought from
   Google Play inside the Android app. Looks only: nothing sold
   here changes a card, a price or a battle. Opened from the
   title screen. Plain HTML over the title backdrop.
   ============================================================ */
import type { Scene, Stage } from '../stage';
import { btn, domScene, h } from './march';
import { cardBackUrl } from '../cards/paint';
import { applyBack, buy, native, prices, restorePurchases } from '../earn';
import { BACKS, PRODUCTS, chooseBack, hasBack, loadWallet, ownsProduct, saveWallet } from '../../run/earn';
import { loadMeta, type Result } from '../../run/run';

const CSS = `
#bm-ui .shop{max-width:64em;margin:0 auto}
#bm-ui .shop .prod{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:.6em 0;border-bottom:1px solid rgba(201,138,74,.3)}
#bm-ui .shop .prod:last-child{border-bottom:0}
#bm-ui .shop .prod b{font:700 1.05em Cinzel,serif;letter-spacing:.05em;color:#ffe9b0}
#bm-ui .shop .backs{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(74px,13vh,120px),1fr));gap:.8em}
#bm-ui .shop .back{display:flex;flex-direction:column;align-items:center;gap:.25em;text-align:center;font-size:.85em}
#bm-ui .shop .back img{width:100%;aspect-ratio:480/672;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.6);cursor:pointer}
#bm-ui .shop .back.on img{outline:4px solid #7fd4ff;outline-offset:2px}
#bm-ui .shop .back.locked img{filter:grayscale(.7) brightness(.55)}
`;

export function shopScreen(stage: Stage, back: () => void): Scene {
  return domScene(stage, 'title', 'music_title', root => {
    if (!document.getElementById('bm-shop-css')) { const st = document.createElement('style'); st.id = 'bm-shop-css'; st.textContent = CSS; document.head.appendChild(st); }
    let msg: Result | null = null;
    let busy = false;
    let price: Record<string, string> = {};
    void prices().then(p => { price = p; draw(); });

    const run = (p: Promise<Result>): void => {
      if (busy) return;
      busy = true; draw();
      void p.then(r => { msg = r; busy = false; draw(); });
    };

    const draw = (): void => {
      const w = loadWallet(), m = loadMeta();
      const product = (id: string) => {
        const p = PRODUCTS.find(x => x.id === id)!;
        const owned = ownsProduct(w, id);
        return h('div', { class: 'prod' },
          h('div', {}, h('b', {}, p.name), h('div', { class: 'small' }, p.text)),
          owned ? h('span', { class: 'chip' }, 'Owned ✓')
            : btn(native ? (price[id] ? `Buy · ${price[id]}` : 'Buy') : 'In the app', () => run(buy(id)), { off: busy || !native }));
      };
      const backCard = (b: (typeof BACKS)[number]) => {
        const have = hasBack(w, m, b.id), on = w.back === b.id || (!hasBack(w, m, w.back) && b.free);
        const where = b.free ? 'Free' : b.unlock === 'victory' ? (have ? 'Earned' : 'Win a march') : have ? 'Owned' : b.id === 'back_gilt' ? "Supporter's Bell" : 'Banners pack';
        const img = h('img', { src: cardBackUrl(b), alt: b.name, draggable: 'false' });
        const pick = (): void => {
          const ww = loadWallet();
          msg = chooseBack(ww, m, b.id);
          if (msg.ok) { saveWallet(ww); applyBack(); }
          draw();
        };
        img.addEventListener('click', pick);
        return h('div', { class: `back ${on ? 'on' : ''} ${have ? '' : 'locked'}` }, img, h('b', {}, b.name), h('span', { class: 'small' }, on ? 'In use' : where));
      };
      root.replaceChildren(h('div', { class: 'shop' },
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' }, h('h1', {}, 'Shop'), btn('Back', back, { alt: true })),
        h('div', { class: 'story', style: 'margin-bottom:.6em' }, 'Battle Master is free. These change only how it looks and whether adverts appear between battles: every card, price and rival stays the same for everyone.'),
        h('div', { class: `toast ${msg && !msg.ok ? 'bad' : ''}` }, busy ? 'Asking Google Play…' : msg ? (msg.ok ? msg.note : msg.reason) : ''),
        h('div', { class: 'panel' }, ...PRODUCTS.map(p => product(p.id)),
          h('div', { class: 'prod' },
            h('div', {}, h('b', {}, 'Restore purchases'), h('div', { class: 'small' }, native ? 'Bought on another phone, or reinstalled? Get your purchases back from Google Play.' : 'Purchases are made in the Android app from Google Play.')),
            btn('Restore', () => run(restorePurchases()), { alt: true, off: busy || !native }))),
        h('h2', {}, 'Card backs'),
        h('div', { class: 'panel' },
          h('div', { class: 'small', style: 'margin-bottom:.6em' }, 'Tap a back you own to use it on every face-down card.'),
          h('div', { class: 'backs' }, ...BACKS.map(backCard)))));
    };
    draw();
  });
}
