import { memo, useEffect, useRef } from "react";
import type { Universe } from "./gameData";

type Weather = Universe["ambient"] | "snow" | "clear" | "cloud";
type AtmosphereProps = {
  weather: Weather;
  twilight: boolean;
  paused: boolean;
  quiet: boolean;
};

const { round, sin, cos, PI } = Math;
const fraction = (n: number) => n - Math.floor(n);

// Render at the scale of the panorama's pixels, independent of screen density.
function paintSky(ctx: CanvasRenderingContext2D, weather: Weather, twilight: boolean, t: number) {
  const { width: w, height: h } = ctx.canvas;
  const density = Math.min(1, w / 480);
  const petals = weather === "leaves" || weather === "spores";
  const celestial = weather === "aether" || weather === "stars";
  const dark = twilight || weather === "fog" || weather === "stars" || weather === "rain";
  ctx.clearRect(0, 0, w, h);

  function dot(x: number, y: number, color: string, width = 1, height = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), width, height);
  }
  function glint(x: number, y: number, color: string, radius: number) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(0.23, color + "66");
    light.addColorStop(1, color + "00");
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    dot(x, y, "#ffffea");
  }
  if (celestial || twilight) {
    for (let i = 0; i < density * 145; i++) {
      const x = fraction(i * 0.75488) * w;
      const y = fraction(i * i * 0.5684) * h * 0.48;
      const alpha = 0.58 + 0.4 * sin(t * 1.6 + i * 4);
      ctx.globalAlpha = alpha * Math.min(1, (0.48 - y / h) * 5);
      if (i % 9 === 0 && alpha > 0.7) {
        dot(x - 1, y, "#a5ebff", 3);
        dot(x, y - 2, "#a5ebff", 1, 5);
      }
      dot(x, y, "#fffeea");
    }
    const meteor = (t + 0.35) % 12;
    if (meteor < 1.1) {
      for (let i = 0; i < 38; i++) {
        const travel = meteor * 110 - i;
        ctx.globalAlpha = (1 - i / 38) * sin((PI * meteor) / 1.1);
        dot(w * 0.76 - travel, h * 0.15 + travel / 2, "#ffecc8", 2);
      }
    }
  }

  if (weather === "leaves" || weather === "runes" || weather === "fog") {
    // A small flock crosses the sky in loose formation.
    for (let i = 0; i < 5; i++) {
      const x = (fraction(0.534 + t / 38) * 1.4 - 0.2) * w - 12 * Math.ceil(i / 2);
      const y = h * 0.275 + 4 * sin(t * 0.92 + i) + (i % 2 ? -1 : 1) * i * 3;
      const lift = 0.3 + 0.7 * sin(t * 6 + i * 2);
      ctx.globalAlpha = 0.74 - i * 0.06;
      for (let k = -4; k <= 4; k++) {
        dot(x + k, y - lift * Math.abs(k) * 0.76, "#28203a", 1, Math.abs(k) < 2 ? 2 : 1);
      }
    }
  }

  if (weather === "snow") {
    for (let i = 0; i < 164 * density; i++) {
      const drift = sin(i + t * 0.66) * 10;
      const x = w * fraction(i * 0.618 + t * 0.019) + drift;
      const y = h * fraction(i * 0.397 + t * (0.06 + (i % 3) * 0.024));
      ctx.globalAlpha = 0.38 + (i % 6) * 0.1;
      dot(x, y, "#effaff", 1 + (i % 2), 1 + (i % 2));
    }
  }
  if (weather === "rain") {
    for (let i = 0; i < 174 * density; i++) {
      const y = fraction(i * 0.4127 + t * (0.8 + (i % 5) * 0.15)) * h;
      const x = fraction(i * 0.7185 - (0.18 * y) / w) * w;
      ctx.globalAlpha = 0.13 + (i % 4) * 0.08;
      for (let k = 0; k < (i % 3) + 1; k++) dot(x - k, y + k * 5, "#a7eaff", 1, 5);
      if (i % 5 === 0) {
        const splash = fraction(t * 2 + i * 0.357);
        ctx.globalAlpha = (1 - splash) * 0.65;
        const radius = round(5 * splash);
        dot(
          fraction(i * 0.2352) * w - radius,
          (0.73 + 0.09 * fraction(i * 0.3456)) * h,
          i % 2 ? "#87ffff" : "#ff8ae8",
          2 * radius + 1,
        );
      }
    }
  }
  if (petals || weather === "aether") {
    const colors =
      weather === "spores"
        ? ["#92e36b", "#439853"]
        : weather === "aether"
          ? ["#fff9cf", "#a9efff"]
          : ["#ffe094", "#d97344"];
    for (let i = 0; i < 15 * density; i++) {
      const phase = i * 8.25 + t * 1.65;
      const x = fraction(i * 0.573 - t * 0.021) * w + 9 * sin(phase);
      const y = fraction(i * 0.236 + t * (0.03 + (i % 3) * 0.014)) * h + 4 * cos(phase);
      ctx.globalAlpha = 0.65 + 0.24 * sin(phase);
      const tilt = round(2 * cos(phase * 2));
      dot(x, y, colors[1], 3, 2);
      dot(x + tilt, y - 1, colors[0], 3);
      dot(x - tilt, y + 1, colors[1], 2);
    }
  }
  if (petals || weather === "fog") {
    for (let i = 0; i < 3; i++) {
      const x = w * [0.24, 0.71, 0.78][i] + 21 * sin(t * 0.6 + i) + 9 * cos(t * 1.85);
      const y = h * [0.65, 0.54, 0.62][i] + 10 * cos(t + i) + 4 * sin(t * 3.2);
      const wing = round(2.6 + 1.4 * sin(t * 18 + i * 4));
      ctx.globalAlpha = 0.95;
      dot(x, y - 1, "#28143d", 1, 4);
      for (const sign of [-1, 1]) {
        const left = sign === 1 ? 1 : 0;
        const tint = dark || i % 2 === 0 ? "#7aeaff" : "#ffd568";
        dot(x + left, y - 2, "#26224e", sign * wing, 4);
        dot(x + left, y - 1, tint, sign * (wing - 1), 2);
        dot(x + sign * (wing - 1), y - 2, "#fff9ce");
        dot(x + left, y + 2, tint, sign * 2);
      }
    }
  }

  const count = weather === "rain" && !twilight ? 0 : (twilight ? 66 : 42) * density;
  for (let i = 0; i < count; i++) {
    const phase = t * (0.6 + (i % 4) * 0.12) + i * 4.65;
    const x = w * fraction(i * 0.6191) + 9 * sin(phase);
    const y = h * (0.32 + fraction(i * i * 0.2398) * 0.56) + 11 * cos(phase * 0.9);
    ctx.globalAlpha = 0.5 + 0.49 * sin(phase * 1.45);
    const color =
      weather === "spores"
        ? "#8aff94"
        : weather === "aether"
          ? "#fff5ce"
          : i % 4 === 3 || dark
            ? "#78eaff"
            : "#ffda64";
    if (weather === "runes" && i % 4 === 0) {
      for (let j = -3; j <= 3; j++) {
        dot(x + 3 - Math.abs(j), y + j, color);
        dot(x - 3 + Math.abs(j), y + j, color);
      }
    } else if (i % 3 === 0) {
      dot(x, y, color);
    } else {
      glint(x, y, color, 3 + (i % 6));
    }
  }
  ctx.globalAlpha = 1;
}

export const Atmosphere = memo(function Atmosphere({ weather, twilight, paused, quiet }: AtmosphereProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    function resize() {
      if (!element || !ctx) return;
      const { clientWidth: w, clientHeight: h } = element;
      const pixel = Math.max(1.7, w / 720, h / 420);
      element.width = Math.max(1, round(w / pixel));
      element.height = Math.max(1, round(h / pixel));
      paintSky(ctx, weather, twilight, elapsed.current);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    let request = 0;
    let last = performance.now();
    function draw(now: number) {
      if (!ctx) return;
      if (now - last >= 1000 / 24) {
        elapsed.current += Math.min(0.1, (now - last) / 1000);
        last = now;
        paintSky(ctx, weather, twilight, elapsed.current);
      }
      request = requestAnimationFrame(draw);
    }
    if (!quiet && !paused) request = requestAnimationFrame(draw);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, [weather, twilight, paused, quiet]);

  return <canvas className="atmosphere" ref={canvas} />;
});
