const LoadingSpinner = ({ message = 'Loading...', fullPage = false }) => (
  <div
    className={`d-flex flex-column align-items-center justify-content-center ${
      fullPage ? 'min-vh-100' : 'py-5'
    }`}
  >
    <div
      className="spinner-border"
      role="status"
      style={{ color: '#1D3557', width: '2.5rem', height: '2.5rem' }}
    >
      <span className="visually-hidden">Loading...</span>
    </div>
    {message && <p className="text-muted mt-3 mb-0 fw-medium">{message}</p>}
  </div>
);

export default LoadingSpinner;
