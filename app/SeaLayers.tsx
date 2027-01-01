import { memo, useLayoutEffect, useRef } from "react";
import type { Oreane } from "./oreane";
import { speed, wrap } from "./routeCamera";
import { paintSea } from "./seaArt";

const planes = [speed.far, speed.mid, speed.terrain, speed.near];
export function scrollSea(root: HTMLElement, camera: number) {
  root.dataset.camera = String(camera);
  const layers = root.querySelectorAll<HTMLElement>(".sea-plane");
  planes.forEach((v, i) => {
    // The repeated strip has a period of one full painting. Translate all
    // copies together and wrap at the exact pixel where they coincide.
    layers[i].style.transform = "translate3d(" + -wrap(camera * v, 1) * 50 + "%,0,0)";
  });
}
export const SeaLayers = memo(function SeaLayers({ story }: { story: Oreane }) {
  const ref = useRef<HTMLDivElement>(null);
  const route = story.choices.join("");
  const solved = story.solved;
  useLayoutEffect(() => {
    const art = paintSea(route, solved);
    const target = ref.current!;
    art.forEach((url, i) => {
      (target.children[i] as HTMLElement).style.backgroundImage = "url(" + url + ")";
    });
  }, [route, solved]);
  return (
    <div ref={ref} className="sea" data-complete={solved}>
      {planes.map((v) => (
        <div key={v} className="sea-plane" />
      ))}
      <div className="spray" />
    </div>
  );
});
