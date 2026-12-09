/* Shapes as lists of corners, shared by the pictures (visuals.js) and the geometry skills, so what a child sees is
   exactly what the skill reasons about. Corners are in a unit box around (0, 0), with y going down as on screen. */

const regular = (n, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = ((Math.PI * 2 * i) / n) - Math.PI / 2 + turn;
  return [Math.cos(a), Math.sin(a)];
});

export const SHAPES = {
  "equilateral triangle": regular(3),
  "isosceles triangle": [[0, -1.4], [0.85, 1], [-0.85, 1]],
  "scalene triangle": [[-0.4, -1.2], [1.4, 1], [-1.2, 0.7]],
  "right-angled triangle": [[-1, -1.2], [-1, 1], [1.6, 1]],
  square: [[-1, -1], [1, -1], [1, 1], [-1, 1]],
  rectangle: [[-1.6, -0.9], [1.6, -0.9], [1.6, 0.9], [-1.6, 0.9]],
  rhombus: [[0, -1.3], [0.9, 0], [0, 1.3], [-0.9, 0]],
  parallelogram: [[-1, -0.9], [1.7, -0.9], [1, 0.9], [-1.7, 0.9]],
  trapezium: [[-0.8, -0.9], [0.8, -0.9], [1.6, 0.9], [-1.6, 0.9]],
  kite: [[0, -1.1], [0.9, -0.3], [0, 1.5], [-0.9, -0.3]],
  "regular pentagon": regular(5),
  "regular hexagon": regular(6),
  "regular octagon": regular(8, Math.PI / 8),
  pentagon: [[0, -1.2], [1.2, -0.3], [0.8, 1.1], [-0.9, 1], [-1.1, -0.5]],
  hexagon: [[-1.1, -1], [0.2, -1], [0.2, 0], [1.2, 0], [1.2, 1], [-1.1, 1]],
};

/** How many sides each kind of polygon has, by name. */
export const POLYGON_NAMES = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon" };

export const rotatePoints = (pts, degrees) => {
  const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
export const centre = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];

/** The angle at each corner, in degrees (inside angles, for a shape that doesn't fold in on itself). */
export function cornerAngles(pts) {
  const n = pts.length;
  const orient = Math.sign(pts.reduce((sum, p, i) => sum + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0));
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]];
    const ang = (Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2))) * 180) / Math.PI;
    // Turning the "wrong" way at a corner means it points inwards: a reflex angle.
    const turn = Math.sign((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]));
    return turn === -orient ? 360 - ang : ang;
  });
}
export const rightAngles = (pts) => cornerAngles(pts).filter((a) => Math.abs(a - 90) < 0.5).length;
export const sideLengths = (pts) => pts.map((p, i) => Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1]));

/** True when the line through the shape's centre at this angle (degrees from horizontal) is a line of symmetry. */
export function isSymmetryLine(pts, degrees) {
  const [cx, cy] = centre(pts);
  const a = (degrees * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
  return pts.every(([x, y]) => {
    const dx = x - cx, dy = y - cy, along = dx * ux + dy * uy;
    const rx = cx + 2 * along * ux - dx, ry = cy + 2 * along * uy - dy;
    return pts.some(([qx, qy]) => Math.hypot(qx - rx, qy - ry) < 1e-6);
  });
}
/** Every line of symmetry, as angles from 0 up to (not including) 180 degrees, checked every half degree. */
export function symmetryLines(pts) {
  const found = [];
  for (let t = 0; t < 360; t++) if (isSymmetryLine(pts, t / 2)) found.push(t / 2);
  return found;
}

/* Solids, with their faces, edges and vertices. Curved solids have no counts here: KS2 books disagree on them. */
export const SOLIDS = {
  cube: { faces: 6, edges: 12, vertices: 8, flat: ["square"] },
  cuboid: { faces: 6, edges: 12, vertices: 8, flat: ["rectangle"] },
  "square-based pyramid": { faces: 5, edges: 8, vertices: 5, flat: ["square", "triangle"] },
  "triangular prism": { faces: 5, edges: 9, vertices: 6, flat: ["triangle", "rectangle"] },
  "triangular-based pyramid": { faces: 4, edges: 6, vertices: 4, flat: ["triangle"] },
  cylinder: { curved: true },
  cone: { curved: true },
  sphere: { curved: true },
};
