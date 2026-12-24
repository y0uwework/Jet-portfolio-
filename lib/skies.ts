import type { Sky } from "@/types/scene";

// skies: one 360 image per group of scenes, lit to match  
// sun = [azimuth, elevation] in degrees, measured from each image (0 = jet's heading, + = right)
export const SKIES: Record<string, Sky> = {
  hangar: {
    file: "/assets/hangar.jpg",
    sun: [0, 35],
    color: 0x9fc4ff,
    power: 3.2,
    env: 2.8,
    fill: 1.2,
    exposure: 1.25,
  },
  night: {
    file: "/assets/night.jpg",
    sun: [22, 25],
    color: 0xaac4ff,
    power: 4.5,
    env: 3.5,
    fill: 1.1,
    exposure: 1.1,
  },
  dawn: {
    file: "/assets/dawn.jpg",
    sun: [-84, 8],
    color: 0xffa264,
    power: 3.2,
    env: 1.7,
    fill: 1.1,
    exposure: 1.05,
  },
  day: {
    file: "/assets/day.jpg",
    sun: [-142, 42],
    color: 0xfff4e2,
    power: 3.0,
    env: 1.6,
    fill: 1.3,
    exposure: 1.0,
  },
  sunset: {
    file: "/assets/sunset.jpg",
    sun: [15, 8],
    color: 0xff9a72,
    power: 3.0,
    env: 1.6,
    fill: 0.9,
    exposure: 1.05,
  },
};

export const HANGAR = { eyeHeight: 10, radius: 160 }; // ground projection of hangar.jpg
