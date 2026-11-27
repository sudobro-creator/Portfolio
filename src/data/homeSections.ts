/* ================================================================
   HOME PAGE SECTIONS

   Content for the sections below the home gallery:
   Brands, Experience, Services and the closing "About me" strip.
================================================================ */

export type Brand = {
  name: string;
  url?: string;
};

export const brands: Brand[] = [
  {
    name: "GrowtoGate",
  },

  {
    name: "London Pharmacist Network",
    url: "https://www.londonpharmacistnetwork.co.uk",
  },

  {
    name: "EquaEx",
  },

  {
    name: "Afripay",
  },

  {
    name: "Hop Services Ltd",
    url: "https://www.hopservicesltd.com",
  },
];


export type Experience = {
  company: string;
  role: string;
  start: string;
  end: string;
  current?: boolean;

  // Optional path to a logo in /public, e.g. "/logos/company.svg".
  // Without one, the first letter of the company is shown.
  logo?: string;

  highlights: string[];
};

// PLACEHOLDER: replace these with your real roles.
export const experience: Experience[] = [
  {
    company: "Company name",
    role: "Role title",
    start: "Jan 2024",
    end: "Current",
    current: true,
    highlights: [
      "Describe a result you delivered, ideally with a number.",
      "Describe how your work changed the way the team or product worked.",
    ],
  },

  {
    company: "Previous company",
    role: "Role title",
    start: "Jan 2022",
    end: "Dec 2023",
    highlights: [
      "Describe a result you delivered, ideally with a number.",
    ],
  },
];


export type HomeService = {
  title: string;
  timeline: string;
  description: string;
  details: string;
  cta: string;
};

export const homeServices: HomeService[] = [
  {
    title: "Product Design",
    timeline: "4 – 12 weeks",
    description: "Turning product direction into experiences people understand.",
    details: "User experience, interaction design, prototyping and usability testing, from the first flows to a version ready to build.",
    cta: "Book a chat about your product",
  },

  {
    title: "AI-ready Design Systems",
    timeline: "4 – 10 weeks",
    description: "Building foundations that make products easier to scale.",
    details: "Tokens, components and patterns your designers, engineers and AI coding tools can all build from.",
    cta: "Book a chat about your system",
  },

  {
    title: "Framer Development",
    timeline: "2 – 6 weeks",
    description: "Taking the experience all the way from design to the browser.",
    details: "A custom, fully responsive Framer build with CMS setup, SEO, micro-interactions and motion.",
    cta: "Book a chat about your website",
  },
];


export type AboutItem = {
  label: string;
  value: string;
  url?: string;
};

export const aboutMe: AboutItem[] = [
  {
    // PLACEHOLDER: replace with your side project and its link.
    label: "Side project",
    value: "Your side project",
  },

  {
    label: "Favourite stack",
    value: "Figma · Claude · Cursor · Codex",
  },

  {
    // PLACEHOLDER: replace with your hobbies.
    label: "Hobbies",
    value: "Hobby · Hobby · Hobby",
  },
];
