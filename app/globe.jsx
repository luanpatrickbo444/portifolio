"use client";
import { useEffect, useRef } from "react";
import { geoOrthographic, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import earth from "world-atlas/land-110m.json";
const land = feature(earth, earth.objects.land),
  grid = geoGraticule10();
export default function Globe({ coords }) {
  const canvas = useRef(),
    current = useRef([0, 0]);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    const project = geoOrthographic().scale(365).translate([400, 400]);
    const path = geoPath(project, ctx);
    let frame;
    function draw() {
      const [x, y] = current.current,
        dx = ((((coords[0] - x + 540) % 360) + 360) % 360) - 180,
        dy = coords[1] - y;
      const k = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : 0.095;
      current.current = [x + k * dx, y + k * dy];
      project.rotate([-current.current[0], -current.current[1]]);
      ctx.clearRect(0, 0, 800, 800);
      for (const [obj, color, fill] of [
        [{ type: "Sphere" }, "#e9d5ab88", "#133f36"],
        [grid, "#ffffff26"],
        [land, "#ecd09d99", "#68837588"],
      ]) {
        ctx.beginPath();
        path(obj);
        ctx.strokeStyle = color;
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        ctx.stroke();
      }
      const [u, v] = project(coords);
      if (Math.abs(dx) < 85) {
        for (const r of [8, 19]) {
          ctx.beginPath();
          ctx.arc(u, v, r, 0, Math.PI * 2);
          ctx.fillStyle = "#ffdfa0";
          ctx.strokeStyle = "#ffdfa0";
          r === 8 ? ctx.fill() : ctx.stroke();
        }
      }
      if (k < 1 && Math.abs(dx) + Math.abs(dy) > 0.05)
        frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [coords]);
  return <canvas aria-hidden width="800" height="800" ref={canvas} />;
}
