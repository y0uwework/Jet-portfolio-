import type { Part } from "./types";

/* label anchors (jet metres) and closeup angles */
export const PARTS: Record<string, Part> = {
  Cockpit: { anchor: [6.0, 1.35, 0], az: 48, el: 16, size: 2.3 },
  Engines: { anchor: [-7.2, 0.4, 1.5], az: 148, el: 22, size: 3.0 },
  Fuselage: { anchor: [0.5, 1.0, 0], az: 100, el: 40, size: 4.8 },
  Wings: { anchor: [-3.2, 0.1, 4.8], az: 65, el: 58, size: 4.0 },
};
