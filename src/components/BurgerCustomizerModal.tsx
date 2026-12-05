import { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { type BurgerProduct, CUSTOMIZER_LAYERS } from '../data/menu';
import layer0 from '../../assets/layers/layer_0.png';
import layer1 from '../../assets/layers/layer_1.png';
import layer2 from '../../assets/layers/layer_2.png';
import layer3 from '../../assets/layers/layer_3.png';
import layer4 from '../../assets/layers/layer_4.png';
import layer5 from '../../assets/layers/layer_5.png';
import layer6 from '../../assets/layers/layer_6.png';
import layer7 from '../../assets/layers/layer_7.png';

const LAYER_SOURCES = [layer0, layer1, layer2, layer3, layer4, layer5, layer6, layer7];

interface BurgerCustomizerModalProps {
  burger: BurgerProduct | null;
  onClose: () => void;
  onAddCustomizedOrder: (item: {
    id: string;
    name: string;
    price: number;
    customizationSummary?: string;
  }) => void;
}

const DEFAULT_QUANTITIES = CUSTOMIZER_LAYERS.map((l) => l.defaultQty);

interface ComputedSlot {
  layerIndex: number;
  copyIndex: number;
  active: boolean;
  y: number;
  xShift: number;
  tiltDeg: number;
  zIndex: number;
}

export function BurgerCustomizerModal({
  burger,
  onClose,
  onAddCustomizedOrder,
}: BurgerCustomizerModalProps) {
  const [quantities, setQuantities] = useState<number[]>(DEFAULT_QUANTITIES);
  const [explodedPreview, setExplodedPreview] = useState(false);
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ width: 440, height: 420 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!burger) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [burger, onClose]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [burger]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const { slots, stackScale, totalLayerCount } = useMemo(() => {
    const activeNodes: { layerIndex: number; copyIndex: number; rawY: number }[] = [];
    const extraExplodeGap = explodedPreview ? 64 : 0;
    let cursorY = 0;

    for (let i = 0; i < CUSTOMIZER_LAYERS.length; i++) {
      const spec = CUSTOMIZER_LAYERS[i];
      const qty = quantities[i];
      for (let c = 0; c < qty; c++) {
        activeNodes.push({
          layerIndex: i,
          copyIndex: c,
          rawY: cursorY,
        });
        const isLastOfAll = i === CUSTOMIZER_LAYERS.length - 1 && c === qty - 1;
        if (!isLastOfAll) {
          const step = c === 0 ? spec.advance : spec.extraAdvance;
          cursorY += step + extraExplodeGap;
        }
      }
    }

    const minY = activeNodes.length > 0 ? activeNodes[0].rawY : 0;
    const maxY = activeNodes.length > 0 ? activeNodes[activeNodes.length - 1].rawY : 0;
    const midY = (minY + maxY) / 2;
    const verticalSpan = Math.max(220, maxY - minY + 210);

    const activeMap = new Map<string, number>();
    for (const node of activeNodes) {
      activeMap.set(`${node.layerIndex}-${node.copyIndex}`, node.rawY - midY);
    }

    // Estimate anchor Y for inactive slots so exits glide gently from their neighborhood
    const anchorYByLayer = new Map<number, number>();
    let fallbackCursor = 0;
    for (let i = 0; i < CUSTOMIZER_LAYERS.length; i++) {
      const spec = CUSTOMIZER_LAYERS[i];
      const firstActive = activeMap.get(`${i}-0`);
      if (firstActive !== undefined) {
        anchorYByLayer.set(i, firstActive);
        fallbackCursor = firstActive + spec.advance;
      } else {
        anchorYByLayer.set(i, fallbackCursor - midY);
        fallbackCursor += spec.advance * 0.4;
      }
    }

    const computed: ComputedSlot[] = [];
    for (let i = 0; i < CUSTOMIZER_LAYERS.length; i++) {
      const spec = CUSTOMIZER_LAYERS[i];
      const qty = quantities[i];
      for (let c = 0; c < spec.maxQty; c++) {
        const key = `${i}-${c}`;
        const activeY = activeMap.get(key);
        const isActive = activeY !== undefined;
        const baseAnchor =
          activeMap.get(`${i}-${Math.max(0, qty - 1)}`) ?? anchorYByLayer.get(i) ?? 0;

        // Slight organic offset on duplicate fillings so stacked patties & cheese look lush
        const xShift =
          c > 0 && (i === 4 || i === 5 || i === 3 || i === 6)
            ? (c % 2 === 1 ? -4 : 4)
            : 0;
        const tiltDeg =
          c > 0 && (i === 4 || i === 5 || i === 2)
            ? (c % 2 === 1 ? -1.4 : 1.2)
            : 0;

        computed.push({
          layerIndex: i,
          copyIndex: c,
          active: isActive,
          y: isActive ? activeY : baseAnchor - 26,
          xShift,
          tiltDeg,
          zIndex: (10 - i) * 10 + (spec.maxQty - c),
        });
      }
    }

    const scale = Math.min(
      0.86,
      (stageSize.width * 0.72) / 493,
      (stageSize.height * 0.84) / verticalSpan,
    );

    const count = quantities.reduce((acc, q) => acc + q, 0);
    return { slots: computed, stackScale: Math.max(0.24, scale), totalLayerCount: count };
  }, [quantities, explodedPreview, stageSize.width, stageSize.height]);

  if (!burger) return null;

  const isDefault = quantities.every((q, idx) => q === CUSTOMIZER_LAYERS[idx].defaultQty);

  const deltaTotal = quantities.reduce((sum, q, idx) => {
    const spec = CUSTOMIZER_LAYERS[idx];
    return sum + (q - spec.defaultQty) * spec.unitPrice;
  }, 0);

  const livePrice = Math.max(12, burger.price + deltaTotal);

  const summaryParts: string[] = [];
  for (let i = 0; i < CUSTOMIZER_LAYERS.length; i++) {
    const spec = CUSTOMIZER_LAYERS[i];
    const q = quantities[i];
    if (q === 0) {
      summaryParts.push(`No ${spec.name}`);
    } else if (q > 1) {
      summaryParts.push(`${q}× ${spec.name}`);
    }
  }
  const customizationSummary = summaryParts.length > 0 ? summaryParts.join(' · ') : undefined;

  const handleChangeQty = (layerIdx: number, delta: number) => {
    const spec = CUSTOMIZER_LAYERS[layerIdx];
    setQuantities((prev) => {
      const current = prev[layerIdx];
      const nextVal = Math.max(spec.minQty, Math.min(spec.maxQty, current + delta));
      if (nextVal === current) return prev;
      const updated = [...prev];
      updated[layerIdx] = nextVal;

      if (delta > 0) {
        const key = `${layerIdx}-${nextVal - 1}`;
        setJustAddedKey(key);
        if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => setJustAddedKey(null), 520);
      }
      return updated;
    });
  };

  const handleReset = () => {
    setQuantities(DEFAULT_QUANTITIES);
    setJustAddedKey(null);
  };

  const handleAdd = () => {
    const keySuffix = isDefault ? '' : `::${quantities.join('-')}`;
    onAddCustomizedOrder({
      id: `${burger.id}${keySuffix}`,
      name: isDefault ? burger.name : `${burger.name} (Custom)`,
      price: livePrice,
      customizationSummary,
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel customizer-modal-panel">
        <div className="customizer-header">
          <div>
            <span className="eyebrow">Custom Hearth Build · {burger.number}</span>
            <h2 id="customizer-modal-title" className="display-title customizer-title">
              {burger.name}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button
              type="button"
              className="tray-btn"
              onClick={handleReset}
              disabled={isDefault}
              style={{ opacity: isDefault ? 0.45 : 1, cursor: isDefault ? 'default' : 'pointer' }}
            >
              <RotateCcw size={13} /> Reset 1×
            </button>
            <button
              type="button"
              className="tray-btn"
              onClick={onClose}
              aria-label="Close burger customizer"
              style={{ padding: '0.45rem' }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="customizer-grid">
          {/* Left Side: Animated Live Burger Image */}
          <div ref={stageRef} className="customizer-preview-stage" data-burger={burger.id}>
            <div className="customizer-stage-top">
              <span className="customizer-layer-count">
                {String(totalLayerCount).padStart(2, '0')} Active Layers
              </span>
              <button
                type="button"
                className="tray-btn"
                onClick={() => setExplodedPreview((v) => !v)}
              >
                <Layers size={13} />
                {explodedPreview ? 'Compact Stack' : 'Inspect Layers'}
              </button>
            </div>

            <div className="customizer-preview-glow" aria-hidden="true" />
            <div className="customizer-slot-ring" aria-hidden="true" />

            <div
              className="customizer-burger-stack"
              style={{
                transform: `translate3d(0, 8px, 0) scale(${stackScale.toFixed(4)})`,
              }}
              aria-hidden="true"
            >
              {slots.map((slot) => {
                const spec = CUSTOMIZER_LAYERS[slot.layerIndex];
                const key = `${slot.layerIndex}-${slot.copyIndex}`;
                const isJustAdded = justAddedKey === key;
                const isHovered = hoveredLayer === slot.layerIndex && slot.active;

                // Keep base glaze tucked neatly under crown when assembled at 1x, reveal on 2x+ or Inspect
                const isTuckedGlaze =
                  slot.layerIndex === 1 && slot.copyIndex === 0 && !explodedPreview;
                const targetOpacity = !slot.active || isTuckedGlaze ? 0 : 1;

                const visualScale = !slot.active
                  ? 0.88
                  : isJustAdded
                    ? 1.045
                    : isTuckedGlaze
                      ? 0.78
                      : isHovered
                        ? 1.03
                        : slot.layerIndex === 1 && slot.copyIndex > 0
                          ? 0.92
                          : 1;

                let clipPath = 'none';
                if (!explodedPreview && slot.layerIndex === 0) {
                  clipPath = 'inset(0 0 14% 0 round 0 0 50% 50% / 0 0 18px 18px)';
                } else if (!explodedPreview && slot.layerIndex === 7) {
                  clipPath = 'inset(12% 0 0 0)';
                }

                return (
                  <img
                    key={key}
                    src={LAYER_SOURCES[slot.layerIndex]}
                    alt=""
                    width={spec.width}
                    height={spec.height}
                    decoding="async"
                    className={`customizer-layer-img ${isJustAdded ? 'just-added' : ''}`}
                    style={{
                      zIndex: slot.zIndex,
                      width: `${spec.width}px`,
                      height: `${spec.height}px`,
                      opacity: targetOpacity,
                      clipPath,
                      transform: `translate3d(calc(-50% + ${slot.xShift}px), calc(-50% + ${slot.y.toFixed(1)}px), 0) scale(${visualScale.toFixed(3)}) rotate(${slot.tiltDeg}deg)`,
                    }}
                  />
                );
              })}
            </div>

            <div className="customizer-stage-bottom">
              <span>{burger.provenance}</span>
              <span className="customizer-live-badge">${livePrice}</span>
            </div>
          </div>

          {/* Right Side: Order Info & Layer Quantity Controls */}
          <div className="customizer-controls-pane">
            <div className="customizer-order-meta">
              <div>
                <div className="customizer-meta-label">Base Cut Price</div>
                <div className="customizer-meta-value">${burger.price}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="customizer-meta-label">Custom Total</div>
                <div className="customizer-meta-total">${livePrice}</div>
              </div>
            </div>

            <div className="customizer-layers-scroll">
              {CUSTOMIZER_LAYERS.map((spec) => {
                const qty = quantities[spec.index];
                const canDec = qty > spec.minQty;
                const canInc = qty < spec.maxQty;
                const deltaCost = (qty - spec.defaultQty) * spec.unitPrice;

                return (
                  <div
                    key={spec.id}
                    className={`customizer-layer-row ${qty === 0 ? 'omitted' : ''}`}
                    onMouseEnter={() => setHoveredLayer(spec.index)}
                    onMouseLeave={() => setHoveredLayer(null)}
                  >
                    <div className="customizer-layer-info">
                      <div className="customizer-layer-name-row">
                        <span className="customizer-layer-name">{spec.name}</span>
                        <span className="customizer-layer-unit">
                          {deltaCost === 0
                            ? `±$${spec.unitPrice}/ea`
                            : deltaCost > 0
                              ? `+$${deltaCost}`
                              : `-$${Math.abs(deltaCost)}`}
                        </span>
                      </div>
                      <p className="customizer-layer-note">{spec.note}</p>
                    </div>

                    <div className="customizer-qty-stepper">
                      <button
                        type="button"
                        className="tray-btn customizer-step-btn"
                        disabled={!canDec}
                        onClick={() => handleChangeQty(spec.index, -1)}
                        aria-label={`Decrease ${spec.name}`}
                      >
                        <Minus size={13} />
                      </button>
                      <span className="customizer-qty-val">{qty}×</span>
                      <button
                        type="button"
                        className="tray-btn customizer-step-btn"
                        disabled={!canInc}
                        onClick={() => handleChangeQty(spec.index, 1)}
                        aria-label={`Increase ${spec.name}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="customizer-footer">
              <div className="customizer-summary-text">
                {customizationSummary || 'Chef Standard · All 8 layers at 1×'}
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={handleAdd}
              >
                <Plus size={15} /> Add Customized Burger · ${livePrice}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
