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

// Real Google reviews, copied word-for-word from the Early Birds Electric Google Business Profile (Nov 2026).
// Location shows the review source because Google does not show where reviewers live.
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
    id: "5",
    author: "Jeff C.",
    location: "Google review",
    rating: 5,
    date: "2020-08-03",
    text: "Good knowledge guy. Give him money",
    service: "Electrical Service",
    source: "Google",
  },
];
