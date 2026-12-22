// src/components/art/web/web.ts
//
// Draws a web as one SVG path: straight spokes from a middle point, and threads that sag
// between them.

type WebShape = {
  x: number;
  y: number;
  /** Where the first and last spokes point, in degrees; 0 is right and 90 is down. */
  from: number;
  to: number;
  spokes: number;
  /** Distance of each ring of thread from the middle. */
  rings: number[];
  /** Length of the spokes. */
  reach: number;
};

export function webPath({ x, y, from, to, spokes, rings, reach }: WebShape): string {
  const at = (degrees: number, distance: number) => {
    const angle = (degrees * Math.PI) / 180;
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  };
  const step = (to - from) / spokes;
  const angles = Array.from({ length: spokes + 1 }, (_, i) => from + step * i);
  const lines = angles.map((angle) => `M${x} ${y}L${at(angle, reach)}`);
  const threads = rings.map((ring) =>
    angles
      .slice(1)
      .map(
        (angle, i) =>
          `${i === 0 ? `M${at(from, ring)}` : ""}Q${at(angle - step / 2, ring * 0.82)} ${at(angle, ring)}`
      )
      .join("")
  );
  return [...lines, ...threads].join("");
}
