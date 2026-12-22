// "Help & Guides" pages: plain-English answers to the questions people actually type into Google
// (taken from real search terms on our ads). Each guide links to the service that fixes the problem.
// Keep it accurate and safe: simple homeowner checks only, never DIY panel work, no prices.

export interface GuideSection {
  h2: string;
  paras?: string[];
  bullets?: string[];
}

export interface Guide {
  slug: string; // URL: /guides/<slug>
  published: string; // YYYY-MM-DD, first day the guide was live
  updated: string; // YYYY-MM-DD, change this whenever the guide's content changes
  title: string; // H1
  metaTitle: string;
  metaDesc: string;
  searches: string[]; // other ways people search for this (shown as "Also searched as")
  intro: string[];
  sections: GuideSection[];
  callWhen: string[]; // when to stop and call an electrician
  safety?: string;
  faqs: { q: string; a: string }[];
  service: string; // SERVICE_SEO slug this guide sends people to
  quoteService: string; // label used on the quote form
  related: string[]; // other guide slugs
}

export const GUIDES: Guide[] = [
  {
    slug: "breaker-keeps-tripping",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Why Does My Breaker Keep Tripping?",
    metaTitle: "Breaker Keeps Tripping? 5 Causes + When to Call | OKC",
    metaDesc:
      "Breaker keeps tripping or won't reset? See the 5 most common causes, safe 2-minute checks, and when to call an OKC electrician. (405) 615-8414.",
    searches: ["breaker keeps tripping", "breaker keeps tripping after reset", "can't reset tripped breaker", "why does my circuit breaker trip", "furnace trips breaker"],
    intro: [
      "A breaker that trips is doing its job: it shuts off power before a wire can overheat. But a breaker that trips again and again is telling you something is wrong on that circuit, and it's not something to keep ignoring.",
      "Here are the most common reasons breakers trip in Oklahoma homes, what you can safely check on your own, and when it's time to have an electrician take a look.",
    ],
    sections: [
      {
        h2: "The most common reasons a breaker trips",
        bullets: [
          "Too much on one circuit: space heaters, hair dryers, microwaves and window units pulling power at the same time.",
          "A short circuit: a hot wire touching a neutral or ground wire, often inside an outlet, switch, fixture or appliance cord.",
          "A ground fault: current leaking to ground, common in kitchens, bathrooms, garages and outdoors where there's moisture.",
          "A failing appliance: a furnace blower, AC unit, well pump or refrigerator with a bad motor can trip a breaker every time it starts.",
          "A worn-out breaker: breakers can weaken with age and start tripping below their rating.",
          "Loose or damaged wiring: loose connections create heat and can trip arc-fault (AFCI) breakers.",
        ],
      },
      {
        h2: "What you can safely check yourself",
        bullets: [
          "Unplug everything on that circuit, then reset the breaker by pushing it fully to OFF and then back to ON.",
          "Plug things back in one at a time. If it trips when one item is plugged in or turned on, that item is the likely problem.",
          "Move heavy loads like space heaters to a different circuit.",
          "If the breaker trips right away with nothing plugged in, stop resetting it and call an electrician.",
        ],
      },
      {
        h2: "Why a breaker that won't reset is a bigger deal",
        paras: [
          "If a breaker trips the moment you turn it back on, or won't stay on at all, there's usually a short in the wiring or a failed breaker. Resetting it over and over can damage wiring and is a fire risk. That's the point to leave it off and get it checked.",
        ],
      },
    ],
    callWhen: [
      "The breaker trips immediately with nothing plugged in",
      "You smell burning, see scorch marks or the panel feels warm",
      "The same breaker trips several times a week",
      "A furnace, AC or other hardwired appliance trips it every time it starts",
      "The breaker won't reset or feels loose",
    ],
    safety: "Never tape a breaker on, swap in a bigger breaker, or take the panel cover off. A larger breaker on the same wire can let the wire overheat.",
    faqs: [
      { q: "Is it dangerous if my breaker keeps tripping?", a: "A tripping breaker is protecting you, but repeated tripping means there's an overload, short or fault that should be found and fixed. If it trips right away or you notice heat or a burning smell, leave it off and call an electrician." },
      { q: "Can a breaker just go bad?", a: "Yes. Breakers wear out and can start tripping too easily or fail to reset. An electrician can test the breaker and the circuit to tell whether it's the breaker or something on the circuit." },
      { q: "Why does my furnace or AC trip the breaker?", a: "Usually a motor, capacitor or wiring problem in the unit, or a breaker that's the wrong size or worn out. We can test the circuit and breaker and tell you whether you need an electrician or your HVAC company." },
      { q: "How fast can you come out?", a: "Text or call (405) 615-8414 and tell us what's happening. We'll get you on the schedule as soon as we can and give you an upfront price before any work starts." },
    ],
    service: "electrical-troubleshooting",
    quoteService: "Breaker Keeps Tripping",
    related: ["outlet-not-working", "power-out-in-part-of-house", "signs-you-need-a-new-electrical-panel"],
  },
  {
    slug: "outlet-not-working",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Outlet Not Working? Common Causes and Fixes",
    metaTitle: "Outlet Not Working? Check These 4 Things First | OKC",
    metaDesc:
      "Outlet dead but the breaker isn't tripped? Check these 4 things first. Still out? A licensed OKC electrician can fix it. Call or text (405) 615-8414.",
    searches: ["outlet not working", "bathroom outlet stopped working", "outlet has power but nothing works when plugged in", "no power to outlets", "some outlets in house not working"],
    intro: [
      "A dead outlet is one of the most common calls we get. Sometimes it's a two-second fix like a tripped GFCI. Other times it's a loose wire inside the wall that needs a licensed electrician.",
      "Work through these simple checks first. If the outlet still isn't working, or you notice heat, buzzing or scorch marks, call us.",
    ],
    sections: [
      {
        h2: "Check these first",
        bullets: [
          "Look for a tripped GFCI outlet (the one with TEST and RESET buttons). One GFCI can protect other outlets down the line, often in a different bathroom, the garage, or outside. Press RESET firmly.",
          "Check your panel for a tripped breaker. A tripped breaker sits in the middle or the OFF position. Push it fully OFF, then ON.",
          "Check for a wall switch. Some outlets are wired to a light switch, often only the top or bottom half.",
          "Try a lamp you know works, to rule out the device you were plugging in.",
        ],
      },
      {
        h2: "Why several outlets stop working at once",
        paras: [
          "Outlets are wired in a chain. When a connection loosens at one outlet, every outlet after it on that circuit can go dead, even though the breaker isn't tripped. This is especially common with \"back-stabbed\" connections in homes built in the last few decades. Finding the loose connection takes testing, and it should be fixed because loose connections create heat.",
        ],
      },
      {
        h2: "When the outlet has power but nothing works",
        paras: [
          "If a tester shows power but plugs don't run anything, the outlet's internal contacts may be worn, or there's an open neutral or loose wire behind it. Worn outlets that don't grip plugs tightly can also overheat. Replacing the outlet and tightening the connections usually solves it.",
        ],
      },
    ],
    callWhen: [
      "The outlet is warm, discolored or smells like burning",
      "You hear buzzing or crackling",
      "Several outlets went dead and no breaker or GFCI is tripped",
      "The GFCI won't reset",
      "Lights dim or flicker when something is plugged in",
    ],
    safety: "Don't open the outlet box or replace outlets yourself while the circuit is live. Loose wiring is a common cause of house fires.",
    faqs: [
      { q: "Why did my bathroom outlet stop working?", a: "Most often a GFCI outlet somewhere else tripped. Bathroom outlets are frequently protected by a single GFCI that can be in another bathroom, the garage or outside. Press RESET on each GFCI you can find. If none reset it, call us." },
      { q: "Is a dead outlet dangerous?", a: "The outlet itself usually isn't, but the reason it died can be. A loose connection in the wall can arc and heat up. If an outlet died suddenly, especially along with others, it's worth having it checked." },
      { q: "Do you replace old two-prong outlets?", a: "Yes. We can replace outlets, add GFCI protection where it's required, and add grounded outlets where the wiring allows. We'll explain your options and give you an upfront price." },
    ],
    service: "electrical-repairs",
    quoteService: "Outlet Not Working",
    related: ["gfci-outlet-keeps-tripping", "breaker-keeps-tripping", "power-out-in-part-of-house"],
  },
  {
    slug: "gfci-outlet-keeps-tripping",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "GFCI Outlet Keeps Tripping or Won't Reset",
    metaTitle: "GFCI Keeps Tripping or Won't Reset? Try This First | OKC",
    metaDesc:
      "GFCI outlet won't reset or keeps tripping, even after rain? See the usual causes, what to try first, and when to call an electrician. (405) 615-8414.",
    searches: ["gfci outlet keeps tripping", "gfci won't reset", "electric outlet keeps tripping", "gfci trips when it rains", "outdoor outlet keeps tripping"],
    intro: [
      "GFCI outlets protect you from shock in kitchens, bathrooms, garages and outdoors. When one keeps tripping, it's usually sensing moisture, a failing appliance or a wiring problem somewhere on the line.",
    ],
    sections: [
      {
        h2: "Common causes",
        bullets: [
          "Moisture in an outdoor or garage outlet, especially after rain or ice. Outdoor outlets need in-use (bubble) covers.",
          "An appliance with a small leak to ground: freezers, pressure washers, pool pumps and older power tools are common culprits.",
          "A worn-out GFCI. They don't last forever and can start tripping for no reason or stop resetting.",
          "Too many outlets or long runs downstream of one GFCI.",
          "Wiring damage or a loose connection on the protected circuit.",
        ],
      },
      {
        h2: "What to try",
        bullets: [
          "Unplug everything from that GFCI and every outlet it protects, then press RESET.",
          "If it holds, plug items back in one at a time to find the one that trips it.",
          "If an outdoor outlet trips after rain, let it dry out and check that the cover closes properly.",
          "If it won't reset at all with nothing plugged in, the GFCI may have failed or there's a wiring fault. Call an electrician.",
        ],
      },
    ],
    callWhen: [
      "It won't reset with nothing plugged in",
      "It trips every time it rains",
      "It feels warm or looks scorched",
      "You can't find which GFCI controls the dead outlets",
    ],
    faqs: [
      { q: "Can I just replace the GFCI with a regular outlet?", a: "No. GFCI protection is required by code in kitchens, bathrooms, garages, outdoors and other wet areas because it prevents electrocution. We can replace a failed GFCI or move protection to the breaker if that's a better fit." },
      { q: "Why does my freezer in the garage trip the GFCI?", a: "Older freezers and refrigerators can leak a small amount of current that a GFCI sees as a fault. We can look at the circuit and the appliance and recommend a safe, code-compliant fix." },
    ],
    service: "electrical-repairs",
    quoteService: "GFCI Outlet Problem",
    related: ["outlet-not-working", "breaker-keeps-tripping"],
  },
  {
    slug: "lights-flickering",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Why Are My Lights Flickering?",
    metaTitle: "Lights Flickering? Harmless vs. Dangerous Signs | OKC",
    metaDesc:
      "Flickering lights can be a loose bulb or a loose connection that's a fire risk. Learn how to tell the difference and when to call an OKC electrician.",
    searches: ["lights flickering in house", "led can lights flickering", "light flickering on and off", "lights dim when ac turns on", "whole house lights flickering"],
    intro: [
      "Flickering lights can be as simple as a loose bulb or a dimmer that doesn't match your LED bulbs. But flickering across the whole house, or lights that dim and brighten, can point to a loose connection that needs attention.",
    ],
    sections: [
      {
        h2: "If it's just one light",
        bullets: [
          "Tighten the bulb (with the light off and cool).",
          "Try a different bulb. Cheap LEDs flicker more than quality ones.",
          "LEDs on an older dimmer often flicker. A dimmer rated for LED bulbs usually fixes it.",
          "If a fixture keeps flickering with good bulbs, the switch or fixture connection may be loose.",
        ],
      },
      {
        h2: "If lights flicker all over the house",
        paras: [
          "Flickering or dimming in many rooms at once points to a problem with a main connection: in the panel, the meter, or the utility's service wires. Lights that get brighter in some rooms while dimming in others are a classic sign of a loose neutral, which can damage electronics and appliances.",
          "A brief dim when a big motor starts (like the AC) can be normal. Noticeable dimming every time, or lights that stay dim, should be checked.",
        ],
      },
    ],
    callWhen: [
      "Lights flicker in several rooms at once",
      "Some lights get brighter while others dim",
      "Flickering comes with buzzing, warm switches or a burning smell",
      "Lights dim a lot every time the AC, dryer or microwave runs",
    ],
    safety: "If lights across the house are flickering along with brightening and dimming, unplug sensitive electronics and call an electrician. If you suspect a problem with the meter or service wires, call your utility as well.",
    faqs: [
      { q: "Are flickering lights dangerous?", a: "One flickering bulb usually isn't. Flickering throughout the house can mean a loose connection that creates heat, so it should be checked by a licensed electrician." },
      { q: "Why do my new LED can lights flicker?", a: "The most common reasons are a dimmer that isn't LED-compatible or bulbs and dimmers that don't work well together. We can install the right dimmers and fixtures so they run smoothly." },
    ],
    service: "electrical-troubleshooting",
    quoteService: "Lights Flickering",
    related: ["power-out-in-part-of-house", "breaker-keeps-tripping", "signs-you-need-a-new-electrical-panel"],
  },
  {
    slug: "power-out-in-part-of-house",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Power Out in Half the House? Here's What to Check",
    metaTitle: "Half the House Has No Power, No Breaker Tripped? Do This",
    metaDesc:
      "Power out in part of the house but no breakers tripped? Here's what's going on, what to check in 5 minutes, and when to call. OKC: (405) 615-8414.",
    searches: ["half my house has no power", "power out in part of house", "power out in half of house", "some rooms have no power", "electrical problem in house"],
    intro: [
      "When some rooms lose power but others still work, it's usually one of three things: a tripped breaker, a tripped GFCI, or a problem with one of the two \"legs\" of power coming into your home. That last one needs a professional or your utility.",
    ],
    sections: [
      {
        h2: "Safe checks to try",
        bullets: [
          "Check the panel for any tripped breakers and reset them (fully OFF, then ON).",
          "Press RESET on GFCI outlets in bathrooms, the kitchen, garage and outside.",
          "Ask a neighbor if they have power, in case it's a utility problem on your street.",
        ],
      },
      {
        h2: "Why half the house can lose power",
        paras: [
          "Homes get power on two separate legs. If one leg fails, from a bad main breaker, a loose connection at the meter or panel, or damaged service wires, roughly half your circuits go dead. You may also notice 240-volt appliances like the dryer, range or AC running weakly or not at all.",
          "This is common after storms and ice, when tree limbs pull on the service drop. It isn't something to fix yourself.",
        ],
      },
    ],
    callWhen: [
      "No breakers or GFCIs are tripped but rooms are still dead",
      "The dryer, oven or AC won't run right",
      "Lights in working rooms are dim or flickering",
      "You smell burning near the panel or meter",
      "A storm damaged the wires to your house",
    ],
    safety: "Stay away from downed or sagging service wires and call your utility. The meter and service wires before your panel belong to the utility; we handle everything from the meter base into your home.",
    faqs: [
      { q: "Is it the power company or an electrician?", a: "If your neighbors are out too, it's the utility. If only part of your home is out and no breaker is tripped, call us. We'll test the panel and meter base and coordinate with the utility if their side is the problem." },
      { q: "Can you fix storm damage to my meter or service line?", a: "Yes. We repair storm-damaged meter bases, service masts and panels and coordinate with the utility to reconnect power." },
    ],
    service: "emergency-electrician",
    quoteService: "Power Out in Part of House",
    related: ["breaker-keeps-tripping", "lights-flickering", "outlet-not-working"],
  },
  {
    slug: "what-size-generator-do-i-need",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "What Size Generator Do I Need for My House?",
    metaTitle: "What Size Generator for a 2,000 Sq Ft House? (Chart) | OKC",
    metaDesc:
      "Quick sizing chart for whole-house and portable generators by house size and what you want to run, plus the mistakes that leave you short on power.",
    searches: ["what size generator do i need for my house", "how big of a generator do i need", "generator for 2000 sq ft house", "how big of a generator for 200 amp service", "what size generator will run a house"],
    intro: [
      "The right generator size depends less on square footage and more on what you want running when the power goes out. Covering the essentials takes a much smaller generator than running the whole house, AC included.",
    ],
    sections: [
      {
        h2: "Decide what you want to power",
        bullets: [
          "Essentials only: refrigerator, freezer, furnace blower, some lights, Wi-Fi and phone chargers, well pump if you have one.",
          "Most of the house: essentials plus more lights and outlets, microwave, TV, garage door.",
          "Whole house: everything above plus central AC or heat pump, electric water heater, dryer or range.",
        ],
      },
      {
        h2: "The big items drive the size",
        paras: [
          "Central air conditioners, heat pumps, electric water heaters, electric ranges and well pumps use the most power, and motors need extra power for a moment when they start. A whole-house generator sized to run the AC needs to be much larger than one that only keeps the fridge and furnace going.",
          "Home standby generators commonly range from about 10 kW to 26 kW, and larger homes with all-electric appliances can need more. Portable generators connected through an interlock or transfer switch are a lower-cost way to cover the essentials.",
        ],
      },
      {
        h2: "How we size it",
        paras: [
          "We look at your panel, your major appliances and what you want backed up, and do a load calculation so the generator isn't too small to start your AC or too big for what you need. Then we give you an upfront price for the generator and installation.",
        ],
      },
    ],
    callWhen: [
      "You're choosing between a portable and a standby generator",
      "You want to know if your AC can run on backup power",
      "You have a well pump or all-electric home",
      "You already own a generator and want it hooked up safely",
    ],
    faqs: [
      { q: "Is a 2,000 sq ft house going to need a huge generator?", a: "Not necessarily. Square footage matters less than your appliances. A 2,000 sq ft home with gas heat can need far less than the same size home with an electric furnace and water heater. A load calculation gives the real answer." },
      { q: "Can a portable generator run my whole house?", a: "Usually not the whole house, but with an interlock or transfer switch it can safely run your essentials through your panel. That's often the most affordable backup option." },
      { q: "Do you install Generac and other brands?", a: "Yes. We install and service standby generators and transfer switches. Text or call us and we'll help you choose the right size and give you an upfront price." },
    ],
    service: "generator-installation",
    quoteService: "Generator Sizing & Install",
    related: ["whole-house-generator-cost", "portable-generator-hookup", "generator-wont-start"],
  },
  {
    slug: "whole-house-generator-cost",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "What Goes Into the Cost of a Whole-House Generator?",
    metaTitle: "Whole-House Generator Cost Installed (2026) | Oklahoma City",
    metaDesc:
      "What goes into whole-house generator cost in Oklahoma City: unit, transfer switch, gas line, pad and permit, and what changes the price. Free quote.",
    searches: ["whole house generator cost with installation", "generac generator cost", "how much does a whole home generac generator cost", "generac 22kw installed price", "cost of a whole house generator"],
    intro: [
      "The price of a whole-house generator depends on a lot more than the sticker price of the unit. Installation can vary a lot from home to home, so the honest answer is: it depends on your house. Here's what affects the total, so you know what to ask about.",
    ],
    sections: [
      {
        h2: "What changes the price",
        bullets: [
          "Generator size: a unit that runs the whole house, including central AC, costs more than one sized for essentials.",
          "Transfer switch: whole-house automatic transfer switches cost more than essential-circuit switches.",
          "Fuel: natural gas line or propane tank setup, and how far the generator sits from the gas meter or tank.",
          "Electrical distance: how far the generator is from your panel and meter.",
          "Your panel: older or full panels may need upgrades to connect a generator safely.",
          "Permits, inspection and a proper pad or base.",
        ],
      },
      {
        h2: "Ways to lower the cost",
        bullets: [
          "Back up essential circuits instead of the whole house.",
          "Use a portable generator with an interlock or manual transfer switch.",
          "Place the generator close to the gas meter and panel when code allows.",
        ],
      },
      {
        h2: "Get a real number",
        paras: [
          "Online price ranges can't account for your panel, your gas line or where the unit needs to sit. Send us a few photos of your panel, meter and the area where you'd want the generator, and we'll give you an upfront quote.",
        ],
      },
    ],
    callWhen: [
      "You want an exact price for your home",
      "You're comparing standby vs. portable",
      "Your panel is older or full",
    ],
    faqs: [
      { q: "Does the price include installation?", a: "Our quotes include the electrical installation, transfer switch and permits so there are no surprises. We'll tell you up front if gas line or pad work is included or handled separately." },
      { q: "Is Kohler or Generac better?", a: "Both are popular standby brands. The bigger factors are correct sizing, a proper installation and regular maintenance. We'll help you pick a unit that fits your home and budget." },
      { q: "How long does installation take?", a: "Most standby generator installs are completed in a day or two once equipment and permits are ready. Portable generator interlocks are usually done in a day." },
    ],
    service: "generator-installation",
    quoteService: "Whole-House Generator Quote",
    related: ["what-size-generator-do-i-need", "portable-generator-hookup", "generator-wont-start"],
  },
  {
    slug: "portable-generator-hookup",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "How to Safely Connect a Portable Generator to Your House",
    metaTitle: "Portable Generator Hookup: Interlock & Transfer Switch | OKC",
    metaDesc:
      "Run your house on a portable generator the safe way, with an interlock or transfer switch, and learn why backfeeding is dangerous. OKC installs.",
    searches: ["generator interlock", "portable generator hookup to house", "transfer switch installation", "generator inlet box", "how to hook generator to house"],
    intro: [
      "A portable generator can keep your fridge, furnace and lights running during an Oklahoma ice storm, if it's connected the right way. The safe way is an interlock kit or transfer switch with a generator inlet on the outside of your house.",
    ],
    sections: [
      {
        h2: "Why you should never backfeed",
        paras: [
          "Plugging a generator into a dryer or wall outlet with a \"suicide cord\" can send power back out onto the utility lines, where it can seriously injure or kill line workers and neighbors. It can also start a fire in your home when the power comes back on. It's illegal and never worth the risk.",
        ],
      },
      {
        h2: "The safe options",
        bullets: [
          "Generator interlock: a mechanical lock on your panel that makes it impossible to have the main breaker and generator breaker on at the same time. Usually the most affordable whole-panel option.",
          "Manual transfer switch: a small separate panel that powers a set of essential circuits from the generator.",
          "Both use a weatherproof inlet box outside, so you plug in one cord instead of running cords through windows.",
        ],
      },
      {
        h2: "During an outage",
        bullets: [
          "Run the generator outside, well away from windows and doors. Never in a garage.",
          "Use a carbon monoxide detector inside.",
          "Turn on big loads one at a time so you don't overload the generator.",
        ],
      },
    ],
    callWhen: [
      "You just bought a portable generator",
      "You want to run your furnace or well pump on generator power",
      "You're not sure if your panel can take an interlock",
    ],
    safety: "Never backfeed through an outlet and never run a generator indoors or in an attached garage. Carbon monoxide is deadly.",
    faqs: [
      { q: "Is a generator interlock legal?", a: "Yes, when it's a listed interlock kit made for your panel and it's installed with a permit by a licensed electrician." },
      { q: "What size inlet do I need?", a: "It depends on your generator's outlet. We match the inlet and cord to your generator so you get its full output safely." },
    ],
    service: "generator-installation",
    quoteService: "Portable Generator Hookup",
    related: ["what-size-generator-do-i-need", "whole-house-generator-cost", "generator-wont-start"],
  },
  {
    slug: "generator-wont-start",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Standby Generator Won't Start? What to Check",
    metaTitle: "Generator Won't Start or Transfer? | OKC Generator Repair",
    metaDesc:
      "Standby generator not starting, showing an error or not switching over? Common causes, simple checks and when to schedule a repair or tune-up in OKC.",
    searches: ["generator not starting", "generac won't start", "generator repair", "generator not transferring", "generac error code"],
    intro: [
      "A standby generator that sits all year can fail the one night you need it. Most no-start problems come down to the battery, fuel, maintenance or a transfer switch issue.",
    ],
    sections: [
      {
        h2: "Common causes",
        bullets: [
          "A weak or dead battery: the most common reason generators won't crank.",
          "Overdue maintenance: old oil, dirty filters or worn spark plugs.",
          "Fuel supply: a closed gas valve, low propane or a gas supply problem.",
          "The controller is in OFF or MANUAL instead of AUTO.",
          "An active alarm or error code that needs to be cleared after the cause is fixed.",
          "Transfer switch problems: the generator runs but the house doesn't switch over.",
        ],
      },
      {
        h2: "Simple checks",
        bullets: [
          "Look at the controller display for an error and write it down.",
          "Make sure it's set to AUTO.",
          "Confirm the gas valve is open or the propane tank isn't low.",
          "Check that the weekly exercise is still running.",
        ],
      },
    ],
    callWhen: [
      "It shows a warning or error code",
      "It runs but the house doesn't switch over",
      "It hasn't had a tune-up in a year or more",
      "It didn't start during the last outage",
    ],
    faqs: [
      { q: "How often does a standby generator need service?", a: "At least once a year, ideally in the fall before winter storms, and sooner if it ran through a long outage." },
      { q: "Do you work on generators you didn't install?", a: "Yes. Text or call us with the brand and model, and we'll tell you how we can help." },
    ],
    service: "generator-maintenance",
    quoteService: "Generator Repair / Tune-Up",
    related: ["winter-generator-checklist", "whole-house-generator-cost", "do-whole-house-surge-protectors-work"],
  },
  {
    slug: "winter-generator-checklist",
    published: "2026-12-07",
    updated: "2026-12-22",
    title: "Winter Generator Checklist for Oklahoma Homeowners",
    metaTitle: "Winter Generator Checklist: Get Ready for Ice Storms | OKC",
    metaDesc:
      "Get your generator ready before the next Oklahoma ice storm: simple homeowner checks, what a tune-up covers, and when to call. (405) 615-8414.",
    searches: ["generator winter maintenance", "prepare generator for winter", "generator tune up", "generac maintenance", "standby generator service"],
    intro: [
      "Oklahoma ice storms can knock the power out for days, and a generator that has sat since last winter is the one most likely to let you down. A few checks now, plus a yearly tune-up, are the best way to make sure yours starts when it matters.",
      "Here's what you can safely check yourself, what a professional tune-up covers, and the warning signs that mean it's time to call.",
    ],
    sections: [
      {
        h2: "Checks you can do yourself",
        bullets: [
          "Look at the controller: it should be set to AUTO with no warning lights or error codes.",
          "Make sure the weekly exercise cycle is still running. You should hear it start on its scheduled day.",
          "Clear leaves, snow, ice and anything stored around the unit so it can breathe and the vents aren't blocked.",
          "Confirm the gas valve is open, or that your propane tank has plenty of fuel before a storm is forecast.",
          "For portable generators: start it and let it run for a few minutes, and keep fresh fuel and your inlet cord ready.",
        ],
      },
      {
        h2: "What a generator tune-up covers",
        bullets: [
          "Oil and filter change, and checking the air filter and spark plugs.",
          "Battery test and terminal cleaning. A weak battery is the most common reason generators won't start.",
          "Checking connections, wiring and the controller for alarms or worn parts.",
          "Testing the transfer switch so the house actually switches over when the power goes out.",
          "A run test under load and an honest report of anything that needs attention.",
        ],
      },
      {
        h2: "Why fall and early winter is the right time",
        paras: [
          "Most manufacturers call for service at least once a year. Doing it before winter means problems get fixed on your schedule instead of during an outage, when every generator tech in the metro is booked.",
        ],
      },
    ],
    callWhen: [
      "It's been a year or more since its last tune-up",
      "There's a warning light or error code on the controller",
      "The weekly exercise isn't running",
      "It didn't start, or the house didn't switch over, during the last outage",
    ],
    safety:
      "Never run a portable generator in a garage, porch or near a window, and never plug it into a wall outlet to power the house. Use a transfer switch or interlock with an inlet box.",
    faqs: [
      { q: "How often should a generator be serviced?", a: "At least once a year for most standby generators, ideally in the fall, and sooner if it ran through a long outage." },
      { q: "Do you service generators you didn't install?", a: "Yes. Text or call us with the brand and model and we'll let you know how we can help." },
      { q: "Can a generator tune-up be done in cold weather?", a: "Yes. We service generators year-round, but booking before a storm is forecast is the easiest way to get on the schedule." },
    ],
    service: "generator-maintenance",
    quoteService: "Generator Repair / Tune-Up",
    related: ["generator-wont-start", "portable-generator-hookup", "do-whole-house-surge-protectors-work"],
  },
  {
    slug: "electrical-damage-after-storm",
    published: "2026-12-07",
    updated: "2026-12-22",
    title: "Electrical Damage After an Oklahoma Storm: What to Check",
    metaTitle: "Electrical Damage After a Storm? What to Check | OKC",
    metaDesc:
      "Something not right after a storm? Safe checks for homeowners, signs of damage to your meter, panel and outlets, and when to call. (405) 615-8414.",
    searches: ["storm damaged meter base", "power surge damage after storm", "lightning strike house electrical", "power came back on but outlets not working", "service mast damaged"],
    intro: [
      "Oklahoma storms bring lightning, high winds, hail and ice, and any of them can damage the electrical equipment on and inside your home. Some damage is obvious, like a pulled-down service line. Some isn't, like a surge that quietly took out your HVAC board or a few outlets.",
      "Here's what you can safely check after a storm, what storm damage usually looks like, and when to stop and call a licensed electrician.",
    ],
    sections: [
      {
        h2: "Stay safe first",
        bullets: [
          "Stay far away from any downed power line, and assume it's live. Call the utility or 911.",
          "Don't touch the panel, outlets or appliances if there's standing water near them.",
          "If you smell burning or see smoke, get out and call 911.",
        ],
      },
      {
        h2: "Common storm damage we see",
        bullets: [
          "A service mast or meter base pulled loose or bent by wind or a falling limb.",
          "Part of the house without power after the rest comes back on.",
          "Outlets, GFCIs or breakers that stopped working after a lightning storm.",
          "HVAC, garage door openers, TVs or appliances with fried circuit boards from a power surge.",
          "Water in the panel, meter base or outdoor outlets.",
        ],
      },
      {
        h2: "What you can safely check",
        bullets: [
          "Look at your panel for tripped breakers and reset them once. If one trips again, leave it off.",
          "Press the reset button on GFCI outlets in kitchens, bathrooms, garages and outside.",
          "From the ground, look at the meter and the pipe where the power line enters the house. If it's leaning, bent or pulled away, don't touch it.",
          "Write down what isn't working so the electrician can find it faster.",
        ],
      },
      {
        h2: "Who fixes what",
        paras: [
          "In most cases the utility owns the line from the pole to your house, and you own the meter base, service mast and everything inside. If the mast or meter base is damaged, a licensed electrician repairs it and the utility reconnects the power. We coordinate that for you.",
          "After the repair, a whole-home surge protector at the panel is the best way to protect your HVAC and appliances from the next storm.",
        ],
      },
    ],
    callWhen: [
      "The meter base or service mast is bent, loose or pulled from the house",
      "A breaker trips again right after you reset it",
      "Part of the house has no power but the neighbors do",
      "You smell burning or see scorch marks on outlets or the panel",
      "Water got into the panel or meter base",
    ],
    safety:
      "Never touch a downed line or anything it's touching. Don't open the panel cover or try to repair the meter base yourself; the wires feeding it are always live.",
    faqs: [
      { q: "Will homeowners insurance cover storm damage to my electrical?", a: "Often, yes, but it depends on your policy. Take photos of the damage before repairs and ask us for a written description of what we fixed for your claim." },
      { q: "Can you fix a storm-damaged meter base or service mast?", a: "Yes. We repair or replace it, pull the permit, and coordinate with the utility to get your power back on." },
    ],
    service: "emergency-electrician",
    quoteService: "Storm Damage Repair",
    related: ["do-whole-house-surge-protectors-work", "power-out-in-part-of-house", "winter-generator-checklist"],
  },
  {
    slug: "panels-to-replace-federal-pacific-zinsco",
    published: "2026-12-07",
    updated: "2026-12-22",
    title: "Federal Pacific, Zinsco and Other Panels Worth Replacing",
    metaTitle: "Federal Pacific & Zinsco Panels: Should You Replace? | OKC",
    metaDesc:
      "Have a Federal Pacific Stab-Lok or Zinsco panel? How to tell, why these panels have a poor safety reputation, and what replacing one involves in OKC.",
    searches: ["federal pacific panel", "stab-lok breaker", "zinsco panel", "are federal pacific panels dangerous", "old electrical panel replacement"],
    intro: [
      "Many Oklahoma City homes built from the 1950s through the 1980s still have their original electrical panel. Most older panels just need a check-up, but a few brands have a well-known reputation for breakers that may not trip when they should, which is the whole job of a breaker.",
      "Here's how to tell what panel you have and when replacing it is worth it.",
    ],
    sections: [
      {
        h2: "Panels with a poor safety reputation",
        bullets: [
          "Federal Pacific Electric (FPE) panels with Stab-Lok breakers: widely reported to have breakers that can fail to trip under overload or short circuit.",
          "Zinsco and Sylvania-Zinsco panels: known for breakers that can fail to trip and for connections that loosen and overheat at the bus bar.",
          "Any panel that's rusty, scorched, buzzing or warm to the touch, whatever the brand.",
          "Fuse boxes, and panels with double-tapped breakers or no open spaces left.",
        ],
      },
      {
        h2: "How to tell what you have",
        bullets: [
          "Look at the label inside the panel door or on the panel cover for the brand name.",
          "FPE Stab-Lok breakers often have a red-orange stripe or label and the words \"Stab-Lok\" on the panel.",
          "Zinsco breakers are often multi-colored and the panel may say Zinsco or Sylvania.",
          "Not sure? Send us a photo of the panel with the door open and we'll tell you.",
        ],
      },
      {
        h2: "What replacement involves",
        paras: [
          "Replacing a panel is usually a one-day job. We pull the permit, coordinate the power shut-off with the utility, install a new panel with new breakers, label every circuit, and schedule the inspection. It's also the right time to move to 200-amp service if you're adding an EV charger, a shop or electric HVAC.",
        ],
      },
    ],
    callWhen: [
      "Your panel is a Federal Pacific Stab-Lok or Zinsco",
      "Your home inspector or insurance company flagged the panel",
      "The panel is warm, buzzing, rusty or shows scorch marks",
      "Breakers trip often or won't stay reset",
    ],
    safety:
      "Don't remove the panel cover or test breakers yourself. The main lugs stay live even with the main breaker off.",
    faqs: [
      { q: "Do I have to replace a Federal Pacific or Zinsco panel?", a: "There's usually no law requiring it, but many electricians and some insurance companies recommend replacing them because of their safety reputation. We'll look at yours and give you an honest opinion." },
      { q: "How long does a panel replacement take?", a: "Most are done in one day, with the power off for part of that day." },
    ],
    service: "panel-upgrades",
    quoteService: "Panel Upgrade",
    related: ["signs-you-need-a-new-electrical-panel", "breaker-keeps-tripping", "burning-smell-from-outlet"],
  },
  {
    slug: "do-whole-house-surge-protectors-work",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Do Whole-House Surge Protectors Work?",
    metaTitle: "Do Whole-House Surge Protectors Work? | Oklahoma City",
    metaDesc:
      "Is a whole-house surge protector worth it in Oklahoma? What it protects, what it doesn't, and why it pairs with plug-in strips. (405) 615-8414.",
    searches: ["how does a whole house surge protector work", "whole house surge protector worth it", "surge protector for breaker box", "panel surge protector", "whole home surge protection"],
    intro: [
      "Yes. A whole-house surge protector installed at your electrical panel limits voltage spikes before they reach the circuits in your home. It's one of the most affordable ways to protect HVAC equipment, appliances and electronics, especially in Oklahoma where storms and outages are common.",
    ],
    sections: [
      {
        h2: "Where surges come from",
        bullets: [
          "Lightning nearby, not just direct strikes.",
          "The power coming back on after an outage or ice storm.",
          "Utility switching and problems on the lines.",
          "Large motors inside your own home cycling on and off.",
        ],
      },
      {
        h2: "What it protects",
        paras: [
          "Because it's installed at the panel, a whole-house surge protector helps protect everything in the house at once, including hardwired equipment that can't plug into a power strip: your AC and furnace, water heater, garage door opener, oven and refrigerator control boards.",
        ],
      },
      {
        h2: "What it doesn't do",
        paras: [
          "No surge protector can stop a direct lightning strike to your home. For computers, TVs and other sensitive electronics, plug-in surge strips are still a good second layer. Together, the two give the best protection.",
        ],
      },
    ],
    callWhen: [
      "You've lost electronics or an appliance after a storm",
      "You're adding a generator or replacing your panel",
      "You have expensive HVAC or smart appliances",
    ],
    faqs: [
      { q: "How long does it take to install?", a: "Most whole-house surge protectors are installed in a single short visit." },
      { q: "Do surge protectors wear out?", a: "Yes. They absorb surges over time. Many have an indicator light that shows when they need replacing. We'll show you what to look for." },
    ],
    service: "surge-protection",
    quoteService: "Whole-Home Surge Protector",
    related: ["what-size-generator-do-i-need", "signs-you-need-a-new-electrical-panel", "lights-flickering"],
  },
  {
    slug: "home-ev-charger-installation",
    published: "2026-12-03",
    updated: "2026-12-14",
    title: "What It Takes to Install a Home EV Charger",
    metaTitle: "Home EV Charger Installation Cost & Steps (Level 2) | OKC",
    metaDesc:
      "What it takes to install a Level 2 or Tesla charger at home in OKC: panel capacity, 240V circuit, permit and typical install steps. Free quote: (405) 615-8414.",
    searches: ["cost to install tesla charger at home", "level 2 charger installation", "240v outlet for car charger", "nema 14-50 outlet installation", "hard wired ev charger", "what is a home level 2 charger"],
    intro: [
      "A Level 2 charger runs on 240 volts and can charge most EVs overnight, much faster than a regular wall outlet. Installing one usually means a new dedicated circuit from your panel to the garage or driveway.",
    ],
    sections: [
      {
        h2: "Hardwired charger or a 240V outlet?",
        bullets: [
          "Hardwired (like a Tesla Wall Connector): wired directly to the circuit. Often allows faster charging and is a clean, permanent install.",
          "NEMA 14-50 outlet: a 240-volt outlet you plug a mobile charger into. Flexible if you might switch chargers or vehicles.",
        ],
      },
      {
        h2: "Can my panel handle it?",
        paras: [
          "Many homes can add a Level 2 charger without changes. Others need a load calculation, a load-management device or a panel upgrade, especially if the panel is full or the home has electric heat, range and water heater. We check this before you buy anything.",
        ],
      },
      {
        h2: "What affects the cost",
        bullets: [
          "Distance from the panel to where you park.",
          "Charger type and amperage.",
          "Whether the panel has room and capacity.",
          "Wall, attic or underground routing, and permits.",
        ],
      },
    ],
    callWhen: [
      "You're buying an EV or plug-in hybrid",
      "Your panel is full or older",
      "You want to know the fastest charging your home can support",
    ],
    faqs: [
      { q: "Do I need a permit for an EV charger?", a: "A new 240-volt circuit typically requires a permit and inspection. We handle that as part of the install." },
      { q: "Will a Level 2 charger work with any EV?", a: "Most chargers use the standard J1772 plug, and many newer vehicles use the Tesla (NACS) connector. Adapters are common. We'll help you match the charger to your vehicle." },
    ],
    service: "ev-charger-installation",
    quoteService: "Home EV Charger",
    related: ["signs-you-need-a-new-electrical-panel", "do-whole-house-surge-protectors-work"],
  },
  {
    slug: "signs-you-need-a-new-electrical-panel",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Signs You Need a New Electrical Panel",
    metaTitle: "Signs You Need a New Electrical Panel | OKC Panel Replacement",
    metaDesc:
      "Old panel, frequent trips or no room for new circuits? Warning signs you need a panel upgrade and what affects the cost in Oklahoma City.",
    searches: ["cost to replace main breaker panel", "electrical panel replacement", "federal pacific panel", "zinsco panel replacement", "fuse box replacement", "200 amp service upgrade"],
    intro: [
      "Your electrical panel is the heart of your home's wiring. Panels don't last forever, and some older brands are known to have breakers that may not trip when they should. Here are the signs it's time to have yours looked at.",
    ],
    sections: [
      {
        h2: "Warning signs",
        bullets: [
          "Your home still has a fuse box.",
          "The panel is a Federal Pacific (Stab-Lok), Zinsco or another brand with a history of breaker problems.",
          "Breakers trip often, feel warm, or won't stay reset.",
          "Rust, scorch marks, a burning smell or buzzing at the panel.",
          "No open spaces for new circuits, or lots of double-tapped breakers.",
          "You're adding a big load: EV charger, hot tub, shop, addition or central AC.",
          "Your home insurance or home inspection flagged the panel.",
        ],
      },
      {
        h2: "Panel replacement vs. service upgrade",
        paras: [
          "A panel replacement swaps out the box and breakers. A service upgrade also increases how much power your home can draw, for example to 200 amps, and usually involves the meter base and the utility. We'll tell you which one your home actually needs.",
        ],
      },
      {
        h2: "What affects the cost",
        bullets: [
          "Panel size and whether the service is being upgraded.",
          "Meter base and service mast condition.",
          "Moving the panel or updating grounding and bonding to current code.",
          "Permits and utility coordination.",
        ],
      },
    ],
    callWhen: [
      "You see scorching, rust or a burning smell",
      "You have a Federal Pacific or Zinsco panel",
      "You need room for new circuits",
    ],
    safety: "If the panel is hot, buzzing, or smells like burning, turn off the main breaker if it's safe to do so and call an electrician right away.",
    faqs: [
      { q: "How long does a panel replacement take?", a: "Most are completed in a day, including coordinating the power shutoff with the utility when needed." },
      { q: "Are Federal Pacific panels dangerous?", a: "Federal Pacific Stab-Lok panels have a long history of breakers that may not trip under overload. Many insurers and inspectors recommend replacing them. We can inspect yours and give you an upfront price." },
    ],
    service: "panel-upgrades",
    quoteService: "Panel Upgrade / Replacement",
    related: ["breaker-keeps-tripping", "home-ev-charger-installation", "do-whole-house-surge-protectors-work"],
  },
  {
    slug: "burning-smell-from-outlet",
    published: "2026-12-03",
    updated: "2026-12-22",
    title: "Burning Smell From an Outlet or Panel: What to Do",
    metaTitle: "Burning Smell From an Outlet? What to Do | OKC",
    metaDesc:
      "Smell burning plastic near an outlet, switch or breaker box? What to do right away, what causes it, and how to reach an OKC electrician. (405) 615-8414.",
    searches: ["burning smell from outlet", "electrical burning smell no smoke", "breaker box smells like burning", "outlet hot to the touch", "fishy smell electrical"],
    intro: [
      "A burning plastic or fishy smell near an outlet, switch, light or panel is a warning sign of overheating wiring or a failing device. Treat it seriously.",
    ],
    sections: [
      {
        h2: "Do this right away",
        bullets: [
          "If you see smoke or flames, get everyone out and call 911.",
          "Unplug anything plugged into the outlet if you can do it safely.",
          "Turn off the breaker for that area.",
          "Don't use the outlet or switch until it's been checked.",
          "Text or call an electrician.",
        ],
      },
      {
        h2: "Common causes",
        bullets: [
          "Loose wire connections at an outlet or switch heating up.",
          "Worn outlets that no longer grip plugs tightly.",
          "Overloaded circuits or extension cords, especially with space heaters.",
          "A failing breaker or loose connection in the panel.",
          "Light bulbs with higher wattage than the fixture is rated for.",
        ],
      },
    ],
    callWhen: [
      "Any burning or fishy smell from an outlet, switch, fixture or panel",
      "Outlets or switch plates that are warm or discolored",
      "Buzzing or crackling sounds",
    ],
    safety: "If there is smoke or fire, leave the house and call 911 first.",
    faqs: [
      { q: "Why does my outlet smell like fish?", a: "A fishy smell is a common sign of overheating plastic in outlets, switches or wiring. Turn off the breaker for that area and have it checked." },
      { q: "Can you come out the same day?", a: "Text or call (405) 615-8414 right away and tell us it's a burning smell. We'll get to you as quickly as we can." },
    ],
    service: "emergency-electrician",
    quoteService: "Burning Smell / Hot Outlet",
    related: ["outlet-not-working", "breaker-keeps-tripping", "signs-you-need-a-new-electrical-panel"],
  },
];

export function guideBySlug(slug: string) {
  return GUIDES.find((g) => g.slug === slug);
}

/** Guides that point to a given service page (for "Helpful guides" on service pages). */
export function guidesForService(serviceSlug: string) {
  return GUIDES.filter((g) => g.service === serviceSlug);
}
