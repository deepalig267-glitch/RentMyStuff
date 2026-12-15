import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

const ErrorMessage = ({ message = 'Something went wrong.', onRetry }) => (
  <div className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-4 border-0 shadow-sm p-4">
    <div className="d-flex align-items-center gap-3">
      <FiAlertCircle size={24} className="flex-shrink-0" />
      <div>
        <h6 className="mb-1 fw-bold">Unable to complete request</h6>
        <p className="mb-0 small">{message}</p>
      </div>
    </div>
    {onRetry && (
      <button type="button" className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1" onClick={onRetry}>
        <FiRefreshCw size={14} /> Try Again
      </button>
    )}
  </div>
);

export default ErrorMessage;
