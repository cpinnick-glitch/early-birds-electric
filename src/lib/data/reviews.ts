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

// Real Google reviews, copied word-for-word from the Early Birds Electric Google Business Profile
// (updated Dec 6, 2026: 17 reviews, 5.0 stars). Where Google cut a long review short, only full
// sentences are used and the cut is marked with "…". Location shows the review source because
// Google does not show where reviewers live. Dates are approximate for reviews Google lists as "x days ago".
export const REVIEWS: Review[] = [
  {
    id: "1",
    author: "Adam A.",
    location: "Google review",
    rating: 5,
    date: "2026-10-07",
    text: "Needed outdated Federal Pacific panel replaced. It is a known fire hazard and wanted to keep my family safe. They were out the next day and brought everything up to code. Can rest easy now and no more dimming lights and popped breakers. Kudos to Chris, Mason, and the whole team!",
    service: "Panel Replacement",
    source: "Google",
  },
  {
    id: "2",
    author: "Mariela B.",
    location: "Google review",
    rating: 5,
    date: "2024-10-13",
    text: "Early Bird did all the electrical for our new house build! Hands down the most professional, honest and quality subcontractor we had for our project! Chris and his team were attentive, prompt and ethical! The owner Chris was always directly involved and Henry was very diligent! Definitely can trust them! Honest people",
    service: "New Construction",
    source: "Google",
  },
  {
    id: "6",
    author: "Sal B.",
    location: "Google review",
    rating: 5,
    date: "2026-12-01",
    text: "The guys at Early Birds Electric are very professional, reliable, and do a great job. They reply promptly, show up when they say they will, and you can't beat their prices. I have used them many times and highly recommend them. Thanks!",
    service: "Electrical Service",
    source: "Google",
  },
  {
    id: "7",
    author: "Jennifer M.",
    location: "Google review",
    rating: 5,
    date: "2026-12-05",
    text: "I wanted to add cameras inside and outside of my office. None of my wiring was what it needed to be. Early Birds Electric came out and hooked us up! They did quick, great work, with exceptional customer service.…",
    service: "Commercial Wiring",
    source: "Google",
  },
  {
    id: "8",
    author: "K.",
    location: "Google review",
    rating: 5,
    date: "2026-12-01",
    text: "These guys have done several jobs for me from a simple ceiling fan swap to completely updating an entire home with new wiring, fixtures and outlets. They are very punctual, organized, polite and clean.",
    service: "Home Rewiring",
    source: "Google",
  },
  {
    id: "9",
    author: "Dale R.",
    location: "Google review",
    rating: 5,
    date: "2026-11-30",
    text: "I hired Early Birds Electric to wire my new house that we built. They did a fantastic job and made some useful suggestions. Great job.",
    service: "New Construction",
    source: "Google",
  },
  {
    id: "10",
    author: "Adam B.",
    location: "Google review",
    rating: 5,
    date: "2026-11-29",
    text: "Chris and his entire crew are incredible. Reliable, well priced and do quality work.…",
    service: "Whole-House Renovation",
    source: "Google",
  },
  {
    id: "11",
    author: "Tina M.",
    location: "Google review",
    rating: 5,
    date: "2026-11-29",
    text: "Always gets me on the schedule within a day or two reliable. I have used them many times.",
    service: "Electrical Service",
    source: "Google",
  },
  {
    id: "3",
    author: "Lindsay A.",
    location: "Google review",
    rating: 5,
    date: "2018-10-05",
    text: "I've had 4 electricians come out in the last 3 years to fix the same two plugs and not one could figure out the problem. Early Birds had the plugs fixed within minutes. I will never use another company again and will reccomend them to everyone I know.",
    service: "Outlet Repair",
    source: "Google",
  },
  {
    id: "4",
    author: "Elizabeth P.",
    location: "Google review",
    rating: 5,
    date: "2018-07-18",
    text: "We lost electricity and a friend referred us to Early Birds Electric. I’m so happy they did! They were prompt, friendly, knowledgeable and went above and beyond what they had to do. Early Birds even brought us a generator to keep us going until a city inspection the next day! I highly recommend them.",
    service: "Power Restoration",
    source: "Google",
  },
  {
    id: "12",
    author: "Don P.",
    location: "Google review",
    rating: 5,
    date: "2026-12-01",
    text: "Always on time very professional",
    service: "Electrical Service",
    source: "Google",
  },
  {
    id: "13",
    author: "David B.",
    location: "Google review",
    rating: 5,
    date: "2026-11-29",
    text: "Great personalized service.",
    service: "Electrical Service",
    source: "Google",
  },
];
