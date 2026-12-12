"use client";
import { useRef, useEffect } from "react";
import { geoEquirectangular, geoPath, geoOrthographic } from "d3-geo";
import { feature } from "topojson-client";
import earth from "world-atlas/land-110m.json";

// Build a reusable sample of the continents in geographic coordinates.
let dots;
function landDots() {
  if (dots) return dots;
  dots = [];
  const mask = document.createElement("canvas");
  mask.width = 1440;
  mask.height = 720;
  const ctx = mask.getContext("2d");
  ctx.beginPath();
  geoPath(
    geoEquirectangular()
      .translate([720, 360])
      .scale(720 / Math.PI),
    ctx,
  )(feature(earth, earth.objects.land));
  ctx.fill();
  const pixels = ctx.getImageData(0, 0, 1440, 720).data;
  for (let lat = -82; lat < 85; lat += 0.88) {
    const step = 0.88 / Math.cos((lat * Math.PI) / 180);
    for (let lon = -180; lon < 180; lon += step) {
      const index =
        Math.floor(360 - lat * 4) * 1440 + Math.floor(720 + lon * 4);
      if (pixels[index * 4 + 3] > 100) dots.push([lon, lat]);
    }
  }
  return dots;
}
// Sample the glyphs once, then interpolate geographic points into the lettering.
function lettering() {
  const mask = document.createElement("canvas");
  mask.width = 1100;
  mask.height = 420;
  const ctx = mask.getContext("2d");
  ctx.font = "bold 440px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("160+", 550, 367, 1060);
  const pixels = ctx.getImageData(0, 0, 1100, 420).data,
    points = [];
  for (let y = 0; y < 420; y += 4)
    for (let x = 0; x < 1100; x += 4)
      if (pixels[(y * 1100 + x) * 4 + 3] > 100) points.push([x - 550, y - 211]);
  return points;
}
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => x * x * (3 - 2 * x);
export default function Network() {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d"),
      hero = canvas.parentElement,
      story = hero.parentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const dest = lettering(),
      land = landDots();
    let frame,
      visible = true,
      w,
      h,
      scale,
      px = 0,
      py = 0;
    const projection = geoOrthographic();
    function size() {
      w = hero.clientWidth;
      h = hero.clientHeight;
      scale = Math.min(devicePixelRatio, 1.6);
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      schedule();
    }
    function draw() {
      frame = null;
      const top = story.getBoundingClientRect().top;
      const t = motion.matches
        ? 0
        : clamp(-top / (story.offsetHeight - h || 1));
      const orbit = ease(clamp(t / 0.52)),
        blend = ease(clamp((t - 0.44) / 0.49));
      const fade = ease(clamp(t / 0.34));
      hero.style.setProperty("--stage", t);
      hero.style.setProperty("--fade", fade);
      hero.style.setProperty("--arrive", ease(clamp((t - 0.75) / 0.22)));
      hero.style.setProperty("--mx", motion.matches ? "0px" : px * 13 + "px");
      hero.style.setProperty("--my", motion.matches ? "0px" : py * 9 + "px");
      hero.dataset.phase = t > 0.77 ? "reach" : t > 0.32 ? "moving" : "intro";
      ctx.clearRect(0, 0, w, h);
      if (t < 0.025) return;
      const radius = Math.min(w * 0.42, h * 0.345) * (1.75 - 0.75 * orbit);
      const centerX = w * (0.79 - 0.29 * orbit),
        centerY = h * (0.62 - 0.1 * orbit);
      projection
        .scale(radius)
        .translate([centerX, centerY])
        .rotate([58 - orbit * 50 + blend * 50, -18, -10]);
      const letterScale = Math.min((w * 0.89) / 1100, (h * 0.42) / 420);
      const wave = Math.sin(Math.PI * blend),
        size = Math.max(1.15, letterScale * 2.9);
      ctx.strokeStyle = "#f8d798";
      ctx.globalAlpha = fade * (1 - blend) * 0.45;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 2, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([1, 7]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 12, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.fillStyle = "#ffdda0";
      for (let i = 0; i < land.length; i++) {
        const [x, y] = projection(land[i]);
        const [tx, ty] = dest[(i * 173) % dest.length];
        const delta = wave * Math.sin(i * 1.738) * Math.min(w, h) * 0.14;
        const u =
          x * (1 - blend) + (w * 0.5 + tx * letterScale) * blend + delta;
        const v =
          y * (1 - blend) +
          (h * 0.45 + ty * letterScale) * blend +
          delta * Math.cos(i * 39);
        const lon =
          ((land[i][0] + 58 - orbit * 50 + blend * 50) * Math.PI) / 180;
        const depth = 0.17 + 0.81 * clamp(Math.cos(lon));
        ctx.globalAlpha =
          fade * (depth * (1 - blend) + blend * (0.55 + (0.45 * (i % 10)) / 9));
        ctx.fillRect(u, v, size, size);
      }
      ctx.globalAlpha = 1;
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const display = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      schedule();
    });
    display.observe(story);
    const resize = new ResizeObserver(size);
    resize.observe(hero);
    function move(e) {
      if (
        e.pointerType === "mouse" &&
        visible &&
        !motion.matches &&
        scrollY < 100
      ) {
        px = e.clientX / innerWidth - 0.5;
        py = e.clientY / innerHeight - 0.5;
        schedule();
      }
    }
    size();
    addEventListener("scroll", schedule, { passive: true });
    hero.addEventListener("pointermove", move);
    motion.addEventListener("change", size);
    return () => {
      display.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      hero.removeEventListener("pointermove", move);
      motion.removeEventListener("change", size);
    };
  }, []);
  return <canvas className="particles" ref={ref} aria-hidden />;
}
