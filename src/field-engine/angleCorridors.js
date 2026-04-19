// Corridors are defined in RIGHT-HAND batter reference.
// Angles increase clockwise with 0° = straight down ground.
// Each corridor is defined in slice indices [start, end] inclusive.

export const CORRIDORS = [
  { key: "STRAIGHT", start: 46, end: 1 }, // wraps around 0
  { key: "EXTRA_COVER", start: 2, end: 5 },
  { key: "COVER", start: 6, end: 8 },
  { key: "POINT", start: 9, end: 12 },
  { key: "THIRD_MAN", start: 13, end: 15 },
  { key: "FINE_LEG", start: 16, end: 18 },
  { key: "SQUARE_LEG", start: 19, end: 22 },
  { key: "MID_WICKET", start: 23, end: 25 },
  { key: "LONG_ON", start: 26, end: 27 },
  { key: "MID_ON", start: 28, end: 30 },
  { key: "LEG_GULLY", start: 31, end: 32 },
  { key: "LEG_SLIP", start: 33, end: 35 },
  { key: "BEHIND", start: 36, end: 41 },
  { key: "SLIP_CORDON", start: 42, end: 45 },
];

export function corridorForSlice(sliceIndex) {
  return CORRIDORS.find((c) => {
    if (c.start <= c.end) {
      return sliceIndex >= c.start && sliceIndex <= c.end;
    }
    // wrap-around corridor
    return sliceIndex >= c.start || sliceIndex <= c.end;
  });
}
