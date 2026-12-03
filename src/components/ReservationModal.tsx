import { useState } from 'react';
import { Check, X } from 'lucide-react';

interface ReservationModalProps {
  open: boolean;
  onClose: () => void;
}

const SEATING_TIMES = ['17:30', '18:30', '19:30', '20:30', '21:30', '22:15'];

export function ReservationModal({ open, onClose }: ReservationModalProps) {
  const [guestName, setGuestName] = useState('');
  const [date, setDate] = useState('2026-12-12');
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('2 Guests');
  const [seating, setSeating] = useState<'Hearth Counter' | 'Main Dining Room'>('Hearth Counter');
  const [confirmed, setConfirmed] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmed(true);
  };

  const resetAndClose = () => {
    setConfirmed(false);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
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
            <span className="eyebrow">418 Crosby Street · SoHo</span>
            <h2
              id="reserve-modal-title"
              className="display-title"
              style={{ fontSize: '2.1rem', marginTop: '0.5rem' }}
            >
              Reserve Your Evening
            </h2>
          </div>
          <button
            type="button"
            className="tray-btn"
            onClick={resetAndClose}
            aria-label="Close reservation dialog"
            style={{ padding: '0.45rem' }}
          >
            <X size={16} />
          </button>
        </div>

        {confirmed ? (
          <div style={{ paddingBlock: '1rem' }}>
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
              <Check size={16} /> Reservation Held
            </div>
            <p style={{ color: 'var(--text-bone)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              We look forward to hosting <strong>{guestName || 'you'}</strong> for{' '}
              <strong>{guests}</strong> at the <strong>{seating}</strong> on{' '}
              <strong>{date}</strong> at <strong>{time}</strong>.
            </p>
            <p style={{ color: 'var(--text-ash)', fontSize: '0.88rem', lineHeight: 1.6, marginTop: '0.75rem' }}>
              A hearth-side welcome pour will be waiting upon arrival.
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginTop: '1.75rem' }}
              onClick={resetAndClose}
            >
              Return to Ember &amp; Bun
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <label className="field-label" htmlFor="res-name">
                Guest Name
              </label>
              <input
                id="res-name"
                type="text"
                required
                placeholder="Elena Vance"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="field-input"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="field-group">
                <label className="field-label" htmlFor="res-date">
                  Evening Date
                </label>
                <input
                  id="res-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="field-input"
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="res-guests">
                  Party Size
                </label>
                <select
                  id="res-guests"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="field-input"
                >
                  {['1 Guest', '2 Guests', '3 Guests', '4 Guests', '6 Guests'].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Seating Area</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                {(['Hearth Counter', 'Main Dining Room'] as const).map((area) => (
                  <button
                    key={area}
                    type="button"
                    className="tray-btn"
                    style={{
                      justifyContent: 'center',
                      paddingBlock: '0.75rem',
                      borderColor:
                        seating === area ? 'var(--ember-bright)' : 'var(--hairline-strong)',
                      color: seating === area ? 'var(--ember-bright)' : 'var(--text-bone)',
                    }}
                    onClick={() => setSeating(area)}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Evening Seating</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                {SEATING_TIMES.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className="tray-btn"
                    style={{
                      justifyContent: 'center',
                      borderColor: time === slot ? 'var(--ember-bright)' : 'var(--hairline-strong)',
                      color: time === slot ? 'var(--ember-bright)' : 'var(--text-bone)',
                    }}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.75rem' }}>
              Confirm Table Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
