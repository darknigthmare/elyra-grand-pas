import { WORLD_ROUTE_SEGMENT_COUNT, type VisualPlane } from "./worldVisualData";

// Position in viewport widths. Each pool owns three persistent elements. Replace
// the image only after the previous copy is entirely outside the viewport.
export const speed = { far: 0.065, mid: 0.46, terrain: 1, near: 1.32 } as const;
const origin = { mid: 1.04, terrain: 0.48, near: 0.025 };
export const wrap = (value: number, n: number) => ((value % n) + n) % n;

export function projectTile(plane: Exclude<VisualPlane, "far">, slot: number, camera: number) {
  const displacement = camera * speed[plane] - origin[plane];
  const first = Math.ceil(displacement - 0.85);
  const index = first + wrap(slot - first, 3);
  return { index, center: index - displacement, variantIndex: wrap(index, WORLD_ROUTE_SEGMENT_COUNT) };
}

// Route counters saturate at the landmark. The landscape keeps travelling on
// excursions afterwards. A reload at the same step always gives the same view.
export function routeCamera(steps: number, goal: number) {
  return Number.isFinite(steps) && steps > 0 && goal > 0
    ? (steps / goal) * (WORLD_ROUTE_SEGMENT_COUNT - 1)
    : 0;
}
export function cameraFrame(from: number, to: number, elapsed: number, interval: number) {
  const fraction = Math.min(1, Math.max(0, elapsed / Math.max(1, interval)));
  return fraction === 1 ? to : from + (to - from) * fraction;
}
// A smooth approach over the final 120 steps, with no change of scroll speed.
export function approachZoom(distance: number, enabled: boolean) {
  if (!enabled || !Number.isFinite(distance) || distance < 0) return 1;
  const t = Math.max(0, 1 - distance / 120);
  return 1 + 0.115 * t * t * (3 - 2 * t);
}
