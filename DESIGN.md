---
name: Early Birds Electric
description: Licensed electricians for the Oklahoma City metro; a scroll-driven story in truck-wrap lime and black.
colors:
  ink: "#000000"
  paper: "#ffffff"
  concrete: "#ecefe7"
  lime: "#8cd43b"
  lime-hover: "#a3e05a"
  lime-deep: "#356e0c"
  sky: "#47c2f2"
  beak: "#f7a823"
typography:
  display:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(3.75rem, 9vw, 6rem)"
    fontWeight: 850
    lineHeight: 0.86
    letterSpacing: "0.002em"
  headline:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "3rem"
    fontWeight: 850
    lineHeight: 0.92
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 800
rounded:
  card: "14px"
  pill: "999px"
spacing:
  gutter-sm: "20px"
  gutter-md: "32px"
  gutter-lg: "40px"
  nav: "80px"
components:
  button-lime:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 32px"
    height: "64px"
  button-lime-hover:
    backgroundColor: "{colors.lime-hover}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  card-sticker:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "32px"
---

# Design System: Early Birds Electric

<!-- impeccable:design-map -->
Name: Early Birds Electric
Colors: primary: lime #8cd43b; secondary: sky #47c2f2; tertiary: beak #f7a823; neutral: ink #000000; primary: lime-hover #a3e05a; primary: lime-deep #356e0c; neutral: paper #ffffff (+1 more in the sidecar)
Fonts: Big Shoulders Display (display, headline); Archivo (body, label)
Spacing: gutter-sm 20px, gutter-md 32px, gutter-lg 40px, nav 80px
Radius: card 14px, pill 999px
North Star: "The Lineman's Reel"
Rules:
- The Lime Means Go Rule. Lime marks the primary action.
- The Findable Font Rule. Expressive words are still real text: the hero h1 and every heading stay in the DOM as readable text for search, even when a masked or textured word carries the visual.
- The Hard Shadow Rule. Shadows are solid black offsets.
Elevation:
- Sticker: 6px 6px 0 #000
- Button rest: 4px 4px 0 #000
- Focus: outline: 3px solid #000; box-shadow: 0 0 0 6px #8cd43b
Don't:
- Don't state the number of reviews; say every Google review is 5 stars.
- Don't use real photos beyond the crew, owner and truck; never put text over a face.
- Don't use blurred shadows, gradients on text, or two-tone headlines.
- Don't break `tel:`/`sms:` links, `/book`, `/quote`, the chat widget, coupon popup or holiday section.
- Don't restyle the private `/owner` dashboard; it keeps its dark theme.
Do:
- Do keep Book Online (lime pill) visible in the hero, the closing lime panel and the navbar.
- Do alternate a moving scene with a still type section.
- Do keep every scroll effect off under `prefers-reduced-motion`.
- Do keep keyframe offsets within [0, 1].
Full: .impeccable/design-full.md (read a section when you need its detail)
