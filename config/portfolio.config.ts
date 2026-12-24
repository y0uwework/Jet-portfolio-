//  Portfolio config — edit all of your personal details here.
//  The page and metadata read from this file. You do not need to touch app/page.tsx.

import type { PortfolioConfig } from "@/types/portfolio";

const config: PortfolioConfig = {
  name: "Yuvraj Singh",
  role: "Pilot You",
  summary: "[What you build — e.g. web apps, games, tools]",
  origin:
    "[How and when you started — e.g. I started coding in 2021 with Python.]",

  site: {
    title: "[Your Name] — Portfolio",
    description: "[One sentence about you and your work]",
  },

  skills: [
    {
      part: "Cockpit",
      label: "Frontend",
      skills: "[React, Next.js, TypeScript, Tailwind]",
    },
    {
      part: "Engines",
      label: "Backend",
      skills: "[Node.js, REST APIs, Express]",
    },
    {
      part: "Fuselage",
      label: "Database",
      skills: "[PostgreSQL, Prisma, MongoDB]",
    },
    { part: "Wings", label: "Tools", skills: "[Git, Docker, Vercel, Figma]" },
  ],

  experience: [
    { role: "[Role]", company: "[Company]", period: "[2024 — now]" },
  ],

  projects: [
    {
      name: "[Project name 1]",
      description: "[Two-line description]",
      image: "",
      link: "#",
    },
    {
      name: "[Project name 2]",
      description: "[Two-line description]",
      image: "",
      link: "#",
    },
    {
      name: "[Project name 3]",
      description: "[Two-line description]",
      image: "",
      link: "#",
    },
  ],

  contacts: [
    { label: "Email", href: "mailto:you@example.com" },
    { label: "GitHub", href: "https://github.com/your-username" },
    { label: "LinkedIn", href: "https://linkedin.com/in/your-username" },
    { label: "Resume PDF", href: "#" },
  ],

  credit: {
    text: '"Sukhoi Su-57 Felon - Fighter Jet - Free" by bohmerang, CC BY-NC-SA 4.0, compressed for web.',
    model:
      "https://sketchfab.com/3d-models/sukhoi-su-57-felon-fighter-jet-free-59995d6f34ba4bb7990195be3a745fc5",
    license: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
  },
};

export default config;
