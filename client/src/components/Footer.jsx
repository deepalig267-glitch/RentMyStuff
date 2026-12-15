import { Link } from 'react-router-dom';
import { FiBox, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { CATEGORIES } from '../utils/constants';

const Footer = () => (
  <footer className="rms-footer pt-5 pb-4 mt-auto">
    <div className="container">
      <div className="row g-4 pb-4 border-bottom border-light border-opacity-10">
        <div className="col-lg-4 col-md-6">
          <div className="d-flex align-items-center gap-2 mb-3">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{ width: 36, height: 36, backgroundColor: '#F4A261', color: '#1D3557' }}
            >
              <FiBox size={20} />
            </span>
            <h5 className="mb-0 text-white fw-bold">Rent My Stuff</h5>
          </div>
          <p className="small mb-3" style={{ color: 'rgba(255,255,255,0.75)' }}>
            A community-powered peer-to-peer rental marketplace helping people rent what they need
            for less and earn income from unused items.
          </p>
          <div className="d-flex flex-column gap-1 small" style={{ color: 'rgba(255,255,255,0.75)' }}>
            <span className="d-flex align-items-center gap-2">
              <FiMapPin size={14} /> Bengaluru • Mumbai • Pune • Pan-India
            </span>
            <span className="d-flex align-items-center gap-2">
              <FiMail size={14} /> support@rentmystuff.local
            </span>
            <span className="d-flex align-items-center gap-2">
              <FiPhone size={14} /> +91 80000 12345
            </span>
          </div>
        </div>

        <div className="col-lg-2 col-md-6">
          <h6 className="text-white fw-bold mb-3">Explore</h6>
          <ul className="list-unstyled d-flex flex-column gap-2 small">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/browse">Browse Items</Link></li>
            <li><Link to="/how-it-works">How It Works</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>

        <div className="col-lg-3 col-md-6">
          <h6 className="text-white fw-bold mb-3">Popular Categories</h6>
          <ul className="list-unstyled d-flex flex-column gap-2 small">
            {CATEGORIES.slice(0, 6).map((cat) => (
              <li key={cat}>
                <Link to={`/browse?category=${encodeURIComponent(cat)}`}>{cat}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-lg-3 col-md-6">
          <h6 className="text-white fw-bold mb-3">For Owners & Renters</h6>
          <ul className="list-unstyled d-flex flex-column gap-2 small">
            <li><Link to="/dashboard/add-item">List an Item</Link></li>
            <li><Link to="/dashboard">User Dashboard</Link></li>
            <li><Link to="/dashboard/my-requests">Track Rental Requests</Link></li>
            <li><Link to="/register">Create Free Account</Link></li>
            <li><Link to="/login">Sign In</Link></li>
          </ul>
        </div>
      </div>

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 gap-2 small">
        <span style={{ color: 'rgba(255,255,255,0.7)' }}>
          © {new Date().getFullYear()} Rent My Stuff. All rights reserved.
        </span>
        <span style={{ color: 'rgba(255,255,255,0.7)' }}>
          Estimated rental charges shown; payment & handover settled directly between users.
        </span>
      </div>
    </div>
  </footer>
);

export default Footer;
