# Early Birds Electric — design system (Dec 2026 redesign)

The look comes from the company's own stuff: the lime truck wrap, the cartoon
bird logo with its thick black outlines, and real crew and job photos. It is
built to look like a sticker on a work truck, not a tech startup.

## Color
| Name      | Hex       | Use |
|-----------|-----------|-----|
| ink       | `#000000` | Text, 3px outlines, hard shadows (same black as the logo) |
| paper     | `#FFFFFF` | Main background |
| concrete  | `#ECEFE7` | Alternate section background |
| lime      | `#8CD43B` | Truck-wrap green. Big fills: hero, buttons, cards |
| lime-deep | `#356E0C` | Green text on white (lime itself fails contrast as text) |
| sky       | `#47C2F2` | The bird's blue. Reviews block, one service card |
| beak      | `#F7A823` | The beak's orange. Star ratings only |

Black backgrounds are used in two places only: the call band and the footer.

## Type
- **Big Shoulders Display** (variable, 700–900): headlines, phone numbers, stat
  numbers. Condensed, uppercase, tight leading, like the lettering on the truck.
- **Archivo** (variable): everything else, sentence case.
- Fonts are self-hosted in `src/app/fonts` (no Google Fonts request).

## Shapes
- Interactive things (buttons, service cards, sticker photos) get a 3px black
  outline and a hard 6px offset shadow. Pressing a button pushes it into its
  shadow. Plain text blocks get no box at all.
- Radius: 14px on cards, 999px on buttons. Not one radius on everything.
- Photos sit in outlined frames, sometimes tilted a degree or two, like prints
  stuck to the truck dash.

## Motion (all scroll-linked, all off with reduced-motion)
1. Hero: the crew photo straightens and drifts as you scroll; the logo sticker spins a little.
2. Service ticker: black band of service names that slides with the scroll.
3. Services: cards stack on top of each other (CSS sticky) and the covered card shrinks.
4. Call band: the phone number grows as it comes into view.
5. Thin lime progress wire under the navbar.
No fade-up-on-every-section.

## Must never break
- `tel:` links (navbar, hero, call band, sticky mobile bar, floating call button)
- `/book` online booking, `/quote` virtual estimate, `sms:` text link
- Chat widget (bottom left), coupon popup, holiday specials (auto-hides after Jan 2)
- `/owner` dashboard keeps its own dark theme
