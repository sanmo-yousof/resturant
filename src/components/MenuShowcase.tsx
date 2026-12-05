import type { RefObject } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { ACCOMPANIMENTS, type BurgerProduct, SIGNATURE_BURGERS } from '../data/menu';

interface MenuShowcaseProps {
  selectedId: string;
  onSelectBurger: (id: string) => void;
  onAddToOrder: (item: { id: string; name: string; price: number }) => void;
  onCustomizeBurger: (burger: BurgerProduct) => void;
  onInspect360: () => void;
  menuSlotRef?: RefObject<HTMLDivElement | null>;
}

export function MenuShowcase({
  selectedId,
  onSelectBurger,
  onAddToOrder,
  onCustomizeBurger,
  onInspect360,
  menuSlotRef,
}: MenuShowcaseProps) {
  const active: BurgerProduct =
    SIGNATURE_BURGERS.find((b) => b.id === selectedId) || SIGNATURE_BURGERS[0];

  return (
    <section id="menu" className="section-pad menu-section">
      <div className="container">
        <div className="section-header-split">
          <div>
            <span className="eyebrow">Signature Cuts</span>
            <h2 className="display-title section-title-lg">
              The Evening Menu
            </h2>
          </div>
          <p className="section-aside">
            Three architectural studies in dry-aged beef, fermented brioche, and
            live white oak fire. Ground coarse every afternoon at 15:00.
          </p>
        </div>

        <div className="burger-selector-tabs" role="tablist" aria-label="Signature burgers">
          {SIGNATURE_BURGERS.map((burger) => {
            const isActive = burger.id === active.id;
            return (
              <button
                key={burger.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`burger-tab ${isActive ? 'active' : ''}`}
                onClick={() => onSelectBurger(burger.id)}
              >
                <div>
                  <span className="burger-tab-num">{burger.number}</span>
                  <span className="burger-tab-name">{burger.name}</span>
                </div>
                <span className="burger-tab-price">${burger.price}</span>
              </button>
            );
          })}
        </div>

        <div className="showcase-stage" role="tabpanel" aria-label={active.name}>
          <div
            ref={menuSlotRef}
            className="showcase-image-frame menu-burger-frame"
            data-burger={active.id}
            aria-label={`${active.name} — ${active.subtitle}`}
          >
            <div className="menu-slot-ring" aria-hidden="true" />
            <div className="showcase-specs-badge">
              <span>{active.provenance}</span>
              <span>{active.searTemp}</span>
            </div>
          </div>

          <div className="showcase-details">
            <div className="showcase-meta-row">
              <h3 className="showcase-name">{active.name}</h3>
              <span className="showcase-price">${active.price}</span>
            </div>

            <p className="showcase-desc">{active.description}</p>

            <ul className="ingredient-list">
              {active.ingredients.map((ing) => (
                <li key={ing.label}>
                  <span className="ingredient-label">{ing.label}</span>
                  <span className="ingredient-detail">{ing.detail}</span>
                </li>
              ))}
            </ul>

            <p className="showcase-pairing">{active.pairing}</p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onCustomizeBurger(active)}
              >
                <Plus size={15} /> Add to Order
              </button>

              <button
                type="button"
                className="btn-outline"
                onClick={onInspect360}
              >
                Inspect 360° Atelier <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="accompaniments-wrap">
          <span className="eyebrow">From The Hearth &amp; Garde-Manger</span>
          <div className="accompaniments-grid">
            {ACCOMPANIMENTS.map((item) => (
              <div key={item.name} className="accomp-row">
                <div>
                  <h4 className="accomp-name">{item.name}</h4>
                  <p className="accomp-detail">{item.detail}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
                  <span className="accomp-price">${item.price}</span>
                  <button
                    type="button"
                    className="tray-btn"
                    onClick={() =>
                      onAddToOrder({
                        id: item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        name: item.name,
                        price: item.price,
                      })
                    }
                    aria-label={`Add ${item.name} to order`}
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
