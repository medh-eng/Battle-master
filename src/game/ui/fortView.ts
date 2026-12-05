/* ============================================================
   The fort view: tap a fort and its painting opens large, like a
   card held up to the light (Pon, 5 Dec 2026). Tap anywhere to close.
   ============================================================ */
import { Container, Graphics, Sprite, Text } from 'pixi.js';
import gsap from 'gsap';
import type { EmpireId } from '../../engine';
import { durgPortrait } from '../cards/paint';
import { view } from '../view';
import { FONT_BODY, INK } from '../theme';

export interface FortInfo { artId: string; owner: 0 | 1; empire: EmpireId; name: string; faction: string; hp: number; maxHp: number; kind?: string }

export function fortOverlay(f: FortInfo, onClose: () => void): Container {
  const W = view.w, H = view.h, ph = view.phone;
  const c = new Container();
  c.addChild(new Graphics().rect(0, 0, W, H).fill({ color: 0x000000, alpha: 0.82 }));
  const tex = durgPortrait(f.artId, f.owner, f.empire, f.name, f.faction, f.hp, f.maxHp, f.kind);
  const k = Math.min(1, (H * (ph ? 0.9 : 0.86)) / tex.height, (W * 0.9) / tex.width);
  const face = new Sprite(tex);
  face.anchor.set(0.5); face.scale.set(k);
  face.position.set(W / 2, H / 2 - (ph ? 10 : 18));
  c.addChild(face);
  const tip = new Text({ text: 'Tap anywhere to close', style: { fontFamily: FONT_BODY, fontSize: ph ? 25 : 20, fontStyle: 'italic', fill: INK.smoke } });
  tip.anchor.set(0.5, 1); tip.position.set(W / 2, H - 4); tip.alpha = 0.8;
  c.addChild(tip);
  c.eventMode = 'static'; c.on('pointertap', onClose);
  gsap.from(face.scale, { x: k * 0.55, y: k * 0.55, duration: 0.3, ease: 'back.out(1.4)' });
  gsap.from(c, { alpha: 0, duration: 0.15 });
  return c;
}
