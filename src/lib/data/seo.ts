// SEO content for the individual service and city pages.
// Keep claims factual: only what Early Birds Electric actually does and offers.

export interface FAQ {
  q: string;
  a: string;
}

export interface ServiceSEO {
  id: string; // matches SERVICES[].id
  slug: string; // URL: /services/<slug>
  keyword: string; // main search phrase, e.g. "panel upgrade"
  metaTitle: string;
  metaDesc: string;
  h1: string;
  intro: string[];
  signsTitle: string;
  signs: string[];
  faqs: FAQ[];
  related: string[]; // other service slugs
  photo?: { src: string; alt: string; caption: string }; // real Early Birds job photo shown on the page
}

export const SERVICE_SEO: ServiceSEO[] = [
  {
    id: "residential",
    slug: "residential-electrician",
    keyword: "residential electrician",
    metaTitle: "Residential Electrician in Oklahoma City",
    metaDesc:
      "Licensed residential electrician serving Oklahoma City and the metro. Outlets, lighting, ceiling fans, safety inspections and more. Call or text (405) 615-8414.",
    h1: "Residential Electrician in Oklahoma City",
    intro: [
      "Early Birds Electric is a licensed residential electrician serving homeowners across the Oklahoma City metro. From adding an outlet to wiring a whole addition, we handle the electrical work in your home safely, cleanly and up to code.",
      "We're locally owned and based in Choctaw, so our trucks are already working in your area. You get a straight answer, an upfront price, and an electrician who treats your home with respect.",
    ],
    signsTitle: "Common home electrical jobs we handle",
    signs: [
      "Adding or moving outlets and switches",
      "Installing ceiling fans, light fixtures and dimmers",
      "Dedicated circuits for appliances, shops and hot tubs",
      "GFCI and AFCI protection for kitchens, baths and bedrooms",
      "Whole-home electrical safety inspections",
      "Wiring for remodels, additions and garages",
    ],
    faqs: [
      {
        q: "Do you do small residential electrical jobs?",
        a: "Yes. No job is too small, whether it's one outlet, a light fixture or a breaker that keeps tripping. Many of our home repairs are flat-rate, so you know the price before we start.",
      },
      {
        q: "Are your electricians licensed in Oklahoma?",
        a: "Yes. Early Birds Electric, LLC is a licensed Oklahoma electrical contractor (OK License #092897 / CON-008428) and fully insured.",
      },
      {
        q: "Can I get a price before you come out?",
        a: "For many jobs, yes. Send us photos through our virtual estimate form or text us and we'll give you a fair, upfront price.",
      },
    ],
    related: ["electrical-repairs", "lighting-installation", "panel-upgrades"],
  },
  {
    id: "commercial",
    slug: "commercial-electrician",
    keyword: "commercial electrician",
    metaTitle: "Commercial Electrician in Oklahoma City",
    metaDesc:
      "Commercial electrical contractor for OKC businesses: office and retail wiring, lighting, buildouts and code upgrades. Licensed and insured. Call (405) 615-8414.",
    h1: "Commercial Electrician in Oklahoma City",
    intro: [
      "Early Birds Electric provides commercial electrical service for offices, retail spaces, shops and small businesses across the Oklahoma City metro. We work around your schedule to keep your doors open while the job gets done.",
      "From a tenant buildout to new lighting or a code-compliance upgrade, our licensed electricians handle the wiring, permits and inspections so you can focus on running your business.",
    ],
    signsTitle: "Commercial electrical services",
    signs: [
      "Office and retail wiring and lighting",
      "Tenant finish-outs and buildouts",
      "LED lighting upgrades and retrofits",
      "Dedicated circuits for equipment",
      "Code compliance corrections and inspections",
      "Exterior and parking lot lighting",
    ],
    faqs: [
      {
        q: "Can you work after hours so we don't have to close?",
        a: "In many cases, yes. Tell us your business hours and we'll plan the work to keep disruption to a minimum.",
      },
      {
        q: "Do you pull commercial permits?",
        a: "Yes. We handle the permits and schedule the inspections for the work we do.",
      },
      {
        q: "Do you work with general contractors?",
        a: "Yes. We coordinate with builders and general contractors on buildouts and new construction.",
      },
    ],
    related: ["lighting-installation", "new-construction-wiring", "electrical-troubleshooting"],
    photo: {
      src: "/jobs/commercial-panels.jpg",
      alt: "Commercial electrical panels in a business building serviced by Early Birds Electric",
      caption: "Commercial distribution panels on a business job.",
    },
  },
  {
    id: "panel-upgrades",
    slug: "panel-upgrades",
    keyword: "panel upgrade",
    metaTitle: "Electrical Panel Upgrade & Replacement in Oklahoma City",
    metaDesc:
      "Electrical panel upgrades, breaker box replacement and 200-amp service upgrades in Oklahoma City. Permitted, inspected work by a licensed electrician. Call or text (405) 615-8414.",
    h1: "Electrical Panel Upgrades in Oklahoma City",
    intro: [
      "Your electrical panel (the breaker box) is the heart of your home's power. Older panels, and panels that are simply too small for today's appliances, EV chargers and HVAC systems, can overheat, trip constantly or become a fire risk.",
      "Early Birds Electric replaces outdated panels and upgrades homes to 200-amp service across the Oklahoma City metro, from Edmond and Yukon to Norman, Moore, Midwest City and Del City. We pull the permit, coordinate with the utility when needed, and leave you with a clean, labeled panel that's ready for the future.",
      "Some older homes still have panel brands that home inspectors and insurance companies commonly flag, like Federal Pacific (Stab-Lok) and Zinsco. If yours is one of them, or you're not sure, send us a photo of the panel and we'll tell you honestly whether it needs to be replaced.",
    ],
    signsTitle: "Signs you may need a panel upgrade",
    signs: [
      "Breakers trip often or won't stay reset",
      "Your home still has a 100-amp (or smaller) service",
      "Lights dim when the AC or a big appliance turns on",
      "The panel is warm, buzzing, rusty or shows scorch marks",
      "You're adding an EV charger, hot tub, shop or addition",
      "Your insurance company or home inspector flagged the panel",
      "You have an older Federal Pacific or Zinsco panel, or still have fuses",
    ],
    faqs: [
      {
        q: "What's the difference between a panel replacement and a panel upgrade?",
        a: "A panel replacement swaps an old or unsafe breaker box for a new one, usually at the same size. A panel upgrade also increases how much power your home can use, most often from 100 amps to 200 amps. Many jobs are both.",
      },
      {
        q: "How long does a panel upgrade take?",
        a: "Most panel replacements are done in one day. Your power will be off for part of that day while we swap the panel.",
      },
      {
        q: "Do you handle the permit and inspection?",
        a: "Yes. We pull the permit and schedule the inspection, and we coordinate with the utility if the meter needs to be disconnected.",
      },
      {
        q: "Do I need 200-amp service?",
        a: "Many homes do, especially if you're adding an EV charger, electric HVAC or a shop. We'll look at your current load and tell you honestly what you need.",
      },
      {
        q: "Should I replace a Federal Pacific or Zinsco panel?",
        a: "These panels are often flagged by home inspectors and insurance companies. Send us a photo of your panel and its label, and we'll tell you what you have and whether we recommend replacing it.",
      },
      {
        q: "How much does a panel upgrade cost in Oklahoma City?",
        a: "It depends on your panel size, where the meter and panel are, and whether the service from the utility needs to change. Text us a photo of your panel and meter and we can usually give you an upfront price before we come out.",
      },
    ],
    related: ["ev-charger-installation", "home-rewiring", "generator-installation"],
    photo: {
      src: "/jobs/panel-upgrade-labeled.jpg",
      alt: "New residential electrical panel with every breaker labeled by Early Birds Electric",
      caption: "A finished panel replacement with every circuit clearly labeled.",
    },
  },
  {
    id: "electrical-repairs",
    slug: "electrical-repairs",
    keyword: "electrical repair",
    metaTitle: "Electrical Repair in Oklahoma City",
    metaDesc:
      "Fast electrical repairs in Oklahoma City: dead outlets, tripping breakers, flickering lights and damaged wiring. Flat-rate pricing. Call or text (405) 615-8414.",
    h1: "Electrical Repair in Oklahoma City",
    intro: [
      "Dead outlets, flickering lights, breakers that keep tripping or a switch that feels warm are all signs something isn't right. Early Birds Electric finds the cause and fixes it safely, so the problem doesn't come back.",
      "Most of our repairs are priced flat-rate, so you know the cost before the work starts. We serve homes and businesses across the Oklahoma City metro.",
    ],
    signsTitle: "Electrical problems we fix",
    signs: [
      "Outlets or switches that stopped working",
      "Breakers that trip again and again",
      "Flickering or dimming lights",
      "Warm, buzzing or discolored outlets and switches",
      "Burning smell or sparks from an outlet",
      "Damaged wiring from pests, storms or DIY work",
    ],
    faqs: [
      {
        q: "Is a burning smell from an outlet an emergency?",
        a: "Yes. Stop using the outlet, turn off that breaker if you can do so safely, and text or call us right away. If you see smoke or flames, call 911 first.",
      },
      {
        q: "Do you charge a trip fee?",
        a: "If we only diagnose the problem, there's a service call fee. When we do the repair, the flat-rate price covers it.",
      },
      {
        q: "Do you repair commercial electrical too?",
        a: "Yes. We handle repairs for homes and businesses.",
      },
    ],
    related: ["electrical-troubleshooting", "emergency-electrician", "residential-electrician"],
  },
  {
    id: "generator",
    slug: "generator-installation",
    keyword: "generator installation",
    metaTitle: "Generator Installation in Oklahoma City",
    metaDesc:
      "Standby and portable generator installation in Oklahoma City, with transfer switches and safe hookups for storm season. Call or text (405) 615-8414.",
    h1: "Generator Installation in Oklahoma City",
    intro: [
      "Oklahoma storms, ice and high winds can knock the power out for hours or days. A properly installed generator keeps your lights, fridge, well pump and HVAC running when the grid goes down.",
      "Early Birds Electric installs standby generators and safe hookups for portable generators, including transfer switches and interlock kits, so you never have to run extension cords through a window or back-feed your home.",
    ],
    signsTitle: "Generator services",
    signs: [
      "Whole-home standby generator hookup",
      "Transfer switch installation",
      "Generator interlock kits and inlet boxes for portable generators",
      "Choosing which circuits to back up",
      "Permits and inspections",
      "Ongoing service and maintenance",
    ],
    faqs: [
      {
        q: "Can I plug my portable generator into my house?",
        a: "Only through a transfer switch or an approved interlock kit. Back-feeding through an outlet is dangerous for you and for utility workers. We install the right hookup so you can do it safely.",
      },
      {
        q: "What size generator do I need?",
        a: "It depends on what you want to run during an outage. We'll walk through your must-have circuits and help you pick the right setup.",
      },
      {
        q: "How long does a generator hookup take?",
        a: "A transfer switch or interlock for a portable generator is usually done in a day. Standby generator installs depend on the unit and site prep.",
      },
    ],
    related: ["generator-maintenance", "surge-protection", "panel-upgrades"],
    photo: {
      src: "/jobs/generator-install.jpg",
      alt: "Generac standby generator and transfer switch installed beside a brick home by Early Birds Electric",
      caption: "A standby generator and transfer switch installed next to the meter.",
    },
  },
  {
    id: "generator-maintenance",
    slug: "generator-maintenance",
    keyword: "generator maintenance",
    metaTitle: "Generator Tune-Ups & Repair in OKC",
    metaDesc:
      "Generator tune-ups, winter checkups and repairs in Oklahoma City. Make sure your standby generator starts when the power goes out. Call or text (405) 615-8414.",
    h1: "Generator Tune-Ups & Maintenance in Oklahoma City",
    intro: [
      "A standby generator can sit for months without running a real load, and the first time anyone finds out it won't start is during an ice storm. A tune-up before winter is the easiest way to make sure your backup power actually works when the grid goes down.",
      "Early Birds Electric services and repairs home generators and transfer switches across the Oklahoma City metro. We check it over, fix what we find, and tell you honestly if anything needs attention before the next outage.",
    ],
    signsTitle: "Signs your generator needs service",
    signs: [
      "It's been a year or more since its last tune-up",
      "It didn't start, or struggled, during the last outage",
      "A warning light or error code is showing on the unit",
      "The weekly exercise cycle isn't running",
      "The transfer switch didn't switch over on its own",
      "You just bought a home that came with a generator",
    ],
    faqs: [
      {
        q: "How often should a generator get a tune-up?",
        a: "Most standby generators should be serviced at least once a year, and fall is the best time, before winter storms. Generators that ran for a long outage may need service sooner.",
      },
      {
        q: "Do you work on generators you didn't install?",
        a: "Yes. Text or call us with the brand and model and we'll let you know how we can help.",
      },
      {
        q: "My generator won't start. Can you fix it?",
        a: "Yes. We troubleshoot generators and transfer switches that won't start or won't switch over, and give you an upfront price before we do the repair.",
      },
    ],
    related: ["generator-installation", "surge-protection", "emergency-electrician"],
  },
  {
    id: "surge-protection",
    slug: "surge-protection",
    keyword: "whole house surge protector",
    metaTitle: "Whole-Home Surge Protectors in OKC",
    metaDesc:
      "Whole-home surge protector installation in Oklahoma City. Protect your HVAC, appliances and electronics from power surges. Call or text (405) 615-8414.",
    h1: "Whole-Home Surge Protection in Oklahoma City",
    intro: [
      "Power surges don't only come from lightning. When the power comes back on after an Oklahoma storm or ice outage, the jump in voltage can damage TVs, computers, HVAC systems, refrigerators and anything else with a circuit board.",
      "Early Birds Electric installs whole-home surge protectors right at your electrical panel, so the whole house is protected at once, not just what's plugged into a power strip. It's a quick install done by a licensed electrician.",
    ],
    signsTitle: "Why homeowners add surge protection",
    signs: [
      "Your area loses power often during storms or ice",
      "You've had electronics or appliances fail after an outage",
      "You have an expensive HVAC system, smart appliances or a home office",
      "Lights flicker or dim when power is restored",
      "You're adding a generator or replacing your panel",
      "Power strips only protect what's plugged into them",
    ],
    faqs: [
      {
        q: "What does a whole-home surge protector do?",
        a: "It's installed at your main electrical panel and limits voltage spikes coming into the house, which helps protect hardwired equipment like your HVAC and appliances as well as everything plugged into outlets.",
      },
      {
        q: "Do I still need power strips?",
        a: "A whole-home surge protector is the first line of defense. Plug-in surge strips are still a good second layer for sensitive electronics like computers and TVs.",
      },
      {
        q: "How long does the install take?",
        a: "Most whole-home surge protector installs are done in a single visit. Text or call us and we'll give you an upfront price.",
      },
    ],
    related: ["panel-upgrades", "generator-maintenance", "generator-installation"],
  },
  {
    id: "ev-charger",
    slug: "ev-charger-installation",
    keyword: "EV charger installation",
    metaTitle: "EV Charger Installation in Oklahoma City",
    metaDesc:
      "Level 2 home EV charger installation in Oklahoma City. Dedicated 240V circuit, permit and inspection, any EV brand. Call or text (405) 615-8414.",
    h1: "EV Charger Installation in Oklahoma City",
    intro: [
      "A Level 2 home charger can fully charge most electric vehicles overnight. Early Birds Electric installs Level 2 EV chargers for Tesla, Ford, Chevy, Rivian and every other brand across the Oklahoma City metro.",
      "We check whether your panel can handle the load, run a dedicated 240-volt circuit to your garage or driveway, mount the charger or install the outlet, and handle the permit and inspection.",
    ],
    signsTitle: "What's included in an EV charger install",
    signs: [
      "Load check of your electrical panel",
      "Dedicated 240V circuit sized for your charger",
      "Hardwired charger or NEMA 14-50 outlet",
      "Indoor garage or outdoor-rated installs",
      "Panel upgrade if your service is too small",
      "Permit and inspection",
    ],
    faqs: [
      {
        q: "Do I need a panel upgrade for an EV charger?",
        a: "Not always. Many homes have room for the circuit. If your panel is full or your service is too small, we'll explain the options, including load management or a panel upgrade.",
      },
      {
        q: "Hardwired charger or outlet: which is better?",
        a: "Both work. Hardwired chargers can usually charge a little faster and hold up well outdoors. A 14-50 outlet lets you plug in the mobile charger that came with your car. We'll help you choose.",
      },
      {
        q: "Can you install a charger outside?",
        a: "Yes. We use outdoor-rated equipment and wiring methods for driveway and carport installs.",
      },
    ],
    related: ["panel-upgrades", "residential-electrician", "generator-installation"],
  },
  {
    id: "lighting",
    slug: "lighting-installation",
    keyword: "lighting installation",
    metaTitle: "Lighting Installation in Oklahoma City",
    metaDesc:
      "Recessed LED lighting, light fixtures, ceiling fans, outdoor security and landscape lighting installed in Oklahoma City. Call or text (405) 615-8414.",
    h1: "Lighting Installation in Oklahoma City",
    intro: [
      "Good lighting changes how a home feels and how safe it is at night. Early Birds Electric installs indoor and outdoor lighting across the Oklahoma City metro, from a single fixture to a full recessed LED layout.",
      "We plan the layout with you, run new circuits when needed, and add dimmers and smart switches so your lighting works the way you want it to.",
    ],
    signsTitle: "Lighting we install",
    signs: [
      "Recessed (can) LED lighting",
      "Light fixtures, chandeliers and pendants",
      "Ceiling fans, including new fan boxes",
      "Outdoor security and motion lights",
      "Landscape and porch lighting",
      "Dimmers and smart switches",
    ],
    faqs: [
      {
        q: "Can you add recessed lights to a finished ceiling?",
        a: "Yes. In most homes we can add LED recessed lights through the ceiling with very little drywall repair.",
      },
      {
        q: "Can you hang a ceiling fan where there's only a light?",
        a: "Usually, yes. We'll make sure the box is fan-rated and replace it if it isn't.",
      },
      {
        q: "Can you put outdoor lights on a timer or motion sensor?",
        a: "Yes. We can add motion sensors, timers, photocells or smart switches to outdoor lighting.",
      },
    ],
    related: ["residential-electrician", "commercial-electrician", "electrical-repairs"],
  },
  {
    id: "troubleshooting",
    slug: "electrical-troubleshooting",
    keyword: "electrical troubleshooting",
    metaTitle: "Electrical Troubleshooting in OKC",
    metaDesc:
      "Can't find the electrical problem? Our licensed electricians diagnose tripping breakers, dead circuits and GFCI issues in Oklahoma City. Call (405) 615-8414.",
    h1: "Electrical Troubleshooting in Oklahoma City",
    intro: [
      "Some electrical problems are easy to spot. Others, like a circuit that dies at random or a breaker that trips only at night, take real testing to track down. That's where we come in.",
      "Early Birds Electric uses step-by-step testing to find the actual cause, then explains what we found and what it will cost to fix before we do any work.",
    ],
    signsTitle: "Problems we track down",
    signs: [
      "Part of the house lost power",
      "Breakers or GFCIs that trip with no clear reason",
      "Lights that flicker or outlets that work some of the time",
      "Shocks or tingles from appliances or fixtures",
      "Problems after a storm or a remodel",
      "Failed inspection items",
    ],
    faqs: [
      {
        q: "How much does troubleshooting cost?",
        a: "We charge a service call and diagnostic fee to find the problem. If you approve the repair, we quote it upfront before we start.",
      },
      {
        q: "Half my house has no power. What should I check first?",
        a: "Check your panel for a tripped breaker and reset it once. If it trips again or nothing is tripped, text or call us. It can be a loose connection, which needs a pro.",
      },
      {
        q: "Do you fix the problem the same day?",
        a: "Often, yes. Our trucks carry common parts, so many problems are diagnosed and fixed in one visit.",
      },
    ],
    related: ["electrical-repairs", "emergency-electrician", "panel-upgrades"],
  },
  {
    id: "rewiring",
    slug: "home-rewiring",
    keyword: "home rewiring",
    metaTitle: "Home Rewiring in Oklahoma City",
    metaDesc:
      "Whole-home and partial rewiring in Oklahoma City. Replace knob-and-tube, aluminum or damaged wiring with safe, code-compliant work. Call (405) 615-8414.",
    h1: "Home Rewiring in Oklahoma City",
    intro: [
      "Old wiring wears out. Knob-and-tube, early aluminum branch wiring and brittle cloth-covered wire weren't made for today's electrical loads, and some insurance companies won't cover homes that still have them.",
      "Early Birds Electric rewires homes across the Oklahoma City metro, room by room or the whole house. We plan the work to keep drywall damage low, handle the permit and inspection, and leave your home safe and up to code.",
    ],
    signsTitle: "Signs your home may need rewiring",
    signs: [
      "Knob-and-tube or cloth-covered wiring",
      "Aluminum branch-circuit wiring",
      "Two-prong outlets with no ground",
      "Frequent tripping or warm outlets and switches",
      "An insurance company or home inspector flagged the wiring",
      "Remodeling an older home",
    ],
    faqs: [
      {
        q: "How long does a whole-home rewire take?",
        a: "Most full rewires take several days, depending on the size of the home and how easy the attic and walls are to reach. We'll give you a timeline before we start.",
      },
      {
        q: "Can I stay in my home during a rewire?",
        a: "Usually, yes. We plan the work in stages and will let you know ahead of time when the power needs to be off.",
      },
      {
        q: "Can you rewire just part of the house?",
        a: "Yes. We can rewire the problem areas first and do the rest later.",
      },
    ],
    related: ["panel-upgrades", "electrical-repairs", "residential-electrician"],
    photo: {
      src: "/jobs/home-rewiring-box.jpg",
      alt: "New wiring run to an outlet box during a home rewire by Early Birds Electric",
      caption: "New wiring roughed in during a home rewire.",
    },
  },
  {
    id: "new-construction",
    slug: "new-construction-wiring",
    keyword: "new construction electrician",
    metaTitle: "New Construction Electrician in OKC",
    metaDesc:
      "New construction electrical for homes and additions in the OKC metro: rough-in, panel, finish and inspections. We work with builders. Call (405) 615-8414.",
    h1: "New Construction Electrician in Oklahoma City",
    intro: [
      "Early Birds Electric wires new homes, additions and shops across the Oklahoma City metro. We handle the full job, from temporary power and rough-in to the panel, trim-out and final inspection.",
      "We work directly with builders and homeowners, show up when the schedule says we will, and keep the job site clean.",
    ],
    signsTitle: "New construction services",
    signs: [
      "Temporary power poles",
      "Rough-in wiring",
      "Service entrance and panel installation",
      "Trim-out: devices, fixtures and fans",
      "Additions, garages and shops",
      "Inspections and builder coordination",
    ],
    faqs: [
      {
        q: "Do you work with custom home builders?",
        a: "Yes. We work with builders and owner-builders across the metro.",
      },
      {
        q: "Can you wire an addition or a detached shop?",
        a: "Yes, including running a new feeder or sub-panel if needed.",
      },
      {
        q: "Do you handle inspections?",
        a: "Yes. We schedule the rough-in and final inspections for our work.",
      },
    ],
    related: ["panel-upgrades", "commercial-electrician", "lighting-installation"],
    photo: {
      src: "/jobs/new-construction-rough-in.jpg",
      alt: "Electrical rough-in wiring in a new home under construction, wired by Early Birds Electric",
      caption: "Rough-in wiring on a new home before drywall.",
    },
  },
  {
    id: "emergency",
    slug: "emergency-electrician",
    keyword: "emergency electrician",
    metaTitle: "Emergency Electrician in Oklahoma City",
    metaDesc:
      "Electrical emergency in the OKC metro? Text or call Early Birds Electric at (405) 615-8414 for fast help with power loss, burning smells and storm damage.",
    h1: "Emergency Electrician in Oklahoma City",
    intro: [
      "Some electrical problems can't wait: a burning smell, sparks, a hot panel, or no power after a storm. Text or call Early Birds Electric and we'll get someone to you as quickly as we can.",
      "We serve the whole Oklahoma City metro from our base in Choctaw. When we arrive, we make things safe first, then explain the fix and the price before we do the repair.",
    ],
    signsTitle: "When to text or call us right away",
    signs: [
      "Burning smell, smoke or sparks from an outlet or panel",
      "A warm or buzzing electrical panel",
      "Power out in part of the house but not the neighbors'",
      "Storm damage to your meter, mast or service line",
      "Water near outlets or the panel",
      "A breaker that trips again as soon as it's reset",
    ],
    faqs: [
      {
        q: "What should I do first in an electrical emergency?",
        a: "If there's smoke or fire, get out and call 911. Otherwise, if it's safe, turn off the affected breaker or the main breaker, then text or call us at (405) 615-8414.",
      },
      {
        q: "Do you work weekends?",
        a: "Yes, for emergencies. Text or call us and we'll get back to you as fast as we can.",
      },
      {
        q: "My meter or service mast was damaged in a storm. Can you fix it?",
        a: "Yes. We repair storm-damaged meter bases and service masts and coordinate with the utility to get your power back on.",
      },
    ],
    related: ["electrical-repairs", "electrical-troubleshooting", "generator-installation"],
  },
];

export function serviceBySlug(slug: string) {
  return SERVICE_SEO.find((s) => s.slug === slug);
}

export function serviceById(id: string) {
  return SERVICE_SEO.find((s) => s.id === id);
}

export interface CitySEO {
  slug: string; // matches SERVICE_AREAS[].slug
  intro: string;
  nearby: string[]; // other city slugs
  // Local details that make this page about THIS city, not a copy of every other city page.
  // Facts only: no made-up jobs, counts or customers.
  local?: { heading: string; paras: string[] };
  localFaqs?: FAQ[];
}

export const CITY_SEO: CitySEO[] = [
  {
    slug: "oklahoma-city",
    intro:
      "Looking for an OKC electrician near you? From older neighborhoods near downtown to newer subdivisions on the edges of town, Oklahoma City homes need everything from panel upgrades to full rewires. Our licensed electricians work across OKC every week, so help is never far away.",
    nearby: ["midwest-city", "del-city", "nichols-hills", "edmond"],
    local: {
      heading: "Electrical work in Oklahoma City homes",
      paras: [
        "Oklahoma City covers a lot of ground, and its homes range from early-1900s houses in neighborhoods like Heritage Hills, Mesta Park and Crown Heights to brand-new subdivisions on the edges of town. Older homes can still have original panels, ungrounded two-prong outlets or sections of knob-and-tube or cloth-covered wiring that weren't built for today's loads.",
        "Spring storms and winter ice are a fact of life in OKC. When the power comes back after an outage, the surge can take out HVAC boards, appliances and electronics, which is why we recommend whole-home surge protection and a generator tune-up before storm season.",
      ],
    },
    localFaqs: [
      {
        q: "Do you work in older Oklahoma City neighborhoods?",
        a: "Yes. We rewire and update older OKC homes, including replacing outdated panels, adding grounded outlets and replacing knob-and-tube or cloth-covered wiring, with the permit and inspection handled for you.",
      },
      {
        q: "Do you pull electrical permits in Oklahoma City?",
        a: "Yes. When a job requires a permit, we pull it with the City of Oklahoma City and schedule the inspection.",
      },
    ],
  },
  {
    slug: "choctaw",
    intro:
      "Choctaw is our hometown and where Early Birds Electric got its start in 2013. We know the area's homes, from established neighborhoods to acreage properties and new builds, and we're usually just minutes away.",
    nearby: ["harrah", "midwest-city", "jones", "del-city"],
    local: {
      heading: "Electrical work in Choctaw homes",
      paras: [
        "Choctaw is our hometown. Early Birds Electric started here in 2013, and our crews live and work in eastern Oklahoma County every day, so we're usually minutes away.",
        "A lot of Choctaw homes sit on larger lots and acreage with detached shops, barns and well pumps. That means long circuit runs, sub-panels and outdoor wiring, along with everyday repairs, panel upgrades and generator hookups for when storms knock the power out.",
      ],
    },
    localFaqs: [
      {
        q: "Can you put a sub-panel in my shop or barn in Choctaw?",
        a: "Yes. We size and install feeders and sub-panels for detached shops, barns and garages, and handle the permit and inspection.",
      },
      {
        q: "Do you work on well pump circuits?",
        a: "Yes. We troubleshoot and repair the electrical side of well pumps, including breakers, wiring and pressure switch power, and can put the well on generator backup.",
      },
    ],
  },
  {
    slug: "edmond",
    intro:
      "Edmond homeowners call us for panel upgrades, EV charger installs, lighting and remodel wiring. Whether your home is a newer build or an established one, we bring the same licensed, permitted work.",
    nearby: ["oklahoma-city", "nichols-hills", "jones"],
    local: {
      heading: "Electrical work in Edmond homes",
      paras: [
        "Edmond is one of the few cities in the metro with its own city-owned electric utility, Edmond Electric, while some parts of the area are served by OG&E. For panel upgrades, service changes and generator hookups, we coordinate the meter disconnect and reconnect with whichever utility serves your home.",
        "Many Edmond homes are newer builds with big HVAC systems, smart appliances and home offices, which is why whole-home surge protection, EV chargers and 200-amp panel upgrades are some of the most common jobs we do here.",
      ],
    },
    localFaqs: [
      {
        q: "My home gets power from Edmond Electric. Can you still upgrade my panel?",
        a: "Yes. We pull the permit with the City of Edmond and coordinate the disconnect and reconnect with Edmond Electric or OG&E, whichever serves your address.",
      },
      {
        q: "Do you install EV chargers in Edmond?",
        a: "Yes. We install Level 2 chargers for every EV brand, check that your panel can handle the load, and handle the permit and inspection.",
      },
    ],
  },
  {
    slug: "norman",
    intro:
      "We serve Norman homes and businesses with repairs, panel upgrades, generator hookups and new construction wiring. Text or call for an upfront price before any work starts.",
    nearby: ["moore", "oklahoma-city", "del-city"],
    local: {
      heading: "Electrical work in Norman homes",
      paras: [
        "Norman homes get power from either OG&E or Oklahoma Electric Cooperative, depending on where you live. We work with both on panel upgrades, service repairs and generator hookups, so you don't have to figure out who to call.",
        "From older houses near campus to newer neighborhoods and acreage on the east side, Norman sees everything from outdated panels to long circuit runs for shops and barns. Storm season here makes generator hookups and whole-home surge protection worth considering.",
      ],
    },
    localFaqs: [
      {
        q: "Do you work with Oklahoma Electric Cooperative?",
        a: "Yes. Whether your Norman home is on OG&E or Oklahoma Electric Cooperative, we coordinate meter disconnects and reconnects for panel upgrades and service work.",
      },
      {
        q: "Can you wire a shop or barn on acreage outside Norman?",
        a: "Yes. We run feeders and sub-panels to shops, barns and outbuildings, sized for the equipment you plan to run.",
      },
    ],
  },
  {
    slug: "midwest-city",
    intro:
      "Midwest City is right next door to our Choctaw home base. Many homes here are decades old, so we do a lot of panel replacements, rewiring and outlet upgrades, along with everyday repairs.",
    nearby: ["del-city", "choctaw", "oklahoma-city", "harrah"],
    local: {
      heading: "Electrical work in Midwest City homes",
      paras: [
        "Midwest City grew up alongside Tinker Air Force Base starting in the 1940s, so a lot of its homes are now 60 to 80 years old. Original 60- and 100-amp panels, ungrounded two-prong outlets and aging wiring are common, and they weren't built for modern HVAC, kitchens and electronics.",
        "Panel upgrades, partial and whole-home rewires, and grounded outlet upgrades are some of the most common jobs here, and we're just a few minutes away from our Choctaw home base.",
      ],
    },
    localFaqs: [
      {
        q: "My Midwest City home still has two-prong outlets. Is that a problem?",
        a: "Two-prong outlets aren't grounded, which leaves you and your electronics less protected. We can add grounding or GFCI protection, or rewire the circuit, and explain the options and prices upfront.",
      },
      {
        q: "Do older Midwest City homes need a panel upgrade?",
        a: "Not always, but many original panels are 100 amps or less and are full. We'll check your panel and load and tell you honestly whether an upgrade makes sense.",
      },
    ],
  },
  {
    slug: "yukon",
    intro:
      "Yukon homeowners and businesses count on us for repairs, lighting, EV chargers and panel upgrades on the west side of the metro.",
    nearby: ["mustang", "oklahoma-city"],
    local: {
      heading: "Electrical work in Yukon homes",
      paras: [
        "Yukon sits on the west side of the metro in Canadian County, where a lot of homes are newer subdivisions and a fair number sit on acreage with shops and outbuildings. That means a mix of everyday repairs, lighting, EV chargers and sub-panels for detached garages and shops.",
        "West-side ice storms and high winds can knock power out for days. A generator hookup with a transfer switch or interlock, plus a yearly tune-up, keeps the heat and fridge running when it happens.",
      ],
    },
    localFaqs: [
      {
        q: "Can you run power to a detached shop in Yukon?",
        a: "Yes. We install feeders and sub-panels for detached garages and shops, sized for your tools and equipment, with the permit and inspection handled.",
      },
      {
        q: "Do you service generators in Yukon?",
        a: "Yes. We do generator tune-ups, repairs and transfer switch service across Yukon and Canadian County.",
      },
    ],
  },
  {
    slug: "moore",
    intro:
      "Moore knows Oklahoma storms. We install generator hookups and transfer switches, repair storm-damaged meters and service lines, and handle everyday electrical work across Moore.",
    nearby: ["norman", "oklahoma-city", "del-city"],
    local: {
      heading: "Electrical work in Moore homes",
      paras: [
        "Few cities know Oklahoma storms like Moore. After the 1999 and 2013 tornadoes, a large share of Moore was rebuilt, so many homes here have newer wiring but still lose power during spring storms and winter ice like everyone else in the metro.",
        "That's why the work we're most often asked about in Moore is backup power and protection: generator hookups and transfer switches, generator tune-ups, whole-home surge protection, and repairs to storm-damaged meter bases and service masts.",
      ],
    },
    localFaqs: [
      {
        q: "My meter base was damaged in a storm. Can you fix it in Moore?",
        a: "Yes. We repair storm-damaged meter bases and service masts, pull the permit, and coordinate with the utility to get your power back on.",
      },
      {
        q: "Should I get a whole-home surge protector in Moore?",
        a: "If your home loses power during storms, it's worth it. The surge when power comes back can damage HVAC systems and appliances, and a surge protector at the panel protects the whole house at once.",
      },
    ],
  },
  {
    slug: "jones",
    intro:
      "We serve Jones and the surrounding rural area, including acreage homes, shops and barns that need long circuit runs, sub-panels and outdoor lighting.",
    nearby: ["choctaw", "harrah", "edmond"],
    local: {
      heading: "Electrical work in Jones homes",
      paras: [
        "Jones sits in the northeast corner of Oklahoma County, with a mix of small-town homes and rural acreage. Many properties have shops, barns, outbuildings and well pumps that need power run a long way from the main panel.",
        "When ice storms hit, rural lines can be some of the last restored, so generator hookups, transfer switches and yearly generator tune-ups are some of the most useful work we do here.",
      ],
    },
    localFaqs: [
      {
        q: "Can you run power to an outbuilding far from the house?",
        a: "Yes. We plan long feeder runs with the right wire size so voltage holds up at the far end, and install a sub-panel at the building.",
      },
      {
        q: "Do you install generator hookups in Jones?",
        a: "Yes. We install transfer switches and interlock kits for portable generators, plus standby generator hookups.",
      },
    ],
  },
  {
    slug: "del-city",
    intro:
      "Del City is just down the road from our base in Choctaw. We handle repairs, panel upgrades, rewiring and safety inspections for Del City homes and businesses.",
    nearby: ["midwest-city", "oklahoma-city", "choctaw"],
    local: {
      heading: "Electrical work in Del City homes",
      paras: [
        "Del City was built up in the late 1940s and 1950s next to Tinker Air Force Base, so many homes here are 60 to 75 years old. Original panels, ungrounded two-prong outlets and aging wiring are common.",
        "Panel upgrades, partial and whole-home rewires, and grounded outlet and GFCI upgrades are some of the most common jobs here. Del City is a short drive from our Choctaw base.",
      ],
    },
    localFaqs: [
      {
        q: "My Del City home has the original panel. Should I replace it?",
        a: "If it's an older or full 100-amp panel, or a brand known for problems, it's worth having it checked. We'll look at it and tell you honestly whether it needs replacing.",
      },
      {
        q: "Can you add grounded outlets without rewiring the whole house?",
        a: "Often, yes. Depending on the wiring, we can add grounding to key circuits or use GFCI protection, and explain the options and prices upfront.",
      },
    ],
  },
  {
    slug: "nichols-hills",
    intro:
      "Many Nichols Hills homes are larger, established properties where careful work matters. We handle panel upgrades, rewiring, lighting design and remodel wiring with clean, respectful crews.",
    nearby: ["oklahoma-city", "edmond"],
    local: {
      heading: "Electrical work in Nichols Hills homes",
      paras: [
        "Nichols Hills is a small, established city surrounded by Oklahoma City, with many larger homes built from the 1930s through the 1960s. Older wiring, remodels and additions mean panels and circuits often need updating to handle today's kitchens, HVAC and lighting.",
        "We take care inside finished homes: protecting floors, working cleanly and planning around plaster and finished walls. Lighting upgrades, panel replacements, rewiring and whole-home surge protection are common requests here.",
      ],
    },
    localFaqs: [
      {
        q: "Can you update wiring in an older Nichols Hills home without tearing up the walls?",
        a: "We plan routes through attics, crawl spaces and closets to keep wall openings to a minimum, and tell you before we start where any patching will be needed.",
      },
      {
        q: "Do you pull permits in Nichols Hills?",
        a: "Yes. When a job requires a permit, we pull it and schedule the inspection.",
      },
    ],
  },
  {
    slug: "harrah",
    intro:
      "Harrah is close to home for us. We serve homes, acreage properties and shops with repairs, sub-panels, generator hookups and new construction wiring.",
    nearby: ["choctaw", "jones", "midwest-city"],
    local: {
      heading: "Electrical work in Harrah homes",
      paras: [
        "Harrah is just up the road from our home base in Choctaw, in eastern Oklahoma County. Many Harrah homes sit on acreage with shops, barns and well pumps, so a lot of our work here is long circuit runs, sub-panels and outdoor lighting.",
        "Rural power can stay out longer after storms and ice, which makes generator hookups, transfer switches and whole-home surge protection worth considering.",
      ],
    },
    localFaqs: [
      {
        q: "Can you set up a generator for my house and well pump in Harrah?",
        a: "Yes. We install transfer switches or interlock kits so you can safely run your essential circuits, including the well pump, from a generator.",
      },
      {
        q: "Do you wire new shops and barns?",
        a: "Yes. We run new feeders, install sub-panels, and wire lights and outlets in shops, barns and garages.",
      },
    ],
  },
  {
    slug: "mustang",
    intro:
      "Mustang keeps growing, and we're growing with it. We wire new construction and additions and handle repairs, EV chargers and panel upgrades for existing homes.",
    nearby: ["yukon", "oklahoma-city", "chickasha"],
    local: {
      heading: "Electrical work in Mustang homes",
      paras: [
        "Mustang, in Canadian County on the west side of the metro, has grown quickly, and many homes are newer subdivisions. Newer homes still need upgrades: EV chargers, added circuits for shops and garages, lighting and ceiling fans, and whole-home surge protection for expensive HVAC and appliances.",
        "We also wire additions and new construction in Mustang, and handle everyday repairs with an upfront price before work starts.",
      ],
    },
    localFaqs: [
      {
        q: "Can my newer Mustang home handle an EV charger?",
        a: "Most can. We check your panel's capacity and run a dedicated 240-volt circuit, or explain options if the panel is full.",
      },
      {
        q: "Do you work in Canadian County?",
        a: "Yes. We serve Mustang, Yukon and the surrounding Canadian County area.",
      },
    ],
  },
  {
    slug: "spencer",
    intro:
      "Spencer is a short drive from our base in Choctaw. We handle outlet and wiring repairs, panel upgrades, rewiring of older homes and generator hookups across Spencer.",
    nearby: ["midwest-city", "oklahoma-city", "choctaw"],
    local: {
      heading: "Electrical work in Spencer homes",
      paras: [
        "Spencer is a small city on the northeast side of the Oklahoma City metro with many older homes. Original panels, two-prong outlets and wiring that has been added onto over the years are common.",
        "Our work here is mostly repairs, safety inspections, panel upgrades and partial rewiring, plus generator hookups for storm season.",
      ],
    },
    localFaqs: [
      {
        q: "Can you do an electrical safety inspection on an older Spencer home?",
        a: "Yes. We check the panel, grounding, outlets and wiring, and give you a clear list of anything that needs attention with prices.",
      },
      {
        q: "Do you repair dead outlets and tripping breakers?",
        a: "Yes. We track down the cause and fix it, usually in one visit.",
      },
    ],
  },
  {
    slug: "nicoma-park",
    intro:
      "Nicoma Park sits right next to Choctaw, so our crews are close by. We handle everyday repairs, panel upgrades, rewiring and generator hookups for Nicoma Park homes.",
    nearby: ["choctaw", "midwest-city", "harrah"],
    local: {
      heading: "Electrical work in Nicoma Park homes",
      paras: [
        "Nicoma Park sits between Midwest City and Choctaw, right next to our home base. Many homes here are older and on larger lots, some with shops and outbuildings.",
        "Common jobs include panel upgrades, outlet and wiring repairs, sub-panels for shops and garages, and generator hookups for storm season.",
      ],
    },
    localFaqs: [
      {
        q: "How fast can you get to Nicoma Park?",
        a: "We're based next door in Choctaw, so we're usually close by. Text or call and we'll give you a time.",
      },
      {
        q: "Can you add a sub-panel to my garage or shop?",
        a: "Yes. We install feeders and sub-panels sized for your tools and equipment.",
      },
    ],
  },
  {
    slug: "goldsby",
    intro:
      "Goldsby is growing fast, and new homes need wiring done right. We handle new construction rough-in and finish, plus panel upgrades, EV chargers and generator hookups for existing homes.",
    nearby: ["norman", "moore", "chickasha"],
    local: {
      heading: "Electrical work in Goldsby homes",
      paras: [
        "Goldsby, in McClain County south of Norman, has been growing quickly, with new homes going up alongside older rural properties and acreage.",
        "We wire new construction from rough-in to final, and help existing homes with panel upgrades, EV chargers, shop and barn sub-panels, and generator hookups.",
      ],
    },
    localFaqs: [
      {
        q: "Do you wire new homes in Goldsby?",
        a: "Yes. We handle rough-in, the service and panel, trim-out and inspections, and work with builders and owner-builders.",
      },
      {
        q: "Do you serve McClain County?",
        a: "Yes. We serve Goldsby and nearby areas south of Norman.",
      },
    ],
  },
  {
    slug: "kingfisher",
    intro:
      "Early Birds Electric serves Kingfisher businesses, homeowners and builders: commercial electrical repairs and upgrades, new construction wiring, panel upgrades, generator hookups and shop wiring for acreage properties.",
    nearby: ["oklahoma-city", "edmond", "yukon"],
    local: {
      heading: "Commercial and residential electrical work in Kingfisher",
      paras: [
        "Kingfisher is about 45 minutes northwest of Oklahoma City and is the county seat of Kingfisher County. A lot of the work out here is on farms and acreage, with shops, barns, well pumps and long runs from the main service.",
        "We also work for Kingfisher businesses: offices, shops, storefronts and warehouses. That includes troubleshooting and repairs, adding circuits for new equipment, lighting upgrades, service and panel upgrades, and wiring for new builds and remodels. Tell us what's going on and we'll give you an upfront price before work starts.",
        "Because we plan our trips out this way, text or call to get on the schedule. If you can send a few photos first, we can often price the job before we drive out.",
      ],
    },
    localFaqs: [
      {
        q: "Do you do commercial electrical work in Kingfisher?",
        a: "Yes. We're a licensed commercial and residential electrical contractor. In Kingfisher we handle repairs, new circuits for equipment, lighting, panel and service upgrades, and new construction wiring for businesses.",
      },
      {
        q: "Do you travel to Kingfisher?",
        a: "Yes. We schedule work in the Kingfisher area. Text or call and we'll set a time and give you an upfront price.",
      },
      {
        q: "Can you upgrade the electrical service for my shop or business?",
        a: "Yes. If you're adding equipment or keep tripping breakers, we'll look at your load and upgrade the panel or service so it can handle it, with the permit and inspection handled for you.",
      },
      {
        q: "Can you wire a new shop or barn on my property?",
        a: "Yes. We run the feeder, install a sub-panel, and wire lights and outlets for the building.",
      },
    ],
  },
  {
    slug: "chickasha",
    intro:
      "Early Birds Electric serves Chickasha and Grady County homes and businesses: emergency electrical calls, panel upgrades, generator installs, repairs and new construction wiring, all by a licensed electrician with an upfront price.",
    nearby: ["mustang", "yukon", "norman", "goldsby"],
    local: {
      heading: "Electrical work in Chickasha homes and businesses",
      paras: [
        "Chickasha is the county seat of Grady County, about 45 minutes southwest of Oklahoma City off the H.E. Bailey Turnpike. Homes here range from older houses near downtown to newer builds and acreage outside of town, and a lot of them are working with panels and wiring that weren't built for today's loads.",
        "Most of our Chickasha calls are panel upgrades, standby generators and problems that can't wait: a breaker that won't reset, part of the house without power, or an outlet that's hot or smells like it's burning. If it's an emergency, text or call us and we'll tell you how fast we can get there.",
        "Ice storms and spring storms knock out power across Grady County. A standby generator with a proper transfer switch, plus whole-home surge protection, keeps your house running and protects your electronics when the power comes back.",
      ],
    },
    localFaqs: [
      {
        q: "Do you offer emergency electrical service in Chickasha?",
        a: "Yes. Text or call us at (405) 615-8414. Our regular hours are Monday through Friday, 7 AM to 6 PM, and we take emergency calls on weekends.",
      },
      {
        q: "Do you do panel upgrades in Chickasha?",
        a: "Yes. We replace outdated panels and upgrade Chickasha homes to 200-amp service. We pull the permit, coordinate with the utility and schedule the inspection.",
      },
      {
        q: "Can you install a standby generator in Chickasha?",
        a: "Yes. We size the generator for your home, install the transfer switch and handle the permit, so your house switches over on its own when the power goes out.",
      },
    ],
  },
];

export function cityBySlug(slug: string) {
  return CITY_SEO.find((c) => c.slug === slug);
}
