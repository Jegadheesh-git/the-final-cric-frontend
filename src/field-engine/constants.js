export const CENTER = { x: 50, y: 50 };
export const BOUNDARY_RADIUS = 48;
export const TOTAL_SLICES = 48;
export const SLICE_ANGLE = 360 / TOTAL_SLICES; // 7.5
export const RADIAL_BANDS = [
  { bandIndex: 0, innerRadius: 0, outerRadius: 6 }, // SILLY
  { bandIndex: 1, innerRadius: 6, outerRadius: 14 }, // VERY_CLOSE
  { bandIndex: 2, innerRadius: 14, outerRadius: 22 }, // INNER
  { bandIndex: 3, innerRadius: 22, outerRadius: 32 }, // MID
  { bandIndex: 4, innerRadius: 32, outerRadius: 40 }, // DEEP
  { bandIndex: 5, innerRadius: 40, outerRadius: 48 }, // BOUNDARY
];
