import { Link } from 'react-router-dom';

export default function Navbar({ user, logout }) {
  return (
    <nav className="navbar">
      <a href="/" className="logo">Mystery<span>Table</span></a>
      <nav>
        <a href="/">Home</a>
        {user && <a href="/browse">Browse</a>}
        {user && <a href="/my-bookings">My Bookings</a>}
        {user && user.role === 'admin' && <a href="/admin">Admin</a>}
      </nav>
      <div className="auth-btns">
        {user ? (
          <>
            <span style={{ color: 'var(--light)', alignSelf: 'center' }}>Hi, {user.name}</span>
            <button className="btn btn-outline" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"><button className="btn btn-outline">Login</button></Link>
            <Link to="/register"><button className="btn btn-primary">Sign Up</button></Link>
          </>
        )}
      </div>
    </nav>
  );
}
