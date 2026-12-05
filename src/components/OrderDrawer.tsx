import { useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  customizationSummary?: string;
}

interface OrderDrawerProps {
  open: boolean;
  items: OrderItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClear: () => void;
}

export function OrderDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClear,
}: OrderDrawerProps) {
  const [pickupSlot, setPickupSlot] = useState('25 Minutes (Fresh off Hearth)');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handlePlaceOrder = () => {
    setSubmitted(true);
    onClear();
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <span className="eyebrow">SoHo Pickup Atelier</span>
            <h2
              id="order-drawer-title"
              className="display-title"
              style={{ fontSize: '2.1rem', marginTop: '0.5rem' }}
            >
              Your Hearth Order
            </h2>
          </div>
          <button
            type="button"
            className="tray-btn"
            onClick={handleClose}
            aria-label="Close order tray"
            style={{ padding: '0.45rem' }}
          >
            <X size={16} />
          </button>
        </div>

        {submitted ? (
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--ember-bright)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}
            >
              <Check size={16} /> Sent to Woodfire Pass
            </div>
            <p style={{ color: 'var(--text-bone)', lineHeight: 1.6 }}>
              Your order is queued for preparation ({pickupSlot}). Sealed in insulated
              charcoal packaging for pickup at 418 Crosby Street.
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginTop: '1.75rem' }}
              onClick={handleClose}
            >
              Done
            </button>
          </div>
        ) : items.length === 0 ? (
          <p style={{ color: 'var(--text-ash)', lineHeight: 1.65 }}>
            Your tray is empty. Select any signature burger or hearth accompaniment
            from the menu to build an evening carryout order.
          </p>
        ) : (
          <div>
            <div style={{ borderTop: '1px solid var(--hairline)', marginBottom: '1.25rem' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    paddingBlock: '0.9rem',
                    borderBottom: '1px solid var(--hairline)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                      {item.name}
                    </div>
                    {item.customizationSummary && (
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-ash)',
                          lineHeight: 1.45,
                          marginBlock: '0.2rem 0.25rem',
                        }}
                      >
                        {item.customizationSummary}
                      </div>
                    )}
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.76rem',
                        color: 'var(--text-ash)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      ${item.price} each
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="tray-btn"
                      style={{ padding: '0.35rem 0.5rem' }}
                      onClick={() => onUpdateQty(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      {item.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
                    </button>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        minWidth: '1.5rem',
                        textAlign: 'center',
                      }}
                    >
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      className="tray-btn"
                      style={{ padding: '0.35rem 0.5rem' }}
                      onClick={() => onUpdateQty(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="pickup-slot">
                Pickup Window
              </label>
              <select
                id="pickup-slot"
                className="field-input"
                value={pickupSlot}
                onChange={(e) => setPickupSlot(e.target.value)}
              >
                <option value="25 Minutes (Fresh off Hearth)">
                  25 Minutes (Fresh off Hearth)
                </option>
                <option value="18:30 Evening Pickup">18:30 Evening Pickup</option>
                <option value="19:30 Evening Pickup">19:30 Evening Pickup</option>
                <option value="20:30 Evening Pickup">20:30 Evening Pickup</option>
              </select>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBlock: '1rem',
                borderTop: '1px solid var(--hairline-strong)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <span style={{ color: 'var(--text-ash)', fontSize: '0.8rem' }}>SUBTOTAL</span>
              <span style={{ color: 'var(--ember-bright)', fontSize: '1.25rem' }}>
                ${subtotal}
              </span>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={handlePlaceOrder}
            >
              Send to Hearth Kitchen · ${subtotal}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
