import { useEffect, useRef, useState } from 'react';
import { ANATOMY_CALLOUTS } from '../data/menu';
import { getDrawableSize, useFrameSequence } from '../hooks/useFrameSequence';

const TOTAL_FRAMES = 180;

export function ScrollExplodedBurger() {
  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameLabelRef = useRef<HTMLSpanElement | null>(null);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);
  const hintLabelRef = useRef<HTMLSpanElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastDrawnFloatRef = useRef(-1);
  const lastStageMaskRef = useRef(-1);

  const [stageMask, setStageMask] = useState(0);

  const { getFramePair, loadedCount, firstFrameReady } = useFrameSequence({
    basePath: '/frames/exploded',
    totalFrames: TOTAL_FRAMES,
    stride: 8,
    concurrency: 10,
  });

  useEffect(() => {
    const updateScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) {
        targetProgressRef.current = 0;
        return;
      }
      const raw = -rect.top / scrollable;
      targetProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    updateScrollTarget();
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', updateScrollTarget, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('resize', updateScrollTarget);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawSubFrame = (floatIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { a, b, blend } = getFramePair(floatIdx, false);
      if (!a) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw === 0 || ch === 0) return;

      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, targetW, targetH);

      const { width: imgW, height: imgH } = getDrawableSize(a);
      const imgAspect = imgW / imgH;
      const canvasAspect = targetW / targetH;
      let drawW = targetW;
      let drawH = targetH;
      if (canvasAspect > imgAspect) {
        drawH = targetH;
        drawW = targetH * imgAspect;
      } else {
        drawW = targetW;
        drawH = targetW / imgAspect;
        if (canvasAspect < 0.85) {
          const boost = 1.52;
          drawW *= boost;
          drawH *= boost;
        }
      }

      const drawX = (targetW - drawW) / 2;
      const drawY = (targetH - drawH) / 2;

      ctx.globalAlpha = 1;
      ctx.drawImage(a, drawX, drawY, drawW, drawH);

      // Sub-frame temporal blend for zero-step ultra-fluid scrolling
      if (b && b !== a && blend > 0.02) {
        ctx.globalAlpha = blend;
        ctx.drawImage(b, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const diff = targetProgressRef.current - smoothProgressRef.current;
      // Frame-rate independent exponential smoothing for buttery mouse-wheel & trackpad glide
      const damping = 1 - Math.exp(-10.5 * dt);
      smoothProgressRef.current += Math.abs(diff) < 0.00025 ? diff : diff * damping;

      const p = smoothProgressRef.current;
      const floatIdx = p * (TOTAL_FRAMES - 1);

      if (Math.abs(floatIdx - lastDrawnFloatRef.current) > 0.015 || firstFrameReady) {
        const needsRedraw =
          Math.abs(floatIdx - lastDrawnFloatRef.current) > 0.015 || lastDrawnFloatRef.current < 0;
        if (needsRedraw) {
          drawSubFrame(floatIdx);
          lastDrawnFloatRef.current = floatIdx;

          const frameNum = Math.round(floatIdx) + 1;
          if (frameLabelRef.current) {
            frameLabelRef.current.textContent = `FRAME ${String(frameNum).padStart(3, '0')} / ${TOTAL_FRAMES} · 60 FPS`;
          }
          if (pctLabelRef.current) {
            pctLabelRef.current.textContent = `${Math.round(p * 100)}% DECONSTRUCTED`;
          }
          if (progressFillRef.current) {
            progressFillRef.current.style.transform = `scaleX(${Math.max(0.02, p)})`;
          }
          if (hintLabelRef.current) {
            if (p < 0.12) {
              hintLabelRef.current.textContent = 'Scroll down to deconstruct';
            } else if (p > 0.9) {
              hintLabelRef.current.textContent = 'Continue scrolling to signature menu';
            } else {
              const active =
                [...ANATOMY_CALLOUTS].reverse().find((c) => p >= c.progressThreshold) ||
                ANATOMY_CALLOUTS[0];
              hintLabelRef.current.textContent = `${active.title} — ${active.subtitle}`;
            }
          }

          // Compute 4-bit callout visibility mask and only trigger React update when threshold crosses
          let mask = 0;
          for (let i = 0; i < ANATOMY_CALLOUTS.length; i++) {
            if (p >= ANATOMY_CALLOUTS[i].progressThreshold) mask |= 1 << i;
          }
          if (mask !== lastStageMaskRef.current) {
            lastStageMaskRef.current = mask;
            setStageMask(mask);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [getFramePair, firstFrameReady]);

  // Ensure frame 0 draws immediately as soon as decoded
  useEffect(() => {
    if (!firstFrameReady) return;
    lastDrawnFloatRef.current = -1;
  }, [firstFrameReady]);

  const leftCallouts = ANATOMY_CALLOUTS.filter((c) => c.side === 'left');
  const rightCallouts = ANATOMY_CALLOUTS.filter((c) => c.side === 'right');

  return (
    <section
      id="anatomy"
      ref={trackRef}
      className="anatomy-scroll-track"
      aria-label="Scroll-driven burger anatomy animation"
    >
      <div className="anatomy-sticky-viewport">
        <canvas
          ref={canvasRef}
          className="anatomy-canvas"
          aria-label="Exploded burger architectural sequence"
        />

        <div className="container anatomy-hud-top">
          <div>
            <span className="eyebrow">Architectural Anatomy</span>
            <h2 className="display-title anatomy-heading">
              Eight Layers. Zero Compromise.
            </h2>
          </div>

          <div className="anatomy-telemetry">
            <span ref={frameLabelRef}>FRAME 001 / {TOTAL_FRAMES} · 60 FPS</span>
            <div style={{ color: 'var(--text-dim)', marginTop: '0.25rem' }}>
              {loadedCount < TOTAL_FRAMES
                ? `PRELOADING ${loadedCount}/${TOTAL_FRAMES}`
                : 'SEQUENCE READY'}
            </div>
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

        <div className="container anatomy-hud-bottom">
          <span ref={hintLabelRef}>Scroll down to deconstruct</span>
          <span ref={pctLabelRef}>0% DECONSTRUCTED</span>
        </div>
      </div>
    </section>
  );
}
