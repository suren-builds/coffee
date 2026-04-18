import { useState, useEffect } from 'react';
import { getRestaurants, createRestaurant, deleteRestaurant, getAdminBookings } from '../api';

export default function AdminPanel() {
  const [tab, setTab] = useState('restaurants');
  const [restaurants, setRestaurants] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ name: '', cuisine: '', address: '', description: '', imageUrl: '', capacity: 20 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadRestaurants = async () => {
    const res = await getRestaurants();
    setRestaurants(res.data);
  };

  const loadBookings = async () => {
    const res = await getAdminBookings();
    setBookings(res.data);
  };

  useEffect(() => {
    loadRestaurants();
    loadBookings();
  }, []);

  const handleAddRestaurant = async (e) => {
    e.preventDefault();
    try {
      await createRestaurant(form);
      setSuccess('Restaurant added successfully!');
      setForm({ name: '', cuisine: '', address: '', description: '', imageUrl: '', capacity: 20 });
      loadRestaurants();
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add restaurant');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this restaurant?')) return;
    try {
      await deleteRestaurant(id);
      loadRestaurants();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete');
    }
  };

  return (
    <div className="container">
      <div className="admin-header">
        <h1>Admin Panel</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className={`btn ${tab === 'restaurants' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('restaurants')}>Restaurants</button>
          <button className={`btn ${tab === 'bookings' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('bookings')}>All Bookings</button>
        </div>
      </div>

      {tab === 'restaurants' && (
        <>
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h2>Add New Restaurant</h2>
            {error && <div className="form-error">{error}</div>}
            {success && <div className="form-success">{success}</div>}
            <form onSubmit={handleAddRestaurant}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Cuisine</label>
                  <input value={form.cuisine} onChange={e => setForm({ ...form, cuisine: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Capacity</label>
                  <input type="number" min="1" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Image URL</label>
                  <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Description</label>
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Add Restaurant</button>
            </form>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Cuisine</th>
                <th>Address</th>
                <th>Capacity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map(r => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.cuisine}</td>
                  <td>{r.address}</td>
                  <td>{r.capacity}</td>
                  <td>
                    <button className="btn-danger" onClick={() => handleDelete(r.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {tab === 'bookings' && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Restaurant</th>
              <th>Date</th>
              <th>Time</th>
              <th>Party</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b.id}>
                <td>#{b.id}</td>
                <td>{b.User?.name || 'Unknown'}<br /><small>{b.User?.email}</small></td>
                <td>{b.Restaurant?.name || 'Unknown'}</td>
                <td>{b.TimeSlot?.date}</td>
                <td>{b.TimeSlot?.time}</td>
                <td>{b.partySize}</td>
                <td><span className={`status status-${b.status}`}>{b.status}</span></td>
              </tr>
            ))}
            {bookings.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No bookings yet</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}
