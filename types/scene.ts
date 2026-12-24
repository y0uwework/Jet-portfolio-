export type SceneSystem = {
  part: string;
  skills: string;
};

export type SceneProject = {
  name: string;
  description: string;
  image: string;
  link: string;
};

export type SceneContact = {
  label: string;
  href: string;
};

export type Scene = {
  id: string;
  title: string;
  from: number;
  to: number;
  tint: string;
  lines: string[];
  systems?: SceneSystem[];
  roles?: string[];
  projects?: SceneProject[];
  contacts?: SceneContact[];
};

export type Content = {
  scrollLength: number;
  scenes: Scene[];
  credit: { text: string; model: string; license: string };
};

/** Props shared by every section component. */
export type SectionProps = {
  scene: Scene;
  last: boolean;
  cut: boolean; // true when the sky changes at the start of this scene
};
