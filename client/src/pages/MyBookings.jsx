import { useState, useEffect } from 'react';
import { getBookings, cancelBooking } from '../api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    try {
      const res = await getBookings();
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await cancelBooking(id);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h1 style={{ color: 'var(--dark)', marginBottom: '2rem' }}>My Bookings</h1>
      {error && <div className="form-error">{error}</div>}
      {bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>Start your mystery dining adventure!</p>
          <a href="/browse"><button className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Tables</button></a>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map(b => (
            <div key={b.id} className={`booking-card ${b.Restaurant ? 'revealed' : ''}`}>
              <div className="info">
                {b.Restaurant ? (
                  <>
                    <h3>{b.Restaurant.name}</h3>
                    <p>{b.Restaurant.cuisine} · {b.Restaurant.address}</p>
                    <p>{b.TimeSlot.date} at {b.TimeSlot.time} · {b.partySize} {b.partySize === 1 ? 'guest' : 'guests'}</p>
                  </>
                ) : (
                  <h3><span className="mystery-badge">Mystery Restaurant</span></h3>
                )}
                <p style={{ marginTop: '0.5rem' }}>Booking #{b.id} · {new Date(b.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="actions">
                <span className={`status ${b.status === 'confirmed' ? 'status-confirmed' : b.status === 'cancelled' ? 'status-cancelled' : 'status-completed'}`}>
                  {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                </span>
                {b.status === 'confirmed' && (
                  <button className="btn btn-secondary" onClick={() => handleCancel(b.id)}>Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
