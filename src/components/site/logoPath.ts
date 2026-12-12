/**
 * Ramla's R logo (src/app/favicon.ico) as the centreline of its neon tube.
 *
 * The logo is one continuous line of even thickness that outlines a bold R. The
 * points below were measured from the 1024×1024 logo image and are listed in the
 * order the tube runs: up the inner stem and around the small triangle, down the
 * inner stem, across the bottom, up the outer stem, along the top, around the
 * bowl and down the leg to its round end. Both the header mark (SVG) and the
 * hero particles use them.
 */
export const LOGO_STROKE = 42; // tube thickness, in the same 1024 px units

const RAW: [number, number][] = [
  // the triangle inside the bowl: up the inner stem, out to the point, back
  [436, 520], [436, 352], [442, 343], [452, 346], [500, 378], [545, 412], [560, 430], [556, 444],
  [520, 468], [480, 494], [446, 514], [436, 528],
  // inner stem down, rounded bottom, outer stem up
  [436, 776], [430, 790], [414, 794], [292, 794], [278, 788], [275, 776],
  [275, 222], [279, 211], [292, 207],
  // top bar into the bowl
  [596, 207], [624, 212], [650, 226], [672, 246], [688, 266], [702, 288], [713, 308], [721, 328], [727, 348],
  [731, 368], [733, 390], [732, 410], [729, 430], [724, 450], [717, 470], [707, 490], [695, 510], [678, 530],
  [655, 550], [625, 568], [594, 586],
  // leg down to the round end
  [598, 600], [616, 630], [630, 650], [657, 690], [685, 730], [712, 770], [726, 795],
];

/** Chaikin corner cutting, keeping the two ends, so joins read as bent tube. */
function smooth(points: [number, number][], passes: number): [number, number][] {
  let pts = points;
  for (let p = 0; p < passes; p++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      next.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25]);
      next.push([x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

export const LOGO_POINTS = smooth(RAW, 2);

/** SVG path data for the centreline; stroke it with LOGO_STROKE and round caps. */
export const LOGO_PATH_D = LOGO_POINTS.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** viewBox that fits the logo and its stroke. */
export const LOGO_VIEWBOX = "240 172 530 660";
