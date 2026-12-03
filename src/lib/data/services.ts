export interface Service {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  icon: string;
  features: string[];
  cta: string;
}

export const SERVICES: Service[] = [
  {
    id: "residential",
    title: "Residential Electrical",
    shortDesc: "Complete home electrical services from new construction to upgrades.",
    fullDesc: "From new home wiring to troubleshooting, we handle every residential electrical need with care and precision. Your family's safety is our top priority.",
    icon: "Home",
    features: ["New construction wiring", "Outlet & switch installation", "Ceiling fan & light fixtures", "Home safety inspections"],
    cta: "Get a Virtual Estimate",
  },
  {
    id: "commercial",
    title: "Commercial Electrical",
    shortDesc: "Reliable electrical solutions for businesses, offices, and retail spaces.",
    fullDesc: "Keep your business running safely and efficiently. We deliver fast, professional commercial electrical work with minimal disruption to your operations.",
    icon: "Building2",
    features: ["Office wiring & lighting", "Retail electrical buildouts", "Code compliance upgrades", "Commercial inspections"],
    cta: "Request a Quote",
  },
  {
    id: "panel-upgrades",
    title: "Panel Upgrades",
    shortDesc: "200-amp service upgrades and electrical panel replacements.",
    fullDesc: "Outdated panels are a fire hazard. We install modern 200-amp service panels that safely handle today's power demands — done right the first time.",
    icon: "Cpu",
    features: ["200-amp service upgrade", "Panel replacement", "Meter rehang", "Load balancing"],
    cta: "Schedule Service",
  },
  {
    id: "electrical-repairs",
    title: "Electrical Repairs",
    shortDesc: "Fast, safe repairs for any electrical problem in your home or business.",
    fullDesc: "Flickering lights? Dead outlets? Tripping breakers? We diagnose and fix electrical issues quickly so you're never left in the dark.",
    icon: "Wrench",
    features: ["Breaker repairs", "Outlet & switch fixes", "Wiring repairs", "Code corrections"],
    cta: "Call Now",
  },
  {
    id: "generator",
    title: "Generator Installation",
    shortDesc: "Whole-home and standby generator hookups for Oklahoma weather.",
    fullDesc: "Oklahoma storms hit hard. We install and wire generators so your home stays powered when the grid goes down — no stress, no blackout.",
    icon: "Zap",
    features: ["Standby generator hookup", "Transfer switch installation", "Portable generator wiring", "Maintenance services"],
    cta: "Get Storm-Ready",
  },
  {
    id: "generator-maintenance",
    title: "Generator Tune-Ups & Service",
    shortDesc: "Generator tune-ups, checkups and repairs so your backup power starts when you need it.",
    fullDesc: "A generator that sits all year can fail the one night you need it. We check, service and repair standby generators and transfer switches so your backup power is ready before the next ice storm.",
    icon: "Wrench",
    features: ["Generator tune-ups", "Pre-winter checkups", "Transfer switch testing", "Troubleshooting & repair"],
    cta: "Book a Tune-Up",
  },
  {
    id: "surge-protection",
    title: "Whole-Home Surge Protection",
    shortDesc: "Surge protectors installed at your panel to guard your appliances, HVAC and electronics.",
    fullDesc: "Power surges from storms and from the power coming back on after an outage can damage TVs, computers, HVAC systems and appliances. A whole-home surge protector at your panel helps protect everything in the house at once.",
    icon: "Zap",
    features: ["Whole-home surge protector install", "Installed at your main panel", "Protects HVAC & appliances", "Licensed & insured install"],
    cta: "Protect My Home",
  },
  {
    id: "ev-charger",
    title: "EV Charger Installation",
    shortDesc: "Level 2 home EV charging stations installed by licensed electricians.",
    fullDesc: "Charge your electric vehicle overnight at home with a dedicated Level 2 charger. We handle the wiring, installation, and permit — you just plug in.",
    icon: "Car",
    features: ["Level 2 charger install", "Dedicated 240V circuit", "All EV brands supported", "Permit & inspection"],
    cta: "Charge at Home",
  },
  {
    id: "lighting",
    title: "Lighting Installation",
    shortDesc: "Indoor and outdoor lighting — recessed, LED, landscape, and more.",
    fullDesc: "Transform your space with expert lighting installation. From recessed LED retrofits to outdoor security lighting, we make your home shine.",
    icon: "Lightbulb",
    features: ["Recessed LED lighting", "Outdoor security lights", "Landscape lighting", "Dimmer switches"],
    cta: "Light It Up",
  },
  {
    id: "troubleshooting",
    title: "Electrical Troubleshooting",
    shortDesc: "Expert diagnosis for any electrical mystery in your home or business.",
    fullDesc: "Can't figure out what's wrong? We use systematic testing and years of experience to find the problem fast and fix it right.",
    icon: "Search",
    features: ["Circuit diagnostics", "GFCI testing", "Arc fault detection", "Thermal imaging"],
    cta: "Find the Problem",
  },
  {
    id: "rewiring",
    title: "Rewiring Services",
    shortDesc: "Complete home rewiring to replace old, unsafe, or outdated wiring.",
    fullDesc: "Old knob-and-tube or aluminum wiring is a safety risk. We handle complete rewires from attic to basement, keeping your family safe and your home up to code.",
    icon: "Cable",
    features: ["Full home rewire", "Aluminum wiring remediation", "Knob-and-tube replacement", "Insurance-compliant work"],
    cta: "Make It Safe",
  },
  {
    id: "new-construction",
    title: "New Construction Wiring",
    shortDesc: "Full electrical installs for new homes and builds across the OKC metro.",
    fullDesc: "Building a new home or addition? Early Birds Electric handles the complete electrical rough-in and finish work — coordinating with your builder from foundation to final inspection.",
    icon: "HardHat",
    features: ["Full rough-in wiring", "Panel installation", "Code-compliant finish work", "Builder coordination"],
    cta: "Get a Quote",
  },
  {
    id: "emergency",
    title: "Emergency Electrician",
    shortDesc: "Emergency electrical service when you need it most. Text or call us.",
    fullDesc: "Electrical emergencies don't wait for business hours. Text or call us — we respond fast, work safe, and restore your power quickly.",
    icon: "AlertTriangle",
    features: ["Same-day response", "After-hours service", "Power restoration", "Safety shutoffs"],
    cta: "Text or Call Us",
  },
];
