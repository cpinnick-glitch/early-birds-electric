export interface Review {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  text: string;
  service: string;
  source: string;
}

export const REVIEWS: Review[] = [
  {
    id: "1",
    author: "Travis M.",
    location: "Choctaw, OK",
    rating: 5,
    date: "2024-11-15",
    text: "Chris and his team were amazing. Showed up on time, did exactly what they said they would, and the price was fair. Our panel upgrade was done in one day. Highly recommend Early Birds Electric to anyone in the OKC area.",
    service: "Panel Upgrade",
    source: "Google",
  },
  {
    id: "2",
    author: "Jennifer K.",
    location: "Oklahoma City, OK",
    rating: 5,
    date: "2024-10-02",
    text: "We had a total rewire done on our older home and couldn't be happier. The crew was professional, clean, and respectful of our home. They walked us through every step and made sure we understood what they were doing. Five stars!",
    service: "Home Rewiring",
    source: "HomeAdvisor",
  },
  {
    id: "3",
    author: "Mike D.",
    location: "Edmond, OK",
    rating: 5,
    date: "2024-09-18",
    text: "Called them for an emergency outlet issue and they were at my house within two hours. Fixed the problem quickly, explained what went wrong, and didn't try to upsell me on anything I didn't need. Honest, reliable company.",
    service: "Emergency Repair",
    source: "Google",
  },
  {
    id: "4",
    author: "Sarah L.",
    location: "Norman, OK",
    rating: 5,
    date: "2024-08-30",
    text: "Had them install an EV charger in my garage. Super clean installation, they pulled the permit and handled the inspection too. Everything was done right the first time. Worth every penny.",
    service: "EV Charger Installation",
    source: "Facebook",
  },
  {
    id: "5",
    author: "Robert T.",
    location: "Midwest City, OK",
    rating: 5,
    date: "2024-07-14",
    text: "Best electricians in Oklahoma. Came out to troubleshoot flickering lights that two other companies couldn't fix. Early Birds found the problem in under an hour — loose connection in the attic. These guys know their stuff.",
    service: "Troubleshooting",
    source: "HomeAdvisor",
  },
  {
    id: "6",
    author: "Amanda B.",
    location: "Yukon, OK",
    rating: 5,
    date: "2024-06-05",
    text: "Professional, punctual, and priced fairly. They installed recessed lighting throughout our living room and it looks incredible. The team was clean and left no mess behind. Already planning to use them again for the master bedroom.",
    service: "Lighting Installation",
    source: "Google",
  },
  {
    id: "7",
    author: "David C.",
    location: "Moore, OK",
    rating: 5,
    date: "2024-05-22",
    text: "After the last big storm I needed a generator hookup ASAP. Early Birds came out same day, installed the transfer switch, and explained how to operate it safely. Couldn't ask for better service. These guys are the real deal.",
    service: "Generator Installation",
    source: "BBB",
  },
  {
    id: "8",
    author: "Lisa P.",
    location: "Choctaw, OK",
    rating: 5,
    date: "2024-04-10",
    text: "Used Early Birds Electric for a commercial wiring project in our new office space. They worked around our schedule, finished ahead of deadline, and the quality was top-notch. Our project manager was genuinely impressed.",
    service: "Commercial Electrical",
    source: "Google",
  },
];
