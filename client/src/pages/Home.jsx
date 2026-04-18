import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Your Next Dining Experience<br /><span>Is a Mystery</span></h1>
        <p>Book a table, discover a restaurant. The reveal happens after you commit.</p>
        <Link to="/register"><button className="btn">Start Your Adventure</button></Link>
      </section>
      <section className="features">
        <h2>How MysteryTable Works</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">1</div>
            <h3>Choose Your Criteria</h3>
            <p>Pick your date, time, party size, and preferred cuisine. You won't see which restaurant you're booking — yet.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">2</div>
            <h3>Book & Pay</h3>
            <p>Lock in your reservation and payment. We match you with a restaurant from our curated partners.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">3</div>
            <h3>The Big Reveal</h3>
            <p>After booking, the restaurant name, location, and details are revealed. Time to get excited!</p>
          </div>
        </div>
      </section>
      <footer>
        <p>&copy; 2026 MysteryTable. Surprise your palate.</p>
      </footer>
    </>
  );
}
