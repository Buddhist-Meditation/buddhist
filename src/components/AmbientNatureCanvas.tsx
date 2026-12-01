import React, { useEffect, useRef } from "react";
import type { SanctuaryScene, TimeTheme } from "../types/sanctuary";

interface Props {
  scene: SanctuaryScene;
  theme: TimeTheme;
}

interface Bird {
  x: number;
  y: number;
  vx: number;
  size: number;
  phase: number;
  flapSpeed: number;
}

interface Leaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  swayPhase: number;
  color: string;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface Fish {
  x: number;
  baseY: number;
  dir: number;
  progress: number;
  duration: number;
  wait: number;
  size: number;
  spawnedRipple: boolean;
}

interface CanopySprig {
  side: "left" | "right";
  yPct: number;
  len: number;
  phase: number;
  speed: number;
}

const LEAF_COLORS_DAY = ["#7c9060", "#95a166", "#b89558", "#657d52"];
const LEAF_COLORS_NIGHT = ["#243832", "#2f4439", "#3c4236"];

export const AmbientNatureCanvas: React.FC<Props> = ({ scene, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const birds: Bird[] =
      theme === "day" && scene.hasBirds
        ? Array.from({ length: 5 }, (_, i) => ({
            x: (i * 0.22 + 0.08) * (width || 1200),
            y:
              (0.08 + Math.random() * (scene.skyMaxYPct / 100 - 0.1)) *
              (height || 700),
            vx: 0.25 + Math.random() * 0.28,
            size: 5 + Math.random() * 4,
            phase: Math.random() * Math.PI * 2,
            flapSpeed: 0.045 + Math.random() * 0.025,
          }))
        : [];

    const leaves: Leaf[] = scene.hasLeaves
      ? Array.from({ length: 9 }, () => ({
          x: Math.random() * (width || 1200),
          y: Math.random() * (height || 700),
          vx: 0.14 + Math.random() * 0.2,
          vy: 0.2 + Math.random() * 0.28,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.016,
          size: 3.6 + Math.random() * 3.2,
          swayPhase: Math.random() * Math.PI * 2,
          color:
            theme === "day"
              ? LEAF_COLORS_DAY[Math.floor(Math.random() * LEAF_COLORS_DAY.length)]
              : LEAF_COLORS_NIGHT[
                  Math.floor(Math.random() * LEAF_COLORS_NIGHT.length)
                ],
        }))
      : [];

    // Subtle swaying marginal tree twigs & leaves for gentle organic breeze
    const sprigs: CanopySprig[] = scene.hasLeaves
      ? [
          { side: "left", yPct: 14, len: 54, phase: 0.3, speed: 0.014 },
          { side: "left", yPct: 26, len: 42, phase: 1.7, speed: 0.017 },
          { side: "right", yPct: 16, len: 56, phase: 2.5, speed: 0.015 },
          { side: "right", yPct: 29, len: 40, phase: 4.1, speed: 0.013 },
        ]
      : [];

    const fireflies: Firefly[] =
      theme === "night"
        ? Array.from({ length: 16 }, () => ({
            x: Math.random() * (width || 1200),
            y: (0.28 + Math.random() * 0.62) * (height || 700),
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.2,
            phase: Math.random() * Math.PI * 2,
            radius: 1.5 + Math.random() * 1.5,
          }))
        : [];

    const ripples: Ripple[] = [];
    let rippleCooldown = 30;

    const fishes: Fish[] = scene.waterZone
      ? Array.from({ length: 3 }, (_, idx) => {
          const wz = scene.waterZone!;
          return {
            x:
              ((wz.xMinPct + 8 + Math.random() * (wz.xMaxPct - wz.xMinPct - 16)) /
                100) *
              (width || 1200),
            baseY:
              ((wz.yMinPct + 6 + Math.random() * (wz.yMaxPct - wz.yMinPct - 10)) /
                100) *
              (height || 700),
            dir: idx % 2 === 0 ? 1 : -1,
            progress: 0,
            duration: 145 + Math.random() * 45,
            wait: 40 + idx * 95,
            size: 7.5 + Math.random() * 3.5,
            spawnedRipple: false,
          };
        })
      : [];

    let tick = 0;

    const drawFrame = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // Gentle daylight shafts in Day mode
      if (theme === "day") {
        const sunPulse = 0.05 + 0.016 * Math.sin(tick * 0.012);
        const sunGrad = ctx.createLinearGradient(0, 0, width * 0.65, height * 0.75);
        sunGrad.addColorStop(
          0,
          `rgba(255, 244, 212, ${(sunPulse * 1.35).toFixed(3)})`
        );
        sunGrad.addColorStop(0.5, `rgba(255, 240, 200, ${sunPulse.toFixed(3)})`);
        sunGrad.addColorStop(1, "rgba(255, 240, 200, 0)");
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(width * 0.45, 0);
        ctx.lineTo(width * 0.8, height);
        ctx.lineTo(width * 0.1, height);
        ctx.closePath();
        ctx.fill();
      }

      // Subtle swaying canopy twigs & leaves at screen edges
      if (scene.hasLeaves && !prefersReducedMotion) {
        const twigColor =
          theme === "day"
            ? "rgba(74, 96, 62, 0.36)"
            : "rgba(32, 48, 46, 0.44)";
        const leafColor =
          theme === "day"
            ? "rgba(92, 118, 72, 0.42)"
            : "rgba(38, 60, 56, 0.48)";

        for (const sp of sprigs) {
          const sway = Math.sin(tick * sp.speed + sp.phase) * 0.08;
          const baseX = sp.side === "left" ? -4 : width + 4;
          const baseY = (sp.yPct / 100) * height;
          const dir = sp.side === "left" ? 1 : -1;

          ctx.save();
          ctx.translate(baseX, baseY);
          ctx.rotate(sway);
          ctx.strokeStyle = twigColor;
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(dir * sp.len * 0.5, 6, dir * sp.len, 14);
          ctx.stroke();

          ctx.fillStyle = leafColor;
          for (let l = 1; l <= 3; l++) {
            const lx = dir * sp.len * (l * 0.28);
            const ly = l * 3.8;
            ctx.beginPath();
            ctx.ellipse(
              lx,
              ly + (l % 2 === 0 ? -4 : 4),
              6.5,
              2.8,
              dir * (l % 2 === 0 ? -0.45 : 0.45),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Water stream, expanding ripples & surfacing fish
      if (scene.waterZone) {
        const wz = scene.waterZone;

        if (wz.hasStream && wz.streamXPct && wz.streamTopPct && wz.streamBottomPct) {
          const sx = (wz.streamXPct / 100) * width;
          const topY = (wz.streamTopPct / 100) * height;
          const botY = (wz.streamBottomPct / 100) * height;
          const span = botY - topY;
          ctx.lineCap = "round";
          for (let i = 0; i < 6; i++) {
            const offset = (tick * 1.1 + i * (span / 6)) % span;
            const xOff = (i - 2.5) * 4.2;
            const segY = topY + offset;
            const segLen = Math.min(24, botY - segY);
            if (segLen > 3) {
              ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(sx + xOff, segY);
              ctx.lineTo(
                sx + xOff + Math.sin(tick * 0.04 + i) * 1.1,
                segY + segLen
              );
              ctx.stroke();
            }
          }
        }

        rippleCooldown -= 1;
        if (rippleCooldown <= 0 && !prefersReducedMotion) {
          rippleCooldown = 55 + Math.random() * 55;
          ripples.push({
            x:
              ((wz.xMinPct + Math.random() * (wz.xMaxPct - wz.xMinPct)) / 100) *
              width,
            y:
              ((wz.yMinPct + Math.random() * (wz.yMaxPct - wz.yMinPct)) / 100) *
              height,
            r: 2,
            maxR: 18 + Math.random() * 20,
            alpha: theme === "day" ? 0.42 : 0.28,
          });
        }

        for (const f of fishes) {
          if (f.wait > 0) {
            f.wait -= 1;
            continue;
          }
          f.progress += 1;
          const t = f.progress / f.duration;
          if (t >= 1) {
            f.progress = 0;
            f.wait = 95 + Math.random() * 140;
            f.spawnedRipple = false;
            f.x =
              ((wz.xMinPct + 8 + Math.random() * (wz.xMaxPct - wz.xMinPct - 16)) /
                100) *
              width;
            f.baseY =
              ((wz.yMinPct + 6 + Math.random() * (wz.yMaxPct - wz.yMinPct - 10)) /
                100) *
              height;
            f.dir = Math.random() > 0.5 ? 1 : -1;
            continue;
          }

          const arc = Math.sin(t * Math.PI);
          const fx = f.x + f.dir * (t - 0.5) * 44;
          const fy = f.baseY - arc * 14;
          const opacity =
            Math.sin(t * Math.PI) * (theme === "day" ? 0.68 : 0.48);

          if (t >= 0.46 && !f.spawnedRipple) {
            f.spawnedRipple = true;
            ripples.push({
              x: fx,
              y: fy + 2,
              r: 3,
              maxR: 26,
              alpha: theme === "day" ? 0.52 : 0.35,
            });
          }

          ctx.save();
          ctx.translate(fx, fy);
          ctx.scale(f.dir, 1);
          ctx.rotate(-Math.cos(t * Math.PI) * 0.45);
          ctx.fillStyle =
            theme === "day"
              ? `rgba(186, 102, 54, ${opacity.toFixed(3)})`
              : `rgba(176, 198, 222, ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, f.size, f.size * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-f.size * 0.85, 0);
          ctx.lineTo(-f.size * 1.32, -f.size * 0.3);
          ctx.lineTo(-f.size * 1.32, f.size * 0.3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 0.22;
          const progress = rp.r / rp.maxR;
          const curAlpha = rp.alpha * (1 - progress);
          if (curAlpha <= 0.01 || rp.r >= rp.maxR) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle =
            theme === "day"
              ? `rgba(255, 255, 255, ${curAlpha.toFixed(3)})`
              : `rgba(210, 226, 248, ${curAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.35, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Birds gliding in daylight
      if (theme === "day" && scene.hasBirds && !prefersReducedMotion) {
        ctx.strokeStyle = "rgba(62, 54, 46, 0.54)";
        ctx.lineWidth = 1.45;
        ctx.lineCap = "round";
        for (const b of birds) {
          b.x += b.vx;
          b.y += Math.sin(tick * 0.018 + b.phase) * 0.14;
          if (b.x > width + 30) {
            b.x = -30;
            b.y =
              (0.06 + Math.random() * (scene.skyMaxYPct / 100 - 0.08)) * height;
          }
          const flap =
            Math.sin(tick * b.flapSpeed + b.phase) * (b.size * 0.55);
          ctx.beginPath();
          ctx.moveTo(b.x - b.size, b.y + flap);
          ctx.quadraticCurveTo(
            b.x - b.size * 0.45,
            b.y - b.size * 0.45,
            b.x,
            b.y
          );
          ctx.quadraticCurveTo(
            b.x + b.size * 0.45,
            b.y - b.size * 0.45,
            b.x + b.size,
            b.y + flap
          );
          ctx.stroke();
        }
      }

      // Drifting leaves
      if (scene.hasLeaves && !prefersReducedMotion) {
        for (const lf of leaves) {
          lf.x += lf.vx + Math.sin(tick * 0.02 + lf.swayPhase) * 0.24;
          lf.y += lf.vy;
          lf.rot += lf.vRot;
          if (lf.y > height + 20 || lf.x > width + 20) {
            lf.y = -15;
            lf.x = Math.random() * width;
          }
          ctx.save();
          ctx.translate(lf.x, lf.y);
          ctx.rotate(lf.rot);
          ctx.globalAlpha = theme === "day" ? 0.48 : 0.28;
          ctx.fillStyle = lf.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, lf.size, lf.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }

      // Night fireflies drifting organically
      if (theme === "night" && !prefersReducedMotion) {
        for (const ff of fireflies) {
          ff.x += ff.vx + Math.sin(tick * 0.015 + ff.phase) * 0.16;
          ff.y += ff.vy + Math.cos(tick * 0.013 + ff.phase) * 0.12;
          if (ff.x < 0) ff.x = width;
          if (ff.x > width) ff.x = 0;
          if (ff.y < height * 0.22) ff.y = height * 0.9;
          if (ff.y > height * 0.94) ff.y = height * 0.25;

          const glow =
            0.18 +
            0.78 * Math.pow(0.5 + 0.5 * Math.sin(tick * 0.045 + ff.phase), 2);
          const grad = ctx.createRadialGradient(
            ff.x,
            ff.y,
            0.3,
            ff.x,
            ff.y,
            ff.radius * 5
          );
          grad.addColorStop(0, `rgba(248, 236, 138, ${glow.toFixed(3)})`);
          grad.addColorStop(
            0.4,
            `rgba(218, 224, 102, ${(glow * 0.36).toFixed(3)})`
          );
          grad.addColorStop(1, "rgba(218, 224, 102, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ff.x, ff.y, ff.radius * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [scene, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
      aria-hidden="true"
    />
  );
};
