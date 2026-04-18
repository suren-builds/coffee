import { useState } from 'react';
import { getSlots, createBooking } from '../api';

export default function Browse() {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [result, setResult] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  const getMinDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setBooking(null);
    setError('');
    try {
      const res = await getSlots({ date, time, partySize });
      setResult(res.data);
      setSlots(res.data.slots || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (slotId) => {
    try {
      const res = await createBooking({ slotId, partySize: parseInt(partySize) });
      setBooking(res.data);
      setSlots(s => s.filter(slot => slot.id !== slotId));
      setResult(r => r ? { ...r, count: r.count - 1 } : null);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    }
  };

  return (
    <div>
      <div className="browse-hero">
        <h1>Find Your Mystery Table</h1>
        <p>Tell us what you're looking for — we'll handle the surprise</p>
      </div>
      <div className="container">
        <div className="slot-search">
          <form onSubmit={handleSearch}>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={date} min={getMinDate()} onChange={e => setDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Time</label>
              <select value={time} onChange={e => setTime(e.target.value)} required>
                <option value="">Select time</option>
                <option value="18:00">6:00 PM</option>
                <option value="18:30">6:30 PM</option>
                <option value="19:00">7:00 PM</option>
                <option value="19:30">7:30 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="20:30">8:30 PM</option>
                <option value="21:00">9:00 PM</option>
              </select>
            </div>
            <div className="form-group">
              <label>Party Size</label>
              <select value={partySize} onChange={e => setPartySize(e.target.value)}>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Search Tables'}
            </button>
          </form>
        </div>

        {error && <div className="form-error" style={{ textAlign: 'center', marginBottom: '1rem' }}>{error}</div>}

        {result && (
          <div className="card">
            {booking ? (
              <>
                <div className="reveal-box">
                  <h2>Your Restaurant Reveal</h2>
                  <div className="restaurant-name">{booking.Restaurant.name}</div>
                  <div className="cuisine">{booking.Restaurant.cuisine} Cuisine</div>
                  <div className="address">{booking.Restaurant.address}</div>
                  {booking.Restaurant.imageUrl && (
                    <img src={booking.Restaurant.imageUrl} alt={booking.Restaurant.name} />
                  )}
                </div>
                <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px' }}>
                  <p><strong>Date:</strong> {booking.TimeSlot.date}</p>
                  <p><strong>Time:</strong> {booking.TimeSlot.time}</p>
                  <p><strong>Party Size:</strong> {booking.partySize}</p>
                  <p><strong>Booking ID:</strong> #{booking.id}</p>
                  <p><strong>Status:</strong> <span className="status-confirmed">Confirmed</span></p>
                </div>
                <div className="btn-row" style={{ marginTop: '1.5rem' }}>
                  <a href="/my-bookings"><button className="btn btn-primary" style={{ flex: 1 }}>View All My Bookings</button></a>
                  <button className="btn btn-secondary" onClick={() => { setResult(null); setBooking(null); }}>Book Another</button>
                </div>
              </>
            ) : (
              <>
                <div className="slots-result">
                  <div className="count"><span>{result.count}</span> {result.count === 1 ? 'table' : 'tables'} available</div>
                  <p>for {partySize} {parseInt(partySize) === 1 ? 'guest' : 'guests'} on {date} at {time}</p>
                </div>
                {result.count > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                    {slots.map(slot => (
                      <div key={slot.id} style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                        <p style={{ marginBottom: '1rem', fontWeight: 600, color: 'var(--dark)' }}>{slot.time}</p>
                        <button className="btn btn-primary" onClick={() => handleBook(slot.id)} style={{ width: '100%' }}>
                          Book This Slot
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {result.count === 0 && (
                  <p style={{ textAlign: 'center', color: 'var(--gray)', marginTop: '1rem' }}>
                    No tables match your criteria. Try a different date or time.
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
