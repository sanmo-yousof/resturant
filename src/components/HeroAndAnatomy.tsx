import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ANATOMY_CALLOUTS } from '../data/menu';
import layer0 from '../../assets/layers/layer_0.png';
import layer1 from '../../assets/layers/layer_1.png';
import layer2 from '../../assets/layers/layer_2.png';
import layer3 from '../../assets/layers/layer_3.png';
import layer4 from '../../assets/layers/layer_4.png';
import layer5 from '../../assets/layers/layer_5.png';
import layer6 from '../../assets/layers/layer_6.png';
import layer7 from '../../assets/layers/layer_7.png';

interface LayerConfig {
  index: number;
  src: string;
  width: number;
  height: number;
  zIndex: number;
  assembledY: number;
  explodedY: number;
  expandStart: number;
  expandEnd: number;
}

const BURGER_LAYERS: LayerConfig[] = [
  {
    index: 0,
    src: layer0,
    width: 439,
    height: 202,
    zIndex: 8,
    assembledY: -128,
    explodedY: -628,
    expandStart: 0.0,
    expandEnd: 0.84,
  },
  {
    index: 1,
    src: layer1,
    width: 428,
    height: 106,
    zIndex: 7,
    assembledY: -102,
    explodedY: -438,
    expandStart: 0.04,
    expandEnd: 0.88,
  },
  {
    index: 2,
    src: layer2,
    width: 493,
    height: 187,
    zIndex: 6,
    assembledY: -45,
    explodedY: -256,
    expandStart: 0.07,
    expandEnd: 0.91,
  },
  {
    index: 3,
    src: layer3,
    width: 437,
    height: 128,
    zIndex: 5,
    assembledY: 7,
    explodedY: -62,
    expandStart: 0.1,
    expandEnd: 0.94,
  },
  {
    index: 4,
    src: layer4,
    width: 436,
    height: 168,
    zIndex: 4,
    assembledY: 25,
    explodedY: 122,
    expandStart: 0.12,
    expandEnd: 0.96,
  },
  {
    index: 5,
    src: layer5,
    width: 435,
    height: 154,
    zIndex: 3,
    assembledY: 55,
    explodedY: 319,
    expandStart: 0.12,
    expandEnd: 0.96,
  },
  {
    index: 6,
    src: layer6,
    width: 428,
    height: 110,
    zIndex: 2,
    assembledY: 113,
    explodedY: 487,
    expandStart: 0.08,
    expandEnd: 0.92,
  },
  {
    index: 7,
    src: layer7,
    width: 439,
    height: 151,
    zIndex: 1,
    assembledY: 136,
    explodedY: 654,
    expandStart: 0.02,
    expandEnd: 0.86,
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

interface HeroAndAnatomyProps {
  onOpenReservation: () => void;
  menuSlotRef: RefObject<HTMLDivElement | null>;
  atelierSlotRef: RefObject<HTMLDivElement | null>;
  atelierCanvasRef: RefObject<HTMLCanvasElement | null>;
  selectedBurgerId: string;
  children?: ReactNode;
}

export function HeroAndAnatomy({
  onOpenReservation,
  menuSlotRef,
  atelierSlotRef,
  atelierCanvasRef,
  selectedBurgerId,
  children,
}: HeroAndAnatomyProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const heroSlotRef = useRef<HTMLDivElement | null>(null);
  const anatomyRef = useRef<HTMLElement | null>(null);

  const stackRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLImageElement | null)[]>([]);

  const layerCounterRef = useRef<HTMLSpanElement | null>(null);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);
  const hintLabelRef = useRef<HTMLSpanElement | null>(null);
  const mobileTitleRef = useRef<HTMLSpanElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const smoothF1Ref = useRef(0);
  const smoothAnatRef = useRef(0);
  const smoothF2Ref = useRef(0);
  const smoothF3Ref = useRef(0);
  const tabPulseRef = useRef(0);
  const selectedBurgerRef = useRef(selectedBurgerId);
  const prevBurgerIdRef = useRef(selectedBurgerId);
  const initializedRef = useRef(false);
  const lastStageMaskRef = useRef(0);
  const lastStatusKeyRef = useRef('');

  const [stageMask, setStageMask] = useState(0);

  useEffect(() => {
    selectedBurgerRef.current = selectedBurgerId;
    if (prevBurgerIdRef.current !== selectedBurgerId) {
      prevBurgerIdRef.current = selectedBurgerId;
      tabPulseRef.current = 1;
    }
  }, [selectedBurgerId]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const heroEl = heroRef.current;
      const slotEl = heroSlotRef.current;
      const anatomyEl = anatomyRef.current;
      const stackEl = stackRef.current;

      if (heroEl && slotEl && anatomyEl && stackEl) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const heroRect = heroEl.getBoundingClientRect();
        const slotRect = slotEl.getBoundingClientRect();
        const anatomyRect = anatomyEl.getBoundingClientRect();
        const menuSlotRect = menuSlotRef.current?.getBoundingClientRect() ?? null;
        const atelierSlotRect = atelierSlotRef.current?.getBoundingClientRect() ?? null;

        // 1) Hero -> Anatomy flight progress
        const travel1 = Math.max(1, heroRect.height);
        const rawF1 = clamp(1 - anatomyRect.top / travel1, 0, 1);

        // 2) Anatomy section progress (0..0.56 expand, 0.56..0.76 hold, 0.76..1.0 collapse)
        const anatSpan = Math.max(1, anatomyRect.height - vh);
        const rawAnat = clamp(-anatomyRect.top / anatSpan, 0, 1);

        // 3) Anatomy -> Menu Showcase flight progress
        let rawF2 = 0;
        let menuX = vw * 0.5;
        let menuY = vh * 0.52;
        let menuScale = 0.65;
        if (menuSlotRect) {
          const badgeReserve = vw <= 820 ? 52 : 58;
          menuX = menuSlotRect.left + menuSlotRect.width / 2;
          menuY = menuSlotRect.top + (menuSlotRect.height - badgeReserve) / 2;
          menuScale = Math.min(
            0.8,
            (menuSlotRect.width * 0.68) / 493,
            (Math.max(180, menuSlotRect.height - badgeReserve - 24) * 0.86) / 460,
          );
          const d0Menu = vh - anatomyRect.bottom;
          const d1Menu = menuY - vh * 0.54;
          rawF2 = d0Menu <= 0 ? 0 : d1Menu <= 0 ? 1 : clamp(d0Menu / Math.max(1, d0Menu + d1Menu), 0, 1);
        }

        // 4) Menu Showcase -> 360 Atelier flight progress
        let rawF3 = 0;
        let atelierX = vw * 0.5;
        let atelierY = vh * 0.52;
        let atelierScale = 0.72;
        if (atelierSlotRect && menuSlotRect) {
          atelierX = atelierSlotRect.left + atelierSlotRect.width / 2;
          atelierY = atelierSlotRect.top + atelierSlotRect.height / 2;
          atelierScale = Math.min(
            0.86,
            (atelierSlotRect.width * 0.66) / 493,
            (atelierSlotRect.height * 0.76) / 460,
          );
          const d0At = vh * 0.46 - menuY;
          const d1At = atelierY - vh * 0.54;
          rawF3 = d0At <= 0 ? 0 : d1At <= 0 ? 1 : clamp(d0At / Math.max(1, d0At + d1At), 0, 1);
        }

        if (!initializedRef.current || reduceMotion) {
          smoothF1Ref.current = rawF1;
          smoothAnatRef.current = rawAnat;
          smoothF2Ref.current = rawF2;
          smoothF3Ref.current = rawF3;
          initializedRef.current = true;
        } else {
          const dampFlight = 1 - Math.exp(-6.5 * dt);
          const dampAnat = 1 - Math.exp(-5.0 * dt);

          const df1 = rawF1 - smoothF1Ref.current;
          const da = rawAnat - smoothAnatRef.current;
          const df2 = rawF2 - smoothF2Ref.current;
          const df3 = rawF3 - smoothF3Ref.current;

          smoothF1Ref.current += Math.abs(df1) < 0.0002 ? df1 : df1 * dampFlight;
          smoothAnatRef.current += Math.abs(da) < 0.0002 ? da : da * dampAnat;
          smoothF2Ref.current += Math.abs(df2) < 0.0002 ? df2 : df2 * dampFlight;
          smoothF3Ref.current += Math.abs(df3) < 0.0002 ? df3 : df3 * dampFlight;
        }

        if (tabPulseRef.current > 0.001 && !reduceMotion) {
          tabPulseRef.current *= Math.exp(-4.5 * dt);
        } else {
          tabPulseRef.current = 0;
        }

        const f1 = smoothF1Ref.current;
        const anat = smoothAnatRef.current;
        const f2 = smoothF2Ref.current;
        const f3 = smoothF3Ref.current;

        // Balanced slow-and-smooth curve: Expand (0..0.44) -> Hold (0.44..0.58) -> Collapse (0.58..1.0)
        let anatExpand = 0;
        if (anat <= 0.44) {
          anatExpand = easeInOutSine(clamp(anat / 0.44, 0, 1));
        } else if (anat <= 0.58) {
          anatExpand = 1;
        } else {
          anatExpand = 1 - easeInOutSine(clamp((anat - 0.58) / 0.42, 0, 1));
        }

        const preLift =
          smoothstep(0.76, 1.0, f1) * (1 - smoothstep(0.55, 0.72, anat)) * 0.045;
        const menuTabBreath =
          f2 > 0.6 && f3 < 0.4 ? Math.sin(tabPulseRef.current * Math.PI) * 0.065 : 0;
        const effectiveExpand = clamp(Math.max(preLift, anatExpand) + menuTabBreath, 0, 1);
        const easedExpand = effectiveExpand;

        // Hero slot coordinates in Hero-local space
        const heroOriginX = slotRect.left + slotRect.width / 2;
        const heroOriginY = slotRect.top - heroRect.top + slotRect.height / 2;
        const anatCenterX = vw * 0.5;
        const anatCenterY = vh * 0.52;

        // Responsive burger scales per stage
        const heroScale = Math.min(
          0.96,
          (slotRect.width * 0.88) / 493,
          (slotRect.height * 0.92) / 520,
          (vh * 0.56) / 530,
        );
        const settledScale = Math.min(
          0.74,
          (vw * 0.62) / 493,
          (vh * 0.48) / 530,
        );
        const explodedScale = Math.min(
          0.44,
          (vw * 0.54) / 493,
          (vh * 0.64) / 1460,
        );

        // Chain 1: Hero -> Anatomy
        const ef1 = easeInOutCubic(f1);
        const arc1 = reduceMotion ? 0 : Math.sin(f1 * Math.PI) * Math.min(30, vh * 0.036);
        const p1X = lerp(heroOriginX, anatCenterX, ef1);
        const p1Y = lerp(heroOriginY, anatCenterY, ef1) - arc1;
        const s1 = lerp(heroScale, settledScale, ef1);
        const sAnat = lerp(s1, explodedScale, easedExpand);

        // Chain 2: Anatomy -> Menu Showcase
        const ef2 = easeInOutCubic(f2);
        const arc2 = reduceMotion ? 0 : Math.sin(f2 * Math.PI) * Math.min(26, vh * 0.03);
        const p2X = lerp(p1X, menuX, ef2);
        const p2Y = lerp(p1Y, menuY, ef2) - arc2;
        const s2 = lerp(sAnat, menuScale, ef2);

        // Chain 3: Menu Showcase -> 360 Atelier
        const ef3 = easeInOutCubic(f3);
        const arc3 = reduceMotion ? 0 : Math.sin(f3 * Math.PI) * Math.min(24, vh * 0.028);
        const posX = lerp(p2X, atelierX, ef3);
        const posY = lerp(p2Y, atelierY, ef3) - arc3;
        const currentScale = lerp(s2, atelierScale, ef3);

        const flightTilt = reduceMotion
          ? 0
          : Math.sin(f1 * Math.PI) * -2.2 +
            Math.sin(f2 * Math.PI) * 2.0 +
            Math.sin(f3 * Math.PI) * -1.8;

        // Crossfade smoothly into the 360 turntable canvas once landed in Atelier
        const atelierReveal = smoothstep(0.78, 1.0, f3);
        const burgerOpacity = 1 - atelierReveal;

        stackEl.style.transform = `translate3d(${posX.toFixed(2)}px, ${posY.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)}) rotate(${flightTilt.toFixed(2)}deg)`;
        stackEl.style.opacity = burgerOpacity.toFixed(3);

        if (atelierCanvasRef.current) {
          atelierCanvasRef.current.style.opacity = atelierReveal.toFixed(3);
        }

        // Subtle lighting mood when resting in Menu based on selected signature cut
        let glowFilter = 'none';
        if (f2 > 0.45 && f3 < 0.65) {
          if (selectedBurgerRef.current === 'black-garlic') {
            glowFilter = 'hue-rotate(-14deg) brightness(0.86)';
          } else if (selectedBurgerRef.current === 'wagyu-truffle') {
            glowFilter = 'brightness(1.14) saturate(1.18)';
          }
        }

        if (glowRef.current) {
          const glowScale = lerp(0.92, 1.25, easedExpand) * lerp(1.0, 0.78, ef2);
          const glowOpacity = lerp(0.72, 1.0, easedExpand) * burgerOpacity;
          glowRef.current.style.transform = `translate3d(${posX.toFixed(2)}px, ${posY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${glowScale.toFixed(3)})`;
          glowRef.current.style.opacity = glowOpacity.toFixed(3);
          glowRef.current.style.filter = glowFilter;
        }

        if (shadowRef.current) {
          const shadowY = posY + 214 * currentScale;
          const shadowScale =
            lerp(1.0, 0.76, f1) * lerp(1.0, 0.86, ef2) * lerp(1.0, 0.5, easedExpand);
          const shadowOpacity =
            0.72 * clamp(1 - effectiveExpand * 2.4, 0, 1) * burgerOpacity;
          shadowRef.current.style.transform = `translate3d(${posX.toFixed(2)}px, ${shadowY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${shadowScale.toFixed(3)})`;
          shadowRef.current.style.opacity = shadowOpacity.toFixed(3);
        }

        // Smoothly un-tuck only the slight inner cut overhang of top/bottom buns when assembled
        const revealBunInterior = smoothstep(0.01, 0.16, effectiveExpand);
        const topBunBottomClip = 14 * (1 - revealBunInterior);
        const bottomBunTopClip = 12 * (1 - revealBunInterior);
        const revealSauce = smoothstep(0.015, 0.15, effectiveExpand);

        for (let i = 0; i < BURGER_LAYERS.length; i++) {
          const cfg = BURGER_LAYERS[i];
          const img = layerRefs.current[i];
          if (!img) continue;

          const localT = clamp(
            (effectiveExpand - cfg.expandStart) / (cfg.expandEnd - cfg.expandStart),
            0,
            1,
          );
          const easedLayerT = easeInOutSine(localT);
          const yOffset = lerp(cfg.assembledY, cfg.explodedY, easedLayerT);

          if (i === 1) {
            const sauceScale = lerp(0.76, 1, revealSauce);
            img.style.transform = `translate3d(-50%, calc(-50% + ${yOffset.toFixed(2)}px), 0) scale(${sauceScale.toFixed(3)})`;
            img.style.opacity = revealSauce.toFixed(3);
          } else {
            img.style.transform = `translate3d(-50%, calc(-50% + ${yOffset.toFixed(2)}px), 0)`;
          }

          if (i === 0) {
            const radiusBottom = 18 * (1 - revealBunInterior);
            img.style.clipPath =
              topBunBottomClip > 0.2
                ? `inset(0 0 ${topBunBottomClip.toFixed(2)}% 0 round 0 0 50% 50% / 0 0 ${radiusBottom.toFixed(1)}px ${radiusBottom.toFixed(1)}px)`
                : 'none';
          } else if (i === 7) {
            img.style.clipPath =
              bottomBunTopClip > 0.2
                ? `inset(${bottomBunTopClip.toFixed(2)}% 0 0 0)`
                : 'none';
          }
        }

        // Update Anatomy HUD readouts directly via refs
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${Math.max(0.02, anat).toFixed(4)})`;
        }
        if (pctLabelRef.current) {
          const phaseWord = anat > 0.58 ? 'REASSEMBLED' : 'EXPANDED';
          const displayPct = anat > 0.58 ? Math.round((1 - anatExpand) * 100) : Math.round(anatExpand * 100);
          pctLabelRef.current.textContent =
            anat > 0.58 ? `${displayPct}% ${phaseWord}` : `${Math.round(anatExpand * 100)}% EXPANDED`;
        }

        // Compute callout visibility mask: light up during 0.05..0.44, hold 0.44..0.58, dim cleanly 0.58..0.96
        let mask = 0;
        let activeIdx = -1;
        if (anat <= 0.58) {
          for (let i = 0; i < ANATOMY_CALLOUTS.length; i++) {
            if (anat >= ANATOMY_CALLOUTS[i].progressThreshold) {
              mask |= 1 << ANATOMY_CALLOUTS[i].index;
              activeIdx = i;
            }
          }
        } else {
          const collapseFrac = clamp((anat - 0.58) / 0.36, 0, 1);
          for (let i = 0; i < ANATOMY_CALLOUTS.length; i++) {
            const keepThreshold = 1 - i / ANATOMY_CALLOUTS.length;
            if (collapseFrac < keepThreshold) {
              mask |= 1 << ANATOMY_CALLOUTS[i].index;
              activeIdx = i;
            }
          }
        }

        const phaseBucket =
          anat < 0.05 ? 'start' : anat <= 0.44 ? `open-${activeIdx}` : anat <= 0.58 ? 'hold' : 'collapse';

        if (phaseBucket !== lastStatusKeyRef.current) {
          lastStatusKeyRef.current = phaseBucket;
          const activeCallout = activeIdx >= 0 ? ANATOMY_CALLOUTS[activeIdx] : null;

          if (layerCounterRef.current) {
            if (anat < 0.05) {
              layerCounterRef.current.textContent = '08 LAYERS · ASSEMBLED';
            } else if (anat > 0.58) {
              layerCounterRef.current.textContent = 'REASSEMBLING · MOVING TO MENU';
            } else if (anat > 0.44) {
              layerCounterRef.current.textContent = '08 / 08 LAYERS · FULL ARCHITECTURE';
            } else if (activeCallout) {
              const num = String(activeIdx + 1).padStart(2, '0');
              layerCounterRef.current.textContent = `LAYER ${num} / 08 · ${activeCallout.title.toUpperCase()}`;
            }
          }

          if (hintLabelRef.current) {
            if (anat < 0.05) {
              hintLabelRef.current.textContent = 'Scroll down to separate eight layers';
            } else if (anat > 0.58) {
              hintLabelRef.current.textContent = 'Collapsing layers — continuing to signature menu';
            } else if (anat > 0.44) {
              hintLabelRef.current.textContent = 'Full eight-layer study — keep scrolling to reassemble';
            } else if (activeCallout) {
              hintLabelRef.current.textContent = `${activeCallout.title} — ${activeCallout.detail}`;
            }
          }

          if (mobileTitleRef.current) {
            if (anat > 0.58) {
              mobileTitleRef.current.textContent = 'Reassembling · Continuing to Menu';
            } else if (activeCallout) {
              mobileTitleRef.current.textContent = `${activeCallout.subtitle} — ${activeCallout.title}`;
            } else {
              mobileTitleRef.current.textContent = '01–08 · Assembled Wagyu Architecture';
            }
          }
        }

        if (mask !== lastStageMaskRef.current) {
          lastStageMaskRef.current = mask;
          setStageMask(mask);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [menuSlotRef, atelierSlotRef, atelierCanvasRef]);

  const leftCallouts = ANATOMY_CALLOUTS.filter((c) => c.side === 'left');
  const rightCallouts = ANATOMY_CALLOUTS.filter((c) => c.side === 'right');

  return (
    <div className="hero-anatomy-wrapper">
      {/* Shared sticky GPU stage carrying the same 8-layer burger across Hero, Anatomy, Menu & Atelier */}
      <div className="burger-flight-track" aria-hidden="true">
        <div className="burger-flight-sticky">
          <div ref={glowRef} className="burger-ambient-glow" />
          <div ref={shadowRef} className="burger-ground-shadow" />
          <div ref={stackRef} className="burger-stack">
            {BURGER_LAYERS.map((layer) => (
              <img
                key={layer.index}
                ref={(el) => {
                  layerRefs.current[layer.index] = el;
                }}
                src={layer.src}
                alt=""
                width={layer.width}
                height={layer.height}
                decoding="async"
                className="burger-layer-img"
                style={{
                  zIndex: layer.zIndex,
                  width: `${layer.width}px`,
                  height: `${layer.height}px`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 1. Hero / Banner Section — Text Left, Burger Right */}
      <section id="hero" ref={heroRef} className="hero-section">
        <div className="hero-backdrop-vignette" aria-hidden="true" />

        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">45-Day Dry-Aged Wagyu · White Oak Hearth</span>
            <h1 className="display-title hero-title">
              Fire, Fat &amp; <em>Architecture.</em>
            </h1>
            <p className="hero-lead">
              Single-ranch Wagyu ground coarse each afternoon, pressed over an 850°F
              living oak hearth, and layered inside 24-hour fermented milk brioche.
            </p>
            <div className="hero-cta-row">
              <a href="#anatomy" className="btn-primary">
                Explore the Anatomy
              </a>
              <button
                type="button"
                className="btn-outline"
                onClick={onOpenReservation}
              >
                Reserve Hearth Counter
              </button>
            </div>
          </div>

          <div ref={heroSlotRef} className="hero-burger-slot" aria-hidden="true">
            <div className="hero-slot-ring" />
            <div className="hero-slot-ring hero-slot-ring-inner" />
          </div>
        </div>

        <div className="hero-meta-bar">
          <div className="container hero-meta-inner">
            <span>418 Crosby St · SoHo, NYC · Tue–Sun 17:30–23:30</span>
            <a href="#anatomy" className="scroll-cue">
              Scroll to Deconstruct <ArrowDown size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Scroll-Driven Eight-Layer Expand & Collapse Anatomy */}
      <section
        id="anatomy"
        ref={anatomyRef}
        className="anatomy-scroll-track"
        aria-label="Scroll-driven eight-layer burger anatomy animation"
      >
        <div className="anatomy-sticky-viewport">
          <div className="container anatomy-hud-top">
            <div>
              <span className="eyebrow">Architectural Anatomy</span>
              <h2 className="display-title anatomy-heading">
                Eight Layers. Zero Compromise.
              </h2>
            </div>

            <div className="anatomy-telemetry">
              <span ref={layerCounterRef}>08 LAYERS · ASSEMBLED</span>
              <div className="anatomy-progress-track">
                <div
                  ref={progressFillRef}
                  className="anatomy-progress-fill"
                  style={{ transform: 'scaleX(0.02)' }}
                />
              </div>
            </div>
          </div>

          <div className="container anatomy-callouts-layer">
            <div className="anatomy-col anatomy-col-left">
              {leftCallouts.map((item) => {
                const isActive = (stageMask & (1 << item.index)) !== 0;
                return (
                  <div
                    key={item.index}
                    className={`callout-item ${isActive ? 'active' : 'inactive'}`}
                  >
                    <div className="callout-sub">{item.subtitle}</div>
                    <h3 className="callout-title">{item.title}</h3>
                    <p className="callout-desc">{item.detail}</p>
                  </div>
                );
              })}
            </div>

            <div className="anatomy-col anatomy-col-right">
              {rightCallouts.map((item) => {
                const isActive = (stageMask & (1 << item.index)) !== 0;
                return (
                  <div
                    key={item.index}
                    className={`callout-item ${isActive ? 'active' : 'inactive'}`}
                  >
                    <div className="callout-sub">{item.subtitle}</div>
                    <h3 className="callout-title">{item.title}</h3>
                    <p className="callout-desc">{item.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="container anatomy-mobile-readout">
            <span ref={mobileTitleRef}>01–08 · Assembled Wagyu Architecture</span>
          </div>

          <div className="container anatomy-hud-bottom">
            <span ref={hintLabelRef}>Scroll down to separate eight layers</span>
            <span ref={pctLabelRef}>0% EXPANDED</span>
          </div>
        </div>
      </section>

      {children}
    </div>
  );
}
