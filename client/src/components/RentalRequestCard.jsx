import { Link } from 'react-router-dom';
import { FiCalendar, FiCheck, FiCheckCircle, FiMail, FiMapPin, FiPhone, FiPlay, FiX, FiXCircle } from 'react-icons/fi';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/formatters';

const RentalRequestCard = ({
  rental,
  mode = 'renter', // 'renter' | 'owner'
  actionLoadingId,
  onAccept,
  onReject,
  onCancel,
  onMarkRented,
  onComplete,
}) => {
  const item = rental.item || {};
  const counterparty = mode === 'owner' ? rental.renter : rental.owner;
  const badgeClass = STATUS_BADGE_MAP[rental.status] || 'bg-secondary-subtle text-secondary';
  const imageSrc = item.images?.length ? getImageUrl(item.images[0]) : PLACEHOLDER_IMAGE;
  const isBusy = actionLoadingId === rental._id;

  const canShowContact =
    mode === 'owner' || ['Accepted', 'Rented', 'Completed'].includes(rental.status);

  return (
    <div className="rms-card p-3 p-md-4 mb-3">
      <div className="row g-3 align-items-center">
        <div className="col-md-3 col-lg-2">
          <Link to={item._id ? `/items/${item._id}` : '#'}>
            <img
              src={imageSrc}
              alt={item.title || 'Item'}
              className="w-100 rounded-3 object-fit-cover"
              style={{ height: 110 }}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
            />
          </Link>
        </div>

        <div className="col-md-9 col-lg-10">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
            <div>
              <Link
                to={item._id ? `/items/${item._id}` : '#'}
                className="fw-bold fs-6 text-decoration-none"
                style={{ color: '#1D3557' }}
              >
                {item.title || 'Deleted Item'}
              </Link>
              <div className="small text-muted d-flex flex-wrap align-items-center gap-3 mt-1">
                <span>
                  <FiCalendar size={13} className="me-1" />
                  {formatDate(rental.startDate)} → {formatDate(rental.endDate)} ({rental.totalDays}{' '}
                  {rental.totalDays === 1 ? 'day' : 'days'})
                </span>
                {item.city && (
                  <span>
                    <FiMapPin size={13} className="me-1" />
                    {item.city}
                  </span>
                )}
              </div>
            </div>

            <span className={`badge rms-status-badge ${badgeClass}`}>{rental.status}</span>
          </div>

          <div className="row g-2 small mb-2">
            <div className="col-sm-6 col-lg-4">
              <span className="text-muted">{mode === 'owner' ? 'Renter' : 'Owner'}: </span>
              <span className="fw-semibold">{counterparty?.name || 'User'}</span>
              {counterparty?.city && <span className="text-muted"> ({counterparty.city})</span>}
            </div>
            <div className="col-sm-6 col-lg-4">
              <span className="text-muted">Estimated Rent: </span>
              <span className="fw-semibold">{formatCurrency(rental.rentalAmount)}</span>
              {rental.securityDeposit > 0 && (
                <span className="text-muted"> + {formatCurrency(rental.securityDeposit)} deposit</span>
              )}
            </div>
            <div className="col-sm-6 col-lg-4">
              <span className="text-muted">Total Est.: </span>
              <span className="fw-bold" style={{ color: '#1D3557' }}>
                {formatCurrency(rental.totalEstimatedAmount)}
              </span>
            </div>
          </div>

          {canShowContact && (counterparty?.phone || counterparty?.email) && (
            <div className="small text-muted d-flex flex-wrap gap-3 mb-2">
              {counterparty?.phone && (
                <span>
                  <FiPhone size={13} className="me-1" />
                  {counterparty.phone}
                </span>
              )}
              {counterparty?.email && (
                <span>
                  <FiMail size={13} className="me-1" />
                  {counterparty.email}
                </span>
              )}
            </div>
          )}

          {rental.message && (
            <div className="bg-light rounded-3 px-3 py-2 small text-secondary mb-3">
              <strong>Message:</strong> {rental.message}
            </div>
          )}

          <div className="d-flex flex-wrap gap-2">
            {mode === 'owner' && rental.status === 'Pending' && (
              <>
                <button
                  type="button"
                  className="btn btn-success btn-sm rounded-3 d-inline-flex align-items-center gap-1"
                  disabled={isBusy}
                  onClick={() => onAccept?.(rental)}
                >
                  <FiCheck size={14} /> Accept Request
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm rounded-3 d-inline-flex align-items-center gap-1"
                  disabled={isBusy}
                  onClick={() => onReject?.(rental)}
                >
                  <FiX size={14} /> Reject
                </button>
              </>
            )}

            {mode === 'owner' && rental.status === 'Accepted' && (
              <button
                type="button"
                className="btn btn-rms-primary btn-sm d-inline-flex align-items-center gap-1"
                disabled={isBusy}
                onClick={() => onMarkRented?.(rental)}
              >
                <FiPlay size={14} /> Mark as Rented
              </button>
            )}

            {mode === 'owner' && rental.status === 'Rented' && (
              <button
                type="button"
                className="btn btn-success btn-sm rounded-3 d-inline-flex align-items-center gap-1"
                disabled={isBusy}
                onClick={() => onComplete?.(rental)}
              >
                <FiCheckCircle size={14} /> Mark Returned / Completed
              </button>
            )}

            {mode === 'renter' && rental.status === 'Pending' && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm rounded-3 d-inline-flex align-items-center gap-1"
                disabled={isBusy}
                onClick={() => onCancel?.(rental)}
              >
                <FiXCircle size={14} /> Cancel Request
              </button>
            )}

            {item._id && (
              <Link to={`/items/${item._id}`} className="btn btn-light btn-sm border rounded-3 ms-auto">
                View Item
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RentalRequestCard;
