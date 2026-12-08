---
name: Early Birds Electric
description: First Light. An Oklahoma morning sky over red dirt, for the crew that's already up.
colors:
  ink: "#0F2240"
  ink-2: "#33476A"
  ink-3: "#52668A"
  paper: "#F4F8FC"
  sky-50: "#EEF5FC"
  sky-100: "#E2EEFA"
  sky-200: "#C9DEF3"
  sky-300: "#A6CBEE"
  sky-400: "#6FAEE6"
  sky-500: "#3D8BD6"
  sky-600: "#2A6CAE"
  sun: "#FFC94F"
  sun-soft: "#FFE5A8"
  peach: "#FFC6A0"
  clay: "#9C3D24"
  clay-dark: "#74291A"
  clay-soft: "#FBE3D6"
  lime: "#78C829"
  lime-hover: "#8BD63E"
  lime-soft: "#E4F4CF"
  lime-700: "#3B7012"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "5.1rem"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.025em"
    fontVariation: "\"wdth\" 118"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.025em"
    fontVariation: "\"wdth\" 118"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
    fontVariation: "\"wdth\" 118"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 800
    lineHeight: 1.25
    fontVariation: "\"wdth\" 112"
  figure:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "\"tnum\", \"lnum\""
    fontVariation: "\"wdth\" 118"
rounded:
  xl: "12px"
  2xl: "16px"
  3xl: "24px"
  panel: "32px"
  full: "9999px"
spacing:
  gutter-sm: "20px"
  gutter-md: "24px"
  gutter-lg: "32px"
  section: "96px"
  section-lg: "112px"
  container: "80rem"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.2xl}"
    padding: "20px 32px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
    textColor: "{colors.ink}"
  button-primary-nav:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "20px 28px"
  input-field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  sky-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "48px"
  nav-link-active:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "8px 14px"
  ground-band:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.clay-soft}"
---

# Design System: Early Birds Electric

## Overview

**Creative North Star: "First Light"**

Early Birds is the crew that's already up. The public site is an Oklahoma morning sky over red dirt: open, pale-to-clear blue ground warmed by a low gold sun, a red-dirt earth band that anchors every horizon and the footer, and truck lime as the one working color for every action. Ink is deep night-navy, never black. The world rejects the category's dark-neon contractor template and the white card grid.

The page is one continuous sky down the scroll rather than boxed sections. The hero sky reads the visitor's clock in Oklahoma time (dawn, day, dusk, night) and a sun disc carries today's live status; the home body runs morning blue to late-afternoon gold under `.day-sky`; the footer opens on an evening sky and lands on the ground. Real figures (rating, BBB, founding year, phone, license) are set in tabular numerals in the wide display voice. Motion is one slow sunrise on load; reduced motion is static. The seasonal holiday layer (`holiday.css`: twinkling bulbs, snowfall, a pulsing floating call button) is the one place motion repeats, and it leaves with the season.

Density is generous and persuasive: big wide headlines, short plain sentences, photos of the real crew and truck standing on the horizon line, and booking shown as ordered steps.

**Key Characteristics:**
- Sky gradients as ground, never flat white and never dark.
- A red-dirt band with faint furrow grain anchors horizons and the footer.
- Lime fills every action; ink is night-navy.
- Archivo stretched wide (wdth 118, weight 800) for display and figures.
- Low round sun discs as the signature shape; wide horizontal bands as layout.
- Live, hour-aware status in the hero, nav and CTA copy.

## Colors

A daylight palette: sky blues and paper for ground, a low gold sun, red-dirt clay for earth, truck lime for action, night-navy for ink.

### Primary
- **Truck Lime** (#78C829): fill for every action: Book Online buttons, the nav CTA, the sticky mobile CTA, the "open" status dot. Always carries ink text, never white. Hover lifts to **Lime Hover** (#8BD63E).
- **Deep Lime** (#3B7012): the readable shade of lime for text and icons on light ground: the "Electric" wordmark line, phone/text icons, "Step n" labels, form focus borders, text caret. **Lime Soft** (#E4F4CF) is its pale tint.

### Secondary
- **Red Dirt Clay** (#9C3D24): the earth band (`.red-dirt`, a #A8452A to #8E361F fall with a faint 176deg furrow grain) under the hero photo and as the footer ground. **Clay Dark** (#74291A) for insets on the ground; **Clay Soft** (#FBE3D6) for body text and links on clay, with white for headings and figures.

### Tertiary
- **Low Sun Gold** (#FFC94F): the bird's beak; stars, footer contact icons, the "closed" status dot. **Sun Soft** (#FFE5A8) is the text selection color. **Peach** (#FFC6A0) warms evening tones. Sun discs use their own core/edge pairs per hour (day #FFE08A / #FFB938; dawn #FFD27A / #FF9E4A; dusk #FFC170 / #F0793F; night #F4F1E6 / #C9CDE0).

### Neutral
- **Night Ink** (#0F2240): all headlines, body ink, button text; the foreground token. Hairlines and borders are ink at 10-22% alpha.
- **Ink 2** (#33476A): supporting paragraphs and secondary links.
- **Ink 3** (#52668A): small metadata, placeholders.
- **Morning Paper** (#F4F8FC): the page background and the scrolled nav / sticky CTA glass.
- **Sky ramp** (#EEF5FC through #2A6CAE): sky-50 to sky-200 for tints and active rows; sky-300 for the scrollbar thumb; sky-500 (#3D8BD6) for the global focus ring.

### Named Rules
**The Lime Works Rule.** Lime means "do this": booking, calling, the open state. It is a fill with ink text; for lime-colored text use Deep Lime (#3B7012).

**The Never Black Rule.** The darkest public color is Night Ink (#0F2240). Pure black and the legacy navy/electric/slate tokens belong only to the private /owner dashboard.

**The One Sky Rule.** Pages carry one continuous sky gradient (`.day-sky`, `.sky-morning`, `.sky-evening`) instead of alternating boxed section backgrounds.

## Typography

**Display Font:** Archivo (variable, via next/font as `--font-archivo`), stretched to wdth 118, weight 800, tracking -0.025em (`.font-display`)
**Body Font:** Archivo at normal width, with system-ui fallback
**Label Font:** Archivo at wdth 112 (`.font-wide`) for column headings

**Character:** One family doing two jobs. Stretched wide and heavy it reads like lettering on a truck door; at normal width it is a plain, friendly grotesk for sentences.

### Hierarchy
- **Display** (800, 3.3rem mobile / 4.5rem sm / 5.1rem lg, line-height 0.92): the hero h1 only ("Up early. Done right. Priced fair.").
- **Headline** (800, 2.25rem / 3rem / 3.75rem, line-height 0.98): section h2s and the footer sign-off.
- **Title** (800, 1.5rem): step and card titles; the sun-disc status at 1.7rem / 1.02.
- **Body** (400, 1.125-1.25rem lead, 1rem default, line-height ~1.6): paragraphs in Ink 2, capped near 34-36rem (about 65ch). `text-wrap: pretty` on paragraphs, `balance` on h1-h3.
- **Label** (700-800, 0.95rem): buttons, nav links, footer headings (wdth 112), small meta at 0.72rem semibold.
- **Figure** (800 display, 1.875-2.25rem, tabular lining numerals via `.tabular`): proof numbers, phone numbers, license numbers, step numbers.

### Named Rules
**The Real Numbers Rule.** Any real figure (rating, review count, year, phone, license, price) is set with `.tabular`; proof figures also take the display face.

**The No Kicker Rule.** Sections open on the headline itself. No uppercase tracked eyebrow labels above headings.

## Layout

A centered 80rem container (`max-w-7xl`) with 20 / 24 / 32px gutters (`px-5 sm:px-6 lg:px-8`). Sections are wide horizontal bands with 96-112px vertical padding (`py-24 lg:py-28`), separated by the continuing sky gradient and by `.horizon-rule` (a 1px ink line at 22% alpha fading out at both ends), not by card edges or color blocks.

The hero is full width: headline and actions left in a 34-40rem column, a 22-25rem sun disc upper right carrying live status (md and up; on phones the status becomes a small inline panel with a 36px sun), then the crew photo full-bleed across the bottom third standing on the red-dirt band, with the proof strip (2 columns mobile, 4 at lg) riding the ground. Headline rows pair with a short paragraph aligned end on lg (`lg:flex-row lg:items-end lg:justify-between`). Booking steps run in 3 columns from md along a horizon rule.

The nav is fixed at 80px height; the hero pulls up under it (`-mt-20`). Below lg, a sticky bottom bar holds Book / Call / Text and the footer pads 64px to clear it. Full desktop nav links appear at xl; the phone-with-status block at lg.

## Elevation & Depth

Depth is daylight: soft, ink-tinted, long-falloff shadows on white panels floating in the sky, plus one warm glow under the sun. Panels are white or white at 70-92% alpha over the gradient; glass (`backdrop-blur-md`) is reserved for chrome that floats over content (scrolled nav, sticky CTA, overlays on photos).

### Shadow Vocabulary
- **Day** (`0 1px 2px rgba(15,34,64,0.06), 0 12px 32px -12px rgba(15,34,64,0.18)`): resting sky panels and photo captions.
- **Lift** (`0 2px 4px rgba(15,34,64,0.08), 0 24px 48px -16px rgba(15,34,64,0.28)`): large photos and form-button hover.
- **Hairline** (`0 1px 2px rgba(15,34,64,0.06)`): quiet translucent panels, secondary buttons, active nav pill.
- **Lime cast** (`0 16px 32px -14px rgba(59,112,18,0.85)`, smaller variants on nav and footer CTAs): under primary lime buttons only, a soft green cast like the truck's shadow.
- **Sun glow** (`0 30px 90px -20px` of the sun edge at 70%): built into `.sun-disc`.

### Named Rules
**The Daylight Shadow Rule.** Shadows are ink-tinted (rgba 15,34,64) and blurred with negative spread. No hard offset shadows, no black shadows.

## Shapes

Soft and round. Buttons and inputs use 12-16px corners (`rounded-xl` / `rounded-2xl`); large sky panels and featured photos 32px (`rounded-[2rem]`); nav links, the nav CTA, chips and status dots are full pills. The signature silhouette is the circle: the sun disc (radial gradient, core to edge) at hero scale, as a 36px status mark on mobile, rising in size and height across the booking steps, and setting behind the footer's evening sky. The other recurring geometry is the horizontal band: horizon rules and the full-bleed red-dirt ground.

## Components

### Buttons
Big, warm and obvious; built for a thumb mid-problem.
- **Shape:** gently rounded (16px) for page CTAs; full pill (9999px) in the nav; 12px in compact form and mobile contexts.
- **Primary (Book Online):** Truck Lime fill, Night Ink text at 800 weight, a calendar icon leading and an arrow that nudges right on hover. Hero size 20px 32px at 1.25rem; section size 16px 32px at 1.125rem; nav 12px 20px at 0.95rem.
- **Hover / Focus / Active:** fill shifts to Lime Hover; active presses down 1px; focus shows the global 3px sky-500 ring at 3px offset.
- **Secondary (Call / Text):** white at 80-85% with an ink 10% border and hairline shadow, ink text, Deep Lime phone icon, the number in tabular 800. Hover goes solid white.
- **Tertiary:** underlined Ink 2 text links (decoration ink at 25%, darkening on hover) for the virtual-estimate path.

### Cards / Containers (Sky Panels)
- **Corner Style:** 32px for section panels; 16px for small overlays.
- **Background:** white, or white at 70-92% alpha with blur when over photos or gradients.
- **Shadow Strategy:** Day at rest; Hairline for quiet panels.
- **Border:** none; edges come from shadow and the sky behind.
- **Internal Padding:** 28-48px (`p-7 sm:p-8` to `p-8 sm:p-12`).

### Inputs / Fields
- **Style:** white fill, 1px ink-10% border, 12px radius, 12px 16px padding, ink text, Ink 3 placeholder, Deep Lime caret and lime accent-color.
- **Focus:** border turns Deep Lime (#3B7012), plus the global sky focus ring for keyboard users.
- **Error:** border turns red at 70% alpha after a submit attempt.

### Navigation
- **Style:** fixed, transparent over the hero sky; once scrolled past 12px it becomes paper at 92% with blur, an ink-10% bottom hairline and a soft ink shadow.
- **Links:** 0.95rem semibold Ink 2 pills; hover adds white 60%; the current page is a white pill with hairline shadow in Night Ink.
- **Phone block:** white circular phone badge with a live dot (lime when open, sun when closed), the tabular number at 800 and the hour status underneath in 0.72rem Ink 3.
- **Mobile:** 44px round phone and menu buttons; the menu opens a paper sheet (0.25s, ease-out-expo) with large links and a three-up Book / Call / Virtual Estimate row.

### Sticky Mobile CTA
Below lg, a paper-95% blurred bar pinned to the bottom (safe-area aware): lime Book Online (flex 1.4) beside white Call and Text buttons with Deep Lime icons, all 12px radius.

### Sun Disc and Hour-Aware Sky (Signature)
`.hero-sky` exposes `--sky-top / --sky-mid / --sky-low / --sun-core / --sun-edge` (registered `@property` colors, 1.2s transitions) and switches on `data-sky="dawn|day|dusk|night"`, set by `useSkyState()` from Oklahoma (America/Chicago) time: dawn 5-8, day 8-17, dusk 17-20, night otherwise. Server and first paint render day. The same state supplies the status and advice lines ("Open now · until 6 PM", "Opening at 7 AM", "Weekend · emergencies only", holiday closures) shown inside the sun disc, the mobile status panel and the nav phone block. On load the sun rises once (`sunrise`, 1.4s, cubic-bezier(0.16,1,0.3,1)) while the sky warms (`sky-warm`, 1.6s); both are off under reduced motion.

### Red-Dirt Ground and Proof Strip
`.red-dirt` bands sit directly under the hero photo and form the footer. On the hero band, proof figures (5.0 with a sun-gold star, A+, 2013, 500+) are white display tabular numerals with Clay Soft labels. The footer ground holds white headings in the wide label voice, Clay Soft links that brighten to white, sun-gold contact icons, white-8% figure tiles, and a sign-off by Chris Pinnick with the license number.

### Booking Steps
Booking is three ordered steps along a horizon rule, each marked by a sun disc that grows and climbs from step to step, with "Step n" in Deep Lime tabular display above a Title and Ink 2 body.

## Do's and Don'ts

### Do:
- **Do** ground every public page in a sky gradient and end it on the evening sky and red-dirt footer.
- **Do** fill every primary action with Truck Lime (#78C829) and Night Ink text; use Deep Lime (#3B7012) when lime must be text or an icon on light ground.
- **Do** set display and figures in Archivo at wdth 118, weight 800, -0.025em; set every real number with `.tabular`.
- **Do** read hour state from `useSkyState()` for any status, CTA copy or sky tint, and render the day state on the server.
- **Do** use ink-tinted soft shadows (Day, Lift, Hairline) and 12-32px radii; keep the sun disc as the one circular signature.
- **Do** separate sections with the continuing gradient and `.horizon-rule`, not with boxed backgrounds.
- **Do** show the real crew, truck and job photos; stand photos on the horizon.

### Don't:
- **Don't** use pure black, dark-mode neon, or the legacy navy/electric/slate tokens on public pages; they exist only for /owner.
- **Don't** put white text on lime, or use lime for decoration that isn't an action or the open state.
- **Don't** add uppercase tracked eyebrow labels above headings.
- **Don't** use hard offset or black shadows.
- **Don't** build sections as a white card grid on a flat background.
- **Don't** loop ambient motion in the core world; the sunrise plays once and is static under reduced motion. Repeating motion belongs only to the seasonal holiday layer, which also stops under reduced motion.
