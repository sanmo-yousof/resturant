import { useEffect, useState } from 'react';
import { ArrowDown, Flame, MapPin, Menu, ShoppingBag, X } from 'lucide-react';
import { ScrollExplodedBurger } from './components/ScrollExplodedBurger';
import { MenuShowcase } from './components/MenuShowcase';
import { ProductAtelier360 } from './components/ProductAtelier360';
import { ReservationModal } from './components/ReservationModal';
import { OrderDrawer, type OrderItem } from './components/OrderDrawer';

export function App() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBurgerId, setSelectedBurgerId] = useState('ember-classic');
  const [reservationOpen, setReservationOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAddToOrder = (item: { id: string; name: string; price: number }) => {
    setOrderItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setOrderOpen(true);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setOrderItems((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0),
    );
  };

  const totalCount = orderItems.reduce((sum, i) => sum + i.qty, 0);

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container header-inner">
          <a href="#hero" className="brand-mark">
            <span className="brand-mark-title">Ember &amp; Bun</span>
            <span className="brand-mark-loc">SoHo · NYC</span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <a href="#anatomy" className="nav-link">
              Anatomy
            </a>
            <a href="#menu" className="nav-link">
              Menu
            </a>
            <a href="#atelier" className="nav-link">
              360° Atelier
            </a>
            <a href="#craft" className="nav-link">
              Provenance
            </a>
            <a href="#visit" className="nav-link">
              Dining Room
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="tray-btn"
              onClick={() => setOrderOpen(true)}
              aria-label="Open order tray"
            >
              <ShoppingBag size={14} />
              <span>Order ({totalCount})</span>
            </button>

            <button
              type="button"
              className="btn-primary"
              style={{ padding: '0.62rem 1.25rem', fontSize: '0.74rem' }}
              onClick={() => setReservationOpen(true)}
            >
              Reserve
            </button>

            <button
              type="button"
              className="mobile-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              background: '#09090b',
              borderTop: '1px solid var(--hairline)',
              borderBottom: '1px solid var(--hairline)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            {[
              { href: '#anatomy', label: 'Anatomy' },
              { href: '#menu', label: 'Menu' },
              { href: '#atelier', label: '360° Atelier' },
              { href: '#craft', label: 'Provenance' },
              { href: '#visit', label: 'Dining Room' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setMobileMenuOpen(false);
                setReservationOpen(true);
              }}
            >
              Reserve a Table
            </button>
          </div>
        )}
      </header>

      <main>
        {/* 1. Hero / Brand Statement */}
        <section id="hero" className="hero-section">
          <div className="hero-bg-media" aria-hidden="true">
            <img
              src="/images/hero-burger.jpg"
              alt=""
              className="hero-bg-img"
            />
            <div className="hero-scrim" />
          </div>

          <div className="container hero-content">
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
                onClick={() => setReservationOpen(true)}
              >
                Reserve Hearth Counter
              </button>
            </div>
          </div>

          <div className="hero-meta-bar">
            <div className="container hero-meta-inner">
              <span>418 Crosby St · Tue–Sun 17:30–23:30</span>
              <a href="#anatomy" className="scroll-cue">
                Scroll to Deconstruct <ArrowDown size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* 2. Scroll-Driven Exploded Burger Frame Animation */}
        <ScrollExplodedBurger />

        {/* 3. Signature Burgers / Menu Showcase */}
        <MenuShowcase
          selectedId={selectedBurgerId}
          onSelectBurger={setSelectedBurgerId}
          onAddToOrder={handleAddToOrder}
          onInspect360={() => {
            document.getElementById('atelier')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 4. Interactive 360° Burger Product Presentation */}
        <ProductAtelier360 />

        {/* 5. Brand / Ingredients / Quality Story */}
        <section id="craft" className="section-pad">
          <div className="container">
            <div className="section-header-split">
              <div>
                <span className="eyebrow">Provenance &amp; Technique</span>
                <h2 className="display-title section-title-lg">
                  The Discipline of Live Fire
                </h2>
              </div>
              <p className="section-aside">
                Nothing arrives frozen. Nothing is outsourced. Every component—from
                bone-marrow reduction to cultured butter brioche—is executed in-house.
              </p>
            </div>

            <div className="craft-grid">
              <article className="craft-pillar">
                <div className="craft-stat">45 Days</div>
                <h3 className="craft-title">Dry-Aged Whole Muscle</h3>
                <p className="craft-copy">
                  We source A4 Wagyu chuck, deckle brisket, and bone-in short rib,
                  dry-aged in Himalayan salt chambers before grinding coarse at 15:00
                  daily for maximum juice retention and crust texture.
                </p>
              </article>

              <article className="craft-pillar">
                <div className="craft-stat">850°F</div>
                <h3 className="craft-title">Seasoned White Oak</h3>
                <p className="craft-copy">
                  No gas assist. Seasoned Hudson Valley white oak burns down to dense
                  coals beneath seasoned cast-iron planchas, creating a deeply savory
                  Maillard lace without scorching.
                </p>
              </article>

              <article className="craft-pillar">
                <div className="craft-stat">24 Hrs</div>
                <h3 className="craft-title">Fermented Milk Brioche</h3>
                <p className="craft-copy">
                  Cold-fermented sponge enriched with Normandy cultured butter and
                  brushed with clarified tallow before toasting—engineered to hold
                  molten cheese and bone-marrow jus without collapsing.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Restaurant Experience & Location */}
        <section id="visit" className="section-pad">
          <div className="container">
            <div className="visit-grid">
              <div>
                <span className="eyebrow">The SoHo Hearth Room</span>
                <h2 className="display-title section-title-lg">
                  Eighteen Seats Around the Coals
                </h2>
                <p
                  style={{
                    color: 'var(--text-ash)',
                    lineHeight: 1.75,
                    marginTop: '1.5rem',
                    maxWidth: '500px',
                  }}
                >
                  Housed inside a 19th-century cast-iron loft on Crosby Street, Ember
                  &amp; Bun pairs charred timber acoustics with an open-hearth basalt
                  counter. Watch every patty seared over live oak while vinyl plays on
                  horn loudspeakers.
                </p>

                <div style={{ display: 'flex', gap: '1.75rem', marginTop: '2.25rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-bone)', fontSize: '0.9rem' }}>
                    <MapPin size={16} color="var(--ember-bright)" />
                    418 Crosby Street, New York, NY 10012
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-bone)', fontSize: '0.9rem' }}>
                    <Flame size={16} color="var(--ember-bright)" />
                    Walk-ins reserved nightly at counter
                  </div>
                </div>
              </div>

              <div className="visit-card">
                <div className="visit-row">
                  <span className="visit-key">Dinner Service</span>
                  <span>Tuesday – Sunday, 17:30 – 23:30</span>
                </div>
                <div className="visit-row">
                  <span className="visit-key">Late Hearth</span>
                  <span>Friday &amp; Saturday until 00:30</span>
                </div>
                <div className="visit-row">
                  <span className="visit-key">Hearth Counter</span>
                  <span>18 Chef-facing basalt seats</span>
                </div>
                <div className="visit-row">
                  <span className="visit-key">Dining Room</span>
                  <span>24 Intimate walnut two-tops &amp; booths</span>
                </div>
                <div className="visit-row">
                  <span className="visit-key">Carryout Atelier</span>
                  <span>Online orders ready in 25 minutes</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Strong Ordering / Reservation CTA */}
        <section id="reserve" className="cta-section">
          <div className="container">
            <span className="eyebrow">Evening Reservations &amp; Carryout</span>
            <h2 className="display-title cta-title">
              Claim Your Seat Before the Coals Burn Low.
            </h2>
            <p className="cta-copy">
              Limited dry-aged Wagyu patties are ground each afternoon. Reserve the
              hearth counter for dinner service or place a fresh-off-the-fire
              carryout order.
            </p>
            <div className="hero-cta-row" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setReservationOpen(true)}
              >
                Reserve a Table
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setOrderOpen(true)}
              >
                Open Order Tray ({totalCount})
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>EMBER &amp; BUN · 418 CROSBY ST, SOHO</span>
          <span>WOODFIRE WAGYU &amp; CULINARY ARCHITECTURE</span>
        </div>
      </footer>

      <ReservationModal
        open={reservationOpen}
        onClose={() => setReservationOpen(false)}
      />

      <OrderDrawer
        open={orderOpen}
        items={orderItems}
        onClose={() => setOrderOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClear={() => setOrderItems([])}
      />
    </>
  );
}

export default App;
