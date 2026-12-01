import React, { useCallback, useEffect, useRef, useState } from "react";
import type { SanctuaryScene, TimeTheme } from "../types/sanctuary";
import { assetUrl } from "../utils/assetUrl";
import { resolveCachedMediaUrl } from "../utils/mediaDownloads";
import { AmbientNatureCanvas } from "./AmbientNatureCanvas";

interface Props {
  scene: SanctuaryScene;
  theme: TimeTheme;
  preloadScenes?: SanctuaryScene[];
  onPrevScene: () => void;
  onNextScene: () => void;
}

interface StageLayer {
  uid: number;
  scene: SanctuaryScene;
  resolvedSrc: string;
  visible: boolean;
  failed: boolean;
}

const CROSSFADE_CLEANUP_MS = 1350;

export const SanctuaryStage: React.FC<Props> = ({
  scene,
  theme,
  preloadScenes = [],
  onPrevScene,
  onNextScene,
}) => {
  const uidCounterRef = useRef(1);
  const [layers, setLayers] = useState<StageLayer[]>(() => [
    {
      uid: 1,
      scene,
      resolvedSrc: assetUrl(scene.imageSrc),
      visible: true,
      failed: false,
    },
  ]);

  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(
    null
  );
  const cleanupTimersRef = useRef<number[]>([]);
  const rafIdsRef = useRef<number[]>([]);
  const preloadedSetRef = useRef<Set<string>>(new Set());
  const isNight = theme === "night";

  // Resolve initial cached URL on first mount if available
  useEffect(() => {
    let cancelled = false;
    resolveCachedMediaUrl(scene.imageSrc).then((url) => {
      if (cancelled) return;
      setLayers((prev) =>
        prev.map((layer) =>
          layer.uid === 1 && layer.resolvedSrc !== url
            ? { ...layer, resolvedSrc: url }
            : layer
        )
      );
    });
    return () => {
      cancelled = true;
    };
    // Run only once on initial mount; subsequent changes handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push a fresh incoming layer whenever scene changes (covers taps, swipes, auto-cycle, Day/Night, and all 5 theme packs)
  const lastRequestedKeyRef = useRef<string>(`${scene.id}::${scene.imageSrc}`);
  useEffect(() => {
    const currentKey = `${scene.id}::${scene.imageSrc}`;
    if (lastRequestedKeyRef.current === currentKey) return;
    lastRequestedKeyRef.current = currentKey;

    let cancelled = false;
    resolveCachedMediaUrl(scene.imageSrc).then((url) => {
      if (cancelled) return;
      const nextUid = ++uidCounterRef.current;
      setLayers((prev) => {
        // Keep at most the latest visible base layer + most recent layer so rapid switches stay smooth without bloating DOM
        const settled = prev.filter((l) => l.visible).slice(-1);
        const recent = prev.slice(-1).filter((l) => !settled.includes(l));
        return [
          ...settled,
          ...recent,
          {
            uid: nextUid,
            scene,
            resolvedSrc: url,
            visible: false,
            failed: false,
          },
        ];
      });
    });

    return () => {
      cancelled = true;
    };
  }, [scene]);

  // Preload adjacent scenes quietly so next/prev and auto-advance dissolve instantaneously
  useEffect(() => {
    let cancelled = false;
    for (const target of preloadScenes) {
      if (!target || preloadedSetRef.current.has(target.imageSrc)) continue;
      preloadedSetRef.current.add(target.imageSrc);
      resolveCachedMediaUrl(target.imageSrc).then((url) => {
        if (cancelled) return;
        const img = new Image();
        img.decoding = "async";
        img.src = url;
      });
    }
    return () => {
      cancelled = true;
    };
  }, [preloadScenes]);

  // Cleanup pending timers / RAFs on unmount
  useEffect(() => {
    return () => {
      for (const id of cleanupTimersRef.current) window.clearTimeout(id);
      for (const id of rafIdsRef.current) window.cancelAnimationFrame(id);
    };
  }, []);

  const activateLayer = useCallback((uid: number, failed = false) => {
    // Double RAF guarantees browser commits opacity: 0 before transitioning to opacity: 1
    const outerRaf = window.requestAnimationFrame(() => {
      const innerRaf = window.requestAnimationFrame(() => {
        setLayers((prev) =>
          prev.map((layer) =>
            layer.uid === uid
              ? { ...layer, visible: true, failed: failed || layer.failed }
              : layer
          )
        );
        const timerId = window.setTimeout(() => {
          setLayers((prev) => {
            const targetIdx = prev.findIndex((l) => l.uid === uid);
            if (targetIdx <= 0) return prev;
            // Only remove older layers underneath once this layer has settled
            const target = prev[targetIdx];
            if (!target.visible) return prev;
            return prev.slice(targetIdx);
          });
        }, CROSSFADE_CLEANUP_MS);
        cleanupTimersRef.current.push(timerId);
      });
      rafIdsRef.current.push(innerRaf);
    });
    rafIdsRef.current.push(outerRaf);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    // Horizontal swipe gesture (touch or drag)
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      if (dx < 0) {
        onNextScene();
      } else {
        onPrevScene();
      }
      return;
    }

    // Simple tap / click: left half -> previous, right half -> next
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      if (relX >= rect.width / 2) {
        onNextScene();
      } else {
        onPrevScene();
      }
    }
  };

  const topLayer = layers[layers.length - 1];
  const activeLayer = topLayer?.visible ? topLayer : layers[0];

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none cursor-pointer touch-pan-y"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      role="region"
      aria-label={scene.nameEn}
    >
      {/* Stacked watercolor painting layers for seamless cross-dissolve across all themes */}
      {layers.map((layer) => (
        <div
          key={layer.uid}
          className="absolute inset-0 scene-crossfade"
          style={{
            opacity: layer.visible ? 1 : 0,
            transform: layer.visible ? "scale(1)" : "scale(1.016)",
          }}
        >
          <div className="w-full h-full animate-ken-burns">
            {!layer.failed ? (
              <img
                src={layer.resolvedSrc}
                alt={layer.scene.nameEn}
                referrerPolicy="no-referrer"
                draggable={false}
                decoding="async"
                onLoad={() => {
                  if (!layer.visible) {
                    activateLayer(layer.uid, false);
                  }
                }}
                onError={() => {
                  if (!layer.visible) {
                    activateLayer(layer.uid, true);
                  } else {
                    setLayers((prev) =>
                      prev.map((l) =>
                        l.uid === layer.uid ? { ...l, failed: true } : l
                      )
                    );
                  }
                }}
                style={{
                  objectPosition: `${layer.scene.focalPoint.xPct}% ${layer.scene.focalPoint.yPct}%`,
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-stone-200 to-stone-300 dark:from-slate-900 dark:to-slate-950 transition-colors duration-1000" />
            )}
          </div>
        </div>
      ))}

      {/* Subtle living shimmer over painted clay oil-lamp flames in Night mode */}
      <div
        className={`absolute inset-0 pointer-events-none z-15 transition-opacity duration-1000 ease-in-out ${
          isNight && activeLayer?.scene.lampGlows?.length
            ? "opacity-100"
            : "opacity-0"
        }`}
      >
        {isNight &&
          activeLayer?.scene.lampGlows?.map((glow, idx) => (
            <div
              key={`${activeLayer.scene.id}-glow-${idx}`}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full animate-lamp-glow"
              style={{
                left: `${glow.xPct}%`,
                top: `${glow.yPct}%`,
                width: `${(glow.radius ?? 75) * 2}px`,
                height: `${(glow.radius ?? 75) * 2}px`,
                background:
                  "radial-gradient(circle, rgba(255, 206, 112, 0.24) 0%, rgba(242, 154, 58, 0.08) 45%, rgba(242, 154, 58, 0) 75%)",
                mixBlendMode: "screen",
                animationDelay: `${idx * 0.6}s`,
              }}
            />
          ))}
      </div>

      {/* Living nature animations (birds, leaves, ripples, fish, fireflies) */}
      <AmbientNatureCanvas scene={scene} theme={theme} />

      {/* Subtle contrast scrims for top & bottom text */}
      <div
        className="absolute inset-x-0 top-0 h-32 pointer-events-none z-25 transition-all duration-1000 ease-in-out"
        style={{
          background: isNight
            ? "linear-gradient(to bottom, rgba(7, 10, 18, 0.72) 0%, rgba(7, 10, 18, 0.26) 60%, rgba(7, 10, 18, 0) 100%)"
            : "linear-gradient(to bottom, rgba(24, 21, 18, 0.5) 0%, rgba(24, 21, 18, 0.16) 60%, rgba(24, 21, 18, 0) 100%)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-36 pointer-events-none z-25 transition-all duration-1000 ease-in-out"
        style={{
          background: isNight
            ? "linear-gradient(to top, rgba(7, 10, 18, 0.8) 0%, rgba(7, 10, 18, 0.34) 60%, rgba(7, 10, 18, 0) 100%)"
            : "linear-gradient(to top, rgba(24, 21, 18, 0.58) 0%, rgba(24, 21, 18, 0.2) 60%, rgba(24, 21, 18, 0) 100%)",
        }}
      />
    </div>
  );
};
