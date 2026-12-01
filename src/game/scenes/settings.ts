/* ============================================================
   Battle Master — Settings and About: sound, a fresh start,
   credits, the privacy note and the version. Plain HTML over the
   title backdrop, like the camp. Opened from the title screen.
   ============================================================ */
import { audio } from '../audio';
import type { Scene, Stage } from '../stage';
import { btn, domScene, h } from './march';
import { applyBack, native, privacyChoicesNeeded, restorePurchases, showPrivacyChoices } from '../earn';

export const PUBLISHER = 'Medhaneeka Games';
export const COMPANY = 'Medhaneeka Healthcare Private Limited';
export const PRIVACY_URL = 'https://medh-eng.github.io/Battle-master/privacy.html';
export const SUPPORT_EMAIL = 'support@medhaneekahealthcare.in';
export const WEBSITE = 'https://games.medhaneekahealthcare.in';

const CSS = `
#bm-ui .set{max-width:60em;margin:0 auto}
#bm-ui .set .opt{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:.55em 0;border-bottom:1px solid rgba(201,138,74,.3)}
#bm-ui .set .opt:last-child{border-bottom:0}
#bm-ui .set .opt b{font:700 1em Cinzel,serif;letter-spacing:.06em;color:#ffe9b0}
#bm-ui .set .credits p{margin:.35em 0}
#bm-ui .set .credits b{color:#e7c46e}
`;

/** every key this game keeps on the device (a fresh start removes them all) */
const KEYS = ['bm.run.v1', 'bm.run.v1.bak', 'bm.meta.v1', 'bm.notice.v1', 'bm.daily.v1', 'yuddh.knowcard.v1', 'bm.wallet.v1'];

export function settingsScreen(stage: Stage, back: () => void, freshStart: () => void): Scene {
  let confirm = false;
  return domScene(stage, 'title', 'music_title', root => {
    if (!document.getElementById('bm-set-css')) { const st = document.createElement('style'); st.id = 'bm-set-css'; st.textContent = CSS; document.head.appendChild(st); }
    const draw = (): void => {
      const toggle = (label: string, on: boolean, fn: () => void, note: string) =>
        h('div', { class: 'opt' }, h('div', {}, h('b', {}, label), h('div', { class: 'small' }, note)), btn(on ? 'On' : 'Off', () => { fn(); draw(); }, { alt: !on }));
      root.replaceChildren(h('div', { class: 'set' },
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' }, h('h1', {}, 'Settings'), btn('Back', back, { alt: true })),
        h('div', { class: 'panel' },
          toggle('Music', audio.music, () => audio.toggleMusic(), 'Copper bells and hurdy-gurdy, behind every screen.'),
          toggle('Sound effects', audio.sfx, () => audio.toggleSfx(), 'Blows, bells, horns and the turn bell.'),
          h('div', { class: 'opt' },
            h('div', {}, h('b', {}, 'Fresh start'), h('div', { class: 'small' }, confirm ? 'Your march in progress, your record and your Codex will be erased from this device. This cannot be undone. Purchases stay yours: Google Play restores them.' : 'Erase the march in progress, your record and your Codex.')),
            confirm
              ? h('div', { class: 'row' }, btn('Erase everything', () => { KEYS.forEach(k => { try { localStorage.removeItem(k); } catch { /* blocked */ } }); applyBack(); void restorePurchases(true); freshStart(); }), btn('Keep it', () => { confirm = false; draw(); }, { alt: true }))
              : btn('Fresh start…', () => { confirm = true; draw(); }, { alt: true }))),
        h('h2', {}, 'Privacy'),
        h('div', { class: 'panel story' },
          native
            ? 'Battle Master has no accounts and no analytics of its own: your marches, record and settings are kept only on this device, and a fresh start erases them. The Android app shows adverts from Google AdMob between battles, and Google may use your device\'s advertising ID for them (personalised only where you allow it). Purchases go through Google Play. '
            : 'Battle Master collects nothing here: no accounts, no adverts, no analytics. Your marches, record and settings are kept only in this browser, and a fresh start erases them. ',
          h('a', { href: PRIVACY_URL, target: '_blank', rel: 'noopener', style: 'color:#ffd76a' }, 'Full privacy policy'),
          privacyChoicesNeeded() ? h('div', { style: 'margin-top:.6em' }, btn('Privacy choices (adverts)', () => void showPrivacyChoices(), { alt: true })) : null),
        h('h2', {}, 'Credits'),
        h('div', { class: 'panel story credits' },
          h('p', {}, h('b', {}, 'Battle Master: The Bell Marches'), ` · version ${__APP_VERSION__}`),
          h('p', {}, h('b', {}, 'Published by '), `${PUBLISHER}, a brand of ${COMPANY}, Nagpur, India.`),
          h('p', {}, h('b', {}, 'Support: '), h('a', { href: `mailto:${SUPPORT_EMAIL}`, style: 'color:#ffd76a' }, SUPPORT_EMAIL), ' · ', h('a', { href: WEBSITE, target: '_blank', rel: 'noopener', style: 'color:#ffd76a' }, 'games.medhaneekahealthcare.in')),
          h('p', {}, h('b', {}, 'Design and direction: '), 'Pon.'),
          h('p', {}, h('b', {}, 'Programming: '), 'Claude (Anthropic), on the YUDDH engine.'),
          h('p', {}, h('b', {}, 'Paintings: '), 'made for this game by Pon with AI image tools.'),
          h('p', {}, h('b', {}, 'Music: '), 'composed for this game with Google Gemini (Lyria) and original scores.'),
          h('p', {}, h('b', {}, 'Sound effects: '), 'Pixabay (Pixabay Content License).'),
          h('p', {}, h('b', {}, 'Typefaces: '), 'Cinzel, Alegreya, Alegreya Sans and Cormorant Garamond (SIL Open Font License).'),
          h('p', {}, h('b', {}, 'Built with: '), 'PixiJS (MIT), GSAP, Capacitor (MIT), Vite (MIT), Capacitor AdMob (MIT), Capgo Native Purchases (MPL-2.0).'),
          h('p', { class: 'small' }, `© 2026 ${COMPANY}. All rights reserved.`))));
    };
    draw();
  });
}
