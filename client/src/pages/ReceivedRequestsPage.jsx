import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import RentalRequestCard from '../components/RentalRequestCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmationModal from '../components/ConfirmationModal';
import { rentalService } from '../services/rentalService';
import { getApiErrorMessage } from '../services/api';
import { RENTAL_STATUSES } from '../utils/constants';

const ReceivedRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // { type, rental }

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await rentalService.getReceivedRequests(statusFilter);
      setRequests(data.requests || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load received requests.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const executeAction = async () => {
    if (!pendingAction) return;
    const { type, rental } = pendingAction;

    try {
      setActionLoadingId(rental._id);
      let res;
      if (type === 'accept') res = await rentalService.acceptRental(rental._id);
      else if (type === 'reject') res = await rentalService.rejectRental(rental._id);
      else if (type === 'rented') res = await rentalService.markAsRented(rental._id);
      else if (type === 'complete') res = await rentalService.completeRental(rental._id);

      toast.success(res?.message || 'Rental status updated.');
      setPendingAction(null);
      loadRequests();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update rental request.'));
    } finally {
      setActionLoadingId(null);
    }
  };

  const getModalConfig = () => {
    if (!pendingAction) return {};
    const title = pendingAction.rental.item?.title || 'this item';
    switch (pendingAction.type) {
      case 'accept':
        return {
          title: 'Accept Rental Request',
          message: `Accept booking for "${title}"? This will reserve the item for the selected dates and block conflicting bookings.`,
          confirmText: 'Accept & Reserve',
          confirmVariant: 'success',
        };
      case 'reject':
        return {
          title: 'Reject Rental Request',
          message: `Reject this rental request for "${title}"?`,
          confirmText: 'Reject Request',
          confirmVariant: 'danger',
        };
      case 'rented':
        return {
          title: 'Mark Item as Rented',
          message: `Confirm that "${title}" has been handed over to the renter and mark status as Rented?`,
          confirmText: 'Mark as Rented',
          confirmVariant: 'primary',
        };
      case 'complete':
        return {
          title: 'Complete Rental',
          message: `Confirm that "${title}" has been returned safely? This will mark the rental Completed and restore item availability.`,
          confirmText: 'Mark Completed',
          confirmVariant: 'success',
        };
      default:
        return {};
    }
  };

  const modalCfg = getModalConfig();

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          Received Rental Requests
        </h2>
        <p className="text-muted small mb-0">
          Review incoming requests for your listed items, accept or reject bookings, and track
          handovers and returns.
        </p>
      </div>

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
        <LoadingSpinner message="Loading received rental requests..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadRequests} />
      ) : requests.length === 0 ? (
        <div className="rms-card p-5 text-center">
          <h5 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
            No Received Requests
          </h5>
          <p className="text-muted small mb-0">
            {statusFilter === 'All'
              ? 'No one has requested your listed items yet.'
              : `No received requests with status "${statusFilter}".`}
          </p>
        </div>
      ) : (
        requests.map((req) => (
          <RentalRequestCard
            key={req._id}
            rental={req}
            mode="owner"
            actionLoadingId={actionLoadingId}
            onAccept={(rental) => setPendingAction({ type: 'accept', rental })}
            onReject={(rental) => setPendingAction({ type: 'reject', rental })}
            onMarkRented={(rental) => setPendingAction({ type: 'rented', rental })}
            onComplete={(rental) => setPendingAction({ type: 'complete', rental })}
          />
        ))
      )}

      <ConfirmationModal
        show={Boolean(pendingAction)}
        title={modalCfg.title}
        message={modalCfg.message}
        confirmText={modalCfg.confirmText}
        confirmVariant={modalCfg.confirmVariant}
        loading={Boolean(actionLoadingId)}
        onConfirm={executeAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};

export default ReceivedRequestsPage;
