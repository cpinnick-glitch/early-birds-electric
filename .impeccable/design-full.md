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

## Overview

**Creative North Star: "The Lineman's Reel"**

The homepage plays like a short film about power in an Oklahoma home: sunrise, a storm knocks the grid out, the generator kicks in, the camera moves through the walls, an old fuse box becomes a new panel, the lights come on. Scroll is the playhead. Full-bleed pinned scenes alternate with plain lime, white and black type sections, so moving and still beats take turns.

Everything wears the company's own clothes: the lime truck wrap, the black outlines of the bird logo, and the bird's blue and orange. Type is huge, condensed and uppercase like truck lettering. Imagery is generated electrical scenes, never stock people. The only real photos are the crew, the owner and the truck.

**Key Characteristics:**
- Pinned, scroll-scrubbed scenes (video or canvas frames) between flat color sections
- Giant condensed uppercase headlines; masked and texture-filled words
- Thick 3px black outlines and hard offset shadows on anything you can press
- Lime is the action color; black is the frame; white is the page
- Booking is always one tap away

## Colors

Truck-wrap lime and logo black on white, with the bird's two accents used sparingly.

### Primary
- **Truck Wrap Lime** (#8cd43b): book-online buttons, the lime closing panel, big fills, focus halo, text selection. Hovers to #a3e05a.
- **Deep Field Green** (#356e0c): lime-family text on white (lime itself fails contrast as text).

### Secondary
- **Bird Wing Sky** (#47c2f2): the reviews block and one service card.

### Tertiary
- **Beak Orange** (#f7a823): star ratings only.

### Neutral
- **Logo Ink** (#000000): text, outlines, hard shadows, the call band, footer and dark scenes.
- **Paper** (#ffffff): page background and masked-wordmark sheet.
- **Concrete** (#ecefe7): alternate section background.

### Named Rules
**The Lime Means Go Rule.** Lime marks the primary action. If something is lime and pressable, it books a job.

## Typography

**Display Font:** Big Shoulders Display (self-hosted variable, 700–900; fallback Arial Narrow)
**Body Font:** Archivo (self-hosted variable; fallback system-ui)

**Character:** Truck-door lettering over a sturdy, friendly workhorse sans.

### Hierarchy
- **Display** (850, up to 8rem / 7× scroll scale in the hero, 0.86): scene words ("EARLY BIRDS", "Wired.", "Lights on.").
- **Headline** (850, 3–6rem, 0.92, uppercase): every h1/h2 section heading.
- **Title** (800, 1.5–2rem): h3 chapter and card titles, sometimes in display font.
- **Body** (400, 1.125rem, 1.6, max ~36rem): sentence case, plain neighborly copy.
- **Label** (800, 1.05rem): buttons, stickers, phone numbers.

### Named Rules
**The Findable Font Rule.** Expressive words are still real text: the hero h1 and every heading stay in the DOM as readable text for search, even when a masked or textured word carries the visual.

## Layout

A fixed 80px navbar (white, 3px black bottom border); `main` is padded 80px. Pinned scenes are a tall section (240–420vh) with a `sticky top-20 h-[calc(100svh-5rem)]` frame. Content sections sit in a `max-w-7xl` container with 20/32/40px gutters and a 12-column grid at `lg`. Split scenes stack as rows on phones (`grid-rows-[42%_58%]`). Under reduced motion every pinned scene becomes a normal full-height section showing the poster still.

## Elevation & Depth

Flat. Depth comes from hard offset shadows (no blur) and from layered video, masks and clip-path wipes inside scenes. No soft drop shadows anywhere.

### Shadow Vocabulary
- **Sticker** (`box-shadow: 6px 6px 0 #000`): cards and photo frames.
- **Button rest** (`box-shadow: 4px 4px 0 #000`): grows to 5px on hover, collapses to 0 on press.
- **Focus** (`outline: 3px solid #000; box-shadow: 0 0 0 6px #8cd43b`).

### Named Rules
**The Hard Shadow Rule.** Shadows are solid black offsets. Blur is never used.

## Shapes

Two radii only: 999px pills for buttons, 14px for cards and panels. 3px black borders on anything interactive or framed. Plain text sections get no box at all. Photo frames may tilt a degree or two, like prints stuck to a dash.

## Components

### Buttons
- **Shape:** pill (999px), 3px black border.
- **Lime (primary):** lime fill, black label; "Book online". Large variant 64px tall, 32px padding.
- **Ink / Paper:** black or white fill for secondary actions (call or text).
- **Hover / Press:** lifts 1px with a bigger shadow; press pushes 4px into its shadow. 120ms ease.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** lime, sky, paper or concrete.
- **Shadow Strategy:** sticker shadow.
- **Border:** 3px black.
- **Internal Padding:** 24–40px.

### Navigation
White bar, bird logo with a hard 3px drop shadow, "EARLY BIRDS / ELECTRIC" stacked in display font, links in Archivo bold, a lime Book Online pill and phone. A sticky mobile bar carries call and book.

### Pinned Scene (signature)
`Pinned` + `SceneVideo`: a sticky frame whose children read scroll progress (mirrored into a plain motion value so opacity stays in sync). Video lazy-loads per breakpoint (`-sm.mp4` on phones), with a `.jpg` poster.

### Masked Wordmark (signature)
A white sheet with `mix-blend-screen` and black letters over video, so the letters show the footage; letters drop in on load and the word scales up 7× on scroll.

### Texture Word (signature)
`.wired-word`: background-clip text filled with a wiring image, 3px black stroke, background slides with scroll.

## Do's and Don'ts

### Do:
- **Do** keep Book Online (lime pill) visible in the hero, the closing lime panel and the navbar.
- **Do** alternate a moving scene with a still type section.
- **Do** keep every scroll effect off under `prefers-reduced-motion`.
- **Do** keep keyframe offsets within [0, 1].

### Don't:
- **Don't** state the number of reviews; say every Google review is 5 stars.
- **Don't** use real photos beyond the crew, owner and truck; never put text over a face.
- **Don't** use blurred shadows, gradients on text, or two-tone headlines.
- **Don't** break `tel:`/`sms:` links, `/book`, `/quote`, the chat widget, coupon popup or holiday section.
- **Don't** restyle the private `/owner` dashboard; it keeps its dark theme.
