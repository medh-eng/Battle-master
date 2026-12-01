# Art batch 04: two new commanders, their battlefields, three new tactics

Added 1 Dec 2026. Until these are painted the game borrows close paintings: the tactics show Pavise Crossbow, Stone Wall and War Horn, the battlefields show Rivet Yard and River Toll, and the two portraits show the commander's signature card. Nothing looks broken in the meantime.

Use the same style as batches 02 and 03: **woodcut print on dyed paper, indigo cloth, copper fittings, warm ivory and amber sky, strong black linework, visible paper grain, limited palette (indigo, rust, ivory, amber, slate)**. No text, no borders, no frames.

Common style line to paste after each prompt:
> Woodcut print style on aged dyed paper, bold black outlines, hand-carved hatching, indigo, rust red, warm ivory and amber palette, soft dusk sky with streaked clouds, consistent with a set of fantasy medieval card portraits. Portrait 5:7, at least 1060×1484. No text, no frame.

Composition for cards and portraits: keep the subject in the upper two-thirds and the middle. The name ribbon covers the bottom fifth of a card, and the badges sit in the lower corners.

## Tactics (3) → `art/source/cards/`
| File | Subject |
| --- | --- |
| `t_crossbow.png` | Crossbow Bolt: a single heavy crossbow quarrel in flight, close up, motion lines carved into the wood grain; behind it a pavise shield with a copper rim, and a target's shield splintering in the distance |
| `t_rockfall.png` | Rockfall: boulders tumbling down a cliff face onto a narrow road; small soldiers below raising shields; dust clouds carved as swirls |
| `t_rally.png` | Rally the Banners: a standard-bearer on a low hill lifting a torn indigo banner with the copper bell emblem; wounded soldiers getting back up around her, bandages, raised weapons |

## Commanders (2) → `art/source/cards/` (same size as the cards; head and shoulders to waist)
| File | Who |
| --- | --- |
| `r_harrow.png` | Harrow Vane, Drillmaster of the Salt Road: weathered man in his fifties, close-cropped grey hair, salt-stained leather coat over mail, a drill cane under one arm, a long pike planted beside him; ranks of pikemen drilling behind him on white salt flats |
| `r_ysolde.png` | Ysolde Marrow, Mistress of the Burnt Mill: fierce woman in her thirties, soot on her face and sleeves, rust-red riding cloak, a lance in one hand; behind her the blackened frame of a water mill and mounted villagers with spears |

## Battlefields (2) → `art/source/battlefields/` (16:9, 2560×1440, quiet centre, no figures in the middle)
`salt_barracks.png` (Salt Road Barracks: a long timber barracks and a drill yard on white salt flats, salt heaps, cold late-autumn light) · `burnt_mill.png` (The Burnt Mill: a blackened water mill on a swollen river in the rain, broken mill wheel, wet meadow, smoke rising from the beams)

Upload the files to the folders named; Claude converts them with `npm run assets` and the borrowed paintings switch off by themselves.
