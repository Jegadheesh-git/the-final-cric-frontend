import { SLICE_ANGLE, TOTAL_SLICES } from "./constants";
import { RADIAL_BANDS } from "./radialBands";
import { describeWedgePath } from "./geometry";

export function generateRegions() {
  const regions = [];
  for (let sliceIndex = 0; sliceIndex < TOTAL_SLICES; sliceIndex++) {
    const startAngle = sliceIndex * SLICE_ANGLE;
    const endAngle = (sliceIndex + 1) * SLICE_ANGLE;
    for (const band of RADIAL_BANDS) {
      regions.push({
        regionId: `${sliceIndex}-${band.bandIndex}`,
        sliceIndex,
        bandIndex: band.bandIndex,
        startAngle,
        endAngle,
        innerRadius: band.innerRadius,
        outerRadius: band.outerRadius,
        path: describeWedgePath(
          startAngle,
          endAngle,
          band.innerRadius,
          band.outerRadius,
        ),
      });
    }
  }
  return regions;
}
