// measured from su57.glb (model units)  
export const MODEL = {
  url: "/assets/su57.glb",
  scale: 0.1, // 196 units long -> 19.6 m
  centerX: 10.99, // recentres the pivot along the fuselage
  nozzles: [
    [-73.8, -0.82, -14.73],
    [-73.8, -0.82, 14.73],
  ],
  nozzleRadius: 4.1,
  gearBottomY: -24.2, // lowest wheel point
  gearDown: ["SU57-landingOn_6", "SU57-landingOnLight_7"],
  gearUp: ["SU57-landingOff_5"],
};

export const GROUND = -MODEL.gearBottomY * MODEL.scale; // jet origin height when parked
