import { Link } from 'react-router-dom';
import { FiCheckCircle, FiHeart, FiRefreshCw, FiShield, FiUsers } from 'react-icons/fi';

const AboutPage = () => (
  <div className="container py-5">
    <div className="row align-items-center g-4 mb-5">
      <div className="col-lg-7">
        <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
          About Rent My Stuff
        </span>
        <h1 className="display-5 fw-bold mt-1 mb-3" style={{ color: '#1D3557' }}>
          Making Everyday Sharing Smart, Affordable, and Sustainable
        </h1>
        <p className="lead text-secondary">
          Rent My Stuff connects neighbors, students, creators, and professionals who need quality
          items temporarily with owners whose gear sits unused.
        </p>
        <p className="text-muted">
          Instead of buying a DSLR camera for one trip, a scientific calculator for one semester, or
          camping gear for one weekend, you can rent directly from trusted people in your city.
          Every registered member can both list items as an owner and rent items as a borrower from
          one unified account.
        </p>
        <div className="d-flex flex-wrap gap-3 mt-4">
          <Link to="/browse" className="btn btn-rms-primary">
            Explore Marketplace
          </Link>
          <Link to="/register" className="btn btn-rms-outline">
            Join the Community
          </Link>
        </div>
      </div>

      <div className="col-lg-5">
        <div className="rms-card p-4 bg-white">
          <h5 className="fw-bold mb-3" style={{ color: '#1D3557' }}>
            What Makes Our Platform Different
          </h5>
          <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
            <li className="d-flex gap-3">
              <FiUsers size={22} className="flex-shrink-0 mt-1" style={{ color: '#F4A261' }} />
              <div>
                <div className="fw-bold">Unified Dual-Role Accounts</div>
                <div className="small text-muted">Rent what you need and earn from what you own using a single profile.</div>
              </div>
            </li>
            <li className="d-flex gap-3">
              <FiShield size={22} className="flex-shrink-0 mt-1" style={{ color: '#F4A261' }} />
              <div>
                <div className="fw-bold">Booking Conflict Protection</div>
                <div className="small text-muted">Date validation and overlap checks prevent double bookings automatically.</div>
              </div>
            </li>
            <li className="d-flex gap-3">
              <FiRefreshCw size={22} className="flex-shrink-0 mt-1" style={{ color: '#F4A261' }} />
              <div>
                <div className="fw-bold">Circular Economy Impact</div>
                <div className="small text-muted">Extend the usefulness of electronics, books, tools, and instruments locally.</div>
              </div>
            </li>
            <li className="d-flex gap-3">
              <FiHeart size={22} className="flex-shrink-0 mt-1" style={{ color: '#F4A261' }} />
              <div>
                <div className="fw-bold">Transparent Estimates</div>
                <div className="small text-muted">Clear daily pricing and refundable security deposits calculated upfront.</div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div className="rms-card p-4 p-md-5 text-white" style={{ backgroundColor: '#1D3557' }}>
      <div className="row align-items-center g-3">
        <div className="col-md-8">
          <h3 className="fw-bold mb-2">Ready to Turn Idle Items Into Income?</h3>
          <p className="mb-0 text-white-50">
            Create an account in seconds and publish your first rental listing with photos, pricing,
            and availability dates.
          </p>
        </div>
        <div className="col-md-4 text-md-end">
          <Link to="/dashboard/add-item" className="btn btn-rms-secondary px-4 py-2 d-inline-flex align-items-center gap-2">
            <FiCheckCircle /> List an Item Now
          </Link>
        </div>
      </div>
    </div>
  </div>
);

export default AboutPage;
