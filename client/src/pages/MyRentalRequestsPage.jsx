import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import RentalRequestCard from '../components/RentalRequestCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmationModal from '../components/ConfirmationModal';
import { rentalService } from '../services/rentalService';
import { getApiErrorMessage } from '../services/api';
import { RENTAL_STATUSES } from '../utils/constants';

const MyRentalRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await rentalService.getMyRequests(statusFilter);
      setRequests(data.requests || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your rental requests.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      setActionLoadingId(cancelTarget._id);
      const res = await rentalService.cancelRental(cancelTarget._id);
      toast.success(res.message || 'Rental request cancelled.');
      setCancelTarget(null);
      loadRequests();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to cancel request.'));
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
            My Rental Requests
          </h2>
          <p className="text-muted small mb-0">
            Track requests you have sent to item owners.
          </p>
        </div>
        <Link to="/browse" className="btn btn-rms-primary btn-sm">
          Browse More Items
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {['All', ...RENTAL_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm rounded-pill px-3 ${
              statusFilter === st ? 'btn-rms-primary' : 'btn-light border'
            }`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading sent rental requests..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadRequests} />
      ) : requests.length === 0 ? (
        <div className="rms-card p-5 text-center">
          <h5 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
            No Rental Requests Found
          </h5>
          <p className="text-muted small mb-3">
            {statusFilter === 'All'
              ? 'You have not sent any rental requests yet.'
              : `No requests with status "${statusFilter}".`}
          </p>
          <Link to="/browse" className="btn btn-rms-outline btn-sm">
            Explore Items
          </Link>
        </div>
      ) : (
        requests.map((req) => (
          <RentalRequestCard
            key={req._id}
            rental={req}
            mode="renter"
            actionLoadingId={actionLoadingId}
            onCancel={(target) => setCancelTarget(target)}
          />
        ))
      )}

      <ConfirmationModal
        show={Boolean(cancelTarget)}
        title="Cancel Rental Request"
        message={`Cancel your pending request for "${cancelTarget?.item?.title}"?`}
        confirmText="Cancel Request"
        loading={Boolean(actionLoadingId)}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default MyRentalRequestsPage;
