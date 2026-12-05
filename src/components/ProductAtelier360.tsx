import { type RefObject, useEffect, useRef, useState } from 'react';
import { MoveHorizontal, Pause, Play, RotateCcw } from 'lucide-react';
import { TURNTABLE_PINS } from '../data/menu';
import { getDrawableSize, useFrameSequence } from '../hooks/useFrameSequence';

const TOTAL_TURNTABLE_FRAMES = 120;

interface ProductAtelier360Props {
  atelierSlotRef?: RefObject<HTMLDivElement | null>;
  atelierCanvasRef?: RefObject<HTMLCanvasElement | null>;
}

export function ProductAtelier360({
  atelierSlotRef,
  atelierCanvasRef,
}: ProductAtelier360Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudAngleRef = useRef<HTMLSpanElement | null>(null);
  const sliderReadoutRef = useRef<HTMLSpanElement | null>(null);
  const sliderInputRef = useRef<HTMLInputElement | null>(null);

  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);
  const floatFrameRef = useRef(0);
  const lastDrawnFloatRef = useRef(-1);
  const autoOrbitRef = useRef(true);

  const [autoOrbit, setAutoOrbit] = useState(true);
  const [activePinId, setActivePinId] = useState<string>(TURNTABLE_PINS[0].id);

  const { getFramePair, loadedCount, firstFrameReady } = useFrameSequence({
    basePath: '/frames/turnaround',
    totalFrames: TOTAL_TURNTABLE_FRAMES,
    stride: 8,
    concurrency: 8,
  });

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    if (firstFrameReady) {
      lastDrawnFloatRef.current = -1;
    }
  }, [firstFrameReady]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawSubFrame = (floatIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { a, b, blend } = getFramePair(floatIdx, true);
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
      }

      const drawX = (targetW - drawW) / 2;
      const drawY = (targetH - drawH) / 2;

      ctx.globalAlpha = 1;
      ctx.drawImage(a, drawX, drawY, drawW, drawH);

      if (b && b !== a && blend > 0.02) {
        ctx.globalAlpha = blend;
        ctx.drawImage(b, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!draggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.05) {
          floatFrameRef.current += velocityRef.current * dt * 60;
          velocityRef.current *= Math.exp(-5.2 * dt);
        } else if (autoOrbitRef.current) {
          // Smooth constant 16°/sec turntable orbit independent of refresh rate
          floatFrameRef.current += (16 / 360) * TOTAL_TURNTABLE_FRAMES * dt;
        }
      }

      const wrapped =
        ((floatFrameRef.current % TOTAL_TURNTABLE_FRAMES) + TOTAL_TURNTABLE_FRAMES) %
        TOTAL_TURNTABLE_FRAMES;
      floatFrameRef.current = wrapped;

      if (Math.abs(wrapped - lastDrawnFloatRef.current) > 0.02 || lastDrawnFloatRef.current < 0) {
        drawSubFrame(wrapped);
        lastDrawnFloatRef.current = wrapped;

        const deg = Math.round((wrapped / TOTAL_TURNTABLE_FRAMES) * 360) % 360;
        if (hudAngleRef.current) {
          hudAngleRef.current.textContent = `${String(deg).padStart(3, '0')}° · ${loadedCount}/${TOTAL_TURNTABLE_FRAMES} FRAMES`;
        }
        if (sliderReadoutRef.current) {
          sliderReadoutRef.current.textContent = `${deg}° / 360°`;
        }
        if (sliderInputRef.current && document.activeElement !== sliderInputRef.current) {
          sliderInputRef.current.value = String(deg);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [getFramePair, loadedCount]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    draggingRef.current = true;
    setAutoOrbit(false);
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    const deltaFrames = dx * 0.34;
    floatFrameRef.current += deltaFrames;
    velocityRef.current = deltaFrames;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleSliderChange = (deg: number) => {
    setAutoOrbit(false);
    velocityRef.current = 0;
    floatFrameRef.current = (deg / 360) * TOTAL_TURNTABLE_FRAMES;
  };

  const activePin =
    TURNTABLE_PINS.find((p) => p.id === activePinId) || TURNTABLE_PINS[0];

  return (
    <section id="atelier" className="section-pad">
      <div className="container">
        <div className="atelier-grid">
          <div>
            <div
              ref={atelierSlotRef}
              className="turntable-viewport"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="region"
              aria-label="360 degree interactive burger viewer"
            >
              <canvas
                ref={(el) => {
                  canvasRef.current = el;
                  if (atelierCanvasRef) atelierCanvasRef.current = el;
                }}
                className="turntable-canvas"
              />

              <div className="turntable-hud">
                <span className="hud-pill">
                  <MoveHorizontal
                    size={12}
                    style={{ display: 'inline', marginRight: 6, verticalAlign: '-1px' }}
                  />
                  Drag to Rotate 360°
                </span>
                <span ref={hudAngleRef} className="hud-pill">
                  000° · {loadedCount}/{TOTAL_TURNTABLE_FRAMES} FRAMES
                </span>
              </div>

              {TURNTABLE_PINS.map((pin, idx) => (
                <button
                  key={pin.id}
                  type="button"
                  className={`pin-dot ${activePinId === pin.id ? 'active' : ''}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  onClick={() => setActivePinId(pin.id)}
                  aria-label={`Inspect ${pin.label}`}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem' }}>
                    {idx + 1}
                  </span>
                </button>
              ))}
            </div>

            <div className="turntable-controls">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--text-ash)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                }}
              >
                <span>Orbital Scrub</span>
                <span ref={sliderReadoutRef}>0° / 360°</span>
              </div>

              <input
                ref={sliderInputRef}
                type="range"
                min={0}
                max={357}
                step={1}
                defaultValue={0}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="angle-slider"
                aria-label="Rotate burger angle"
              />

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="tray-btn"
                  onClick={() => setAutoOrbit((v) => !v)}
                >
                  {autoOrbit ? <Pause size={12} /> : <Play size={12} />}
                  {autoOrbit ? 'Pause Orbit' : 'Auto Orbit'}
                </button>
                <button
                  type="button"
                  className="tray-btn"
                  onClick={() => handleSliderChange(0)}
                >
                  <RotateCcw size={12} /> Reset 000°
                </button>
              </div>
            </div>
          </div>

          <div>
            <span className="eyebrow">360° Product Atelier</span>
            <h2 className="display-title section-title-lg">
              Inspected From Every Angle.
            </h2>
            <p
              style={{
                color: 'var(--text-ash)',
                lineHeight: 1.72,
                marginTop: '1.35rem',
                marginBottom: '1.75rem',
              }}
            >
              Built like an object of industrial craft rather than a fast-casual
              sandwich. Drag across the turntable or select a structural pin to
              examine the crust sear, cheddar drape, and bun hydration ratios.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {TURNTABLE_PINS.map((pin, idx) => (
                <button
                  key={pin.id}
                  type="button"
                  className="tray-btn"
                  style={{
                    borderColor:
                      activePinId === pin.id ? 'var(--ember-bright)' : 'var(--hairline-strong)',
                    color: activePinId === pin.id ? 'var(--ember-bright)' : 'var(--text-bone)',
                  }}
                  onClick={() => setActivePinId(pin.id)}
                >
                  0{idx + 1} · {pin.label}
                </button>
              ))}
            </div>

            <div className="atelier-pin-card">
              <div className="callout-sub">Structural Specification</div>
              <h3 className="callout-title" style={{ fontSize: '1.7rem', marginBottom: '0.45rem' }}>
                {activePin.label}
              </h3>
              <p className="callout-desc" style={{ fontSize: '0.94rem' }}>
                {activePin.spec}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
