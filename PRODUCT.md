# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Homeowners, and some small businesses, in the Oklahoma City metro (Oklahoma City, Choctaw, Edmond, Norman, Midwest City, Yukon, Moore, Jones, Del City and nearby). They arrive with an electrical problem or project: something has stopped working, a breaker keeps tripping, an outdated or unsafe panel needs replacing, a generator is needed before winter, or a new build needs wiring. Many are on a phone, often mid-problem, deciding whether this company can be trusted inside their home.

Secondary: general contractors and home builders hiring an electrical subcontractor for new construction.

## Product Purpose

The public website for Early Birds Electric, LLC, a licensed electrical contractor in Choctaw, Oklahoma. It turns a worried or planning visitor into a booked job. Success means a visitor books online (primary), calls or texts (second), or requests a virtual estimate or quote.

The site also hosts a private owner dashboard (`/owner`) that is out of scope for public redesign work.

## Positioning

A small, owner-run local crew, not a call-center franchise. Three things carry equal weight and should all come through:

- **Trust:** owner Chris Pinnick has done electrical work since 2002, founded the company in 2013, and stays directly involved; the same real crew shows up.
- **Speed:** the "Early Birds" name; next-day response is common in reviews; they answer the phone and texts; emergency service on weekends.
- **Fair prices:** honest, upfront pricing; reviewers say "you can't beat their prices."

## Operating Context

- Primary action: online booking at `/book`. Secondary: call or text (405) 615-8414. Also: virtual estimate and quote request (`/quote`), contact form, chat widget.
- Hours: Mon–Fri 7:00 AM – 6:00 PM; Sat–Sun emergency service only; text or call for emergencies.
- Seasonal campaigns run on the site (currently a Christmas/holiday season: holiday lighting outlets, generator tune-ups, coupon popup, decor). Seasonal pieces switch off automatically after the season.
- Leads flow into ServiceTitan; Google Ads and Vercel Analytics are in use.

## Capabilities and Constraints

- Stack: Next.js 16 (App Router) on Vercel, Tailwind CSS 4, framer-motion, Radix UI, lucide icons. Deployed from GitHub `main`.
- Services (13): Residential Electrical, Commercial Electrical, Panel Upgrades, Electrical Repairs, Generator Installation, Generator Tune-Ups & Service, Whole-Home Surge Protection, EV Charger Installation, Lighting Installation, Electrical Troubleshooting, Rewiring Services, New Construction Wiring, Emergency Electrician.
- Content lives in `src/lib/data/` (company, services, service areas, reviews, FAQs, guides). Facts come from there, not from design work.
- Strong local SEO is in place (metadata, JSON-LD, crawlable FAQ, city pages); redesign must keep it.
- Mobile performance matters (a previous change was made specifically to protect mobile LCP).

## Brand Commitments

- Name: Early Birds Electric (legal: Early Birds Electric, LLC). Tagline in use: "Oklahoma's Trusted Electricians."
- Keep the existing logo artwork and bird mark (`public/eb-logo*.png`, `public/logo*.svg`, `public/logo-bird*`).
- Keep lime green as the brand color: it matches the company truck and van wrap.
- Real photos are limited to the crew photo, the owner photo and the truck. Everything else is generated electrical imagery (storm, panels, wiring, generator, EV, lights) or type.
- Never state the number of reviews. Say every Google review is 5 stars.
- Keep the holiday/seasonal section while the season runs.
- Voice: plain, friendly, neighborly Oklahoma; "your neighbors in Choctaw."
- User asked for the redesign to feel more modern, positive and attractive than the current site, and for the homepage to flow as a scroll-driven story mixing moving and still scenes.

## Evidence on Hand

- Real Google reviews, all 5 stars, copied word-for-word in `src/lib/data/reviews.ts` (the count is never shown on the site); 100% Facebook recommend; BBB A+.
- License: OK License #092897 / CON-008428. Founded 2013. 500+ projects completed.
- Photos: `public/team/` (crew, truck front/side), `public/owner-headshot.png`. Generated scene video and stills in `public/scenes/`. Job photos in `public/jobs/` remain on inner pages only.
- Do not invent reviews, ratings, counts, prices, certifications or guarantees beyond these.

## Product Principles

1. Booking is one tap away on every screen, with phone and text right beside it.
2. Show the real people and real work; proof beats claims. Never inflate it: no review counts, no invented numbers.
3. Trust, speed and fair prices are told together, never one at the expense of the others.
4. A stressed visitor on a phone should know what to do within seconds.
5. Keep local SEO and page speed intact through any visual change.

## Accessibility & Inclusion

Many visitors are older homeowners on phones: readable type sizes, strong contrast, large tap targets for book/call/text.
