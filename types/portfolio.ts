export type Skill = {
  /** Must stay one of: Cockpit, Engines, Fuselage, Wings (3D label anchors). */
  part: "Cockpit" | "Engines" | "Fuselage" | "Wings";
  label: string;
  skills: string;
};

export type Experience = {
  role: string;
  company: string;
  period: string;
};

export type Project = {
  name: string;
  description: string;
  image: string; // e.g. "/assets/project-1.jpg", or "" for no image
  link: string;
};

export type Contact = {
  label: string;
  href: string;
};

export type Credit = {
  text: string;
  model: string;
  license: string;
};

export type PortfolioConfig = {
  name: string;
  role: string;
  summary: string; // one line: what you build
  origin: string; // one line: how and when you started
  site: {
    title: string;
    description: string;
  };
  skills: Skill[];
  experience: Experience[];
  projects: Project[];
  contacts: Contact[];
  credit: Credit;
};
