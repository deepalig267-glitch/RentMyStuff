import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="container py-5 text-center">
    <div className="rms-card p-5 mx-auto" style={{ maxWidth: 560 }}>
      <h1 className="display-1 fw-bold" style={{ color: '#F4A261' }}>
        404
      </h1>
      <h3 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
        Page Not Found
      </h3>
      <p className="text-muted mb-4">
        The page you are looking for might have been moved, deleted, or does not exist.
      </p>
      <div className="d-flex justify-content-center gap-2">
        <Link to="/" className="btn btn-rms-primary">
          Go Home
        </Link>
        <Link to="/browse" className="btn btn-rms-outline">
          Browse Items
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
