import { Link } from 'react-router-dom';
import { FiShieldOff } from 'react-icons/fi';

const UnauthorizedPage = () => (
  <div className="container py-5 text-center">
    <div className="rms-card p-5 mx-auto" style={{ maxWidth: 560 }}>
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{ width: 64, height: 64, backgroundColor: '#FEE2E2', color: '#DC2626' }}
      >
        <FiShieldOff size={30} />
      </div>
      <h2 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
        Unauthorized Access
      </h2>
      <p className="text-muted mb-4">
        You do not have permission to view this page. Administrator privileges are required for
        this section.
      </p>
      <div className="d-flex justify-content-center gap-2">
        <Link to="/" className="btn btn-rms-primary">
          Back to Home
        </Link>
        <Link to="/dashboard" className="btn btn-rms-outline">
          User Dashboard
        </Link>
      </div>
    </div>
  </div>
);

export default UnauthorizedPage;
