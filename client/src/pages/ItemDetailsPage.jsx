import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiLock, FiMail, FiMapPin, FiPhone, FiShield, FiTag, FiUser } from 'react-icons/fi';
import RentalRequestForm from '../components/RentalRequestForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { itemService } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/formatters';

const ItemDetailsPage = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchItem = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await itemService.getItemById(id);
      setItem(data.item);
      setActiveImgIdx(0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load item details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  if (loading) return <LoadingSpinner fullPage message="Loading item details..." />;
  if (error) {
    return (
      <div className="container py-5">
        <ErrorMessage message={error} onRetry={fetchItem} />
      </div>
    );
  }
  if (!item) return null;

  const images = item.images?.length ? item.images : [null];
  const mainImage = images[activeImgIdx] ? getImageUrl(images[activeImgIdx]) : PLACEHOLDER_IMAGE;
  const badgeClass = STATUS_BADGE_MAP[item.status] || 'bg-secondary-subtle text-secondary';

  return (
    <div className="container py-4 py-lg-5">
      <div className="mb-3">
        <Link to="/browse" className="text-decoration-none fw-semibold small d-inline-flex align-items-center gap-1" style={{ color: '#1D3557' }}>
          <FiArrowLeft /> Back to Browse Items
        </Link>
      </div>

      <div className="row g-4">
        {/* Left Column: Images + Details */}
        <div className="col-lg-7">
          <div className="rms-card p-3 mb-4">
            <div className="rounded-4 overflow-hidden bg-light mb-3" style={{ height: 390 }}>
              <img
                src={mainImage}
                alt={item.title}
                className="w-100 h-100 object-fit-cover"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
              />
            </div>

            {images.length > 1 && (
              <div className="d-flex flex-wrap gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`rms-thumb-btn ${idx === activeImgIdx ? 'active' : ''}`}
                    onClick={() => setActiveImgIdx(idx)}
                  >
                    <img
                      src={getImageUrl(img)}
                      alt={`${item.title} ${idx + 1}`}
                      className="w-100 h-100 object-fit-cover"
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMAGE;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rms-card p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span className="badge rounded-pill bg-light text-dark border">
                    <FiTag size={12} className="me-1" />
                    {item.category}
                  </span>
                  <span className="badge rounded-pill bg-light text-dark border">
                    Condition: {item.condition}
                  </span>
                  <span className={`badge rms-status-badge ${badgeClass}`}>{item.status}</span>
                </div>
                <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
                  {item.title}
                </h2>
                <p className="text-muted small mb-0 d-flex align-items-center gap-1">
                  <FiMapPin size={14} /> {item.location}, {item.city}
                </p>
              </div>

              <div className="text-md-end">
                <div className="fs-3 fw-bold" style={{ color: '#1D3557' }}>
                  {formatCurrency(item.pricePerDay)}
                  <span className="fs-6 fw-normal text-muted"> / day</span>
                </div>
                {item.securityDeposit > 0 && (
                  <div className="small text-muted">
                    Security deposit: <strong>{formatCurrency(item.securityDeposit)}</strong>
                  </div>
                )}
              </div>
            </div>

            <hr />

            <h6 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
              Description
            </h6>
            <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
              {item.description}
            </p>

            <div className="row g-3 bg-light rounded-4 p-3">
              <div className="col-sm-6">
                <div className="small text-muted">Availability Window</div>
                <div className="fw-semibold d-flex align-items-center gap-1 mt-1">
                  <FiCalendar size={14} style={{ color: '#F4A261' }} />
                  {formatDate(item.availableFrom)} – {formatDate(item.availableUntil)}
                </div>
              </div>
              <div className="col-sm-6">
                <div className="small text-muted">City & Pickup Area</div>
                <div className="fw-semibold d-flex align-items-center gap-1 mt-1">
                  <FiMapPin size={14} style={{ color: '#F4A261' }} />
                  {item.city} • {item.location}
                </div>
              </div>
            </div>
          </div>

          {/* Owner Card */}
          <div className="rms-card p-4">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
              <FiUser /> Listed By Owner
            </h6>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <div className="fw-bold fs-6">{item.owner?.name}</div>
                <div className="small text-muted">{item.owner?.city}</div>
              </div>

              {item.canViewContact ? (
                <div className="small">
                  {(item.ownerContact || item.owner?.phone) && (
                    <div className="d-flex align-items-center gap-2 fw-semibold text-success">
                      <FiPhone size={14} /> {item.ownerContact || item.owner?.phone}
                    </div>
                  )}
                  {item.owner?.email && (
                    <div className="d-flex align-items-center gap-2 text-muted">
                      <FiMail size={14} /> {item.owner.email}
                    </div>
                  )}
                </div>
              ) : (
                <div className="badge bg-light text-secondary border p-2 d-inline-flex align-items-center gap-2 fw-medium">
                  <FiLock size={14} />
                  Contact info shared after request acceptance
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Rental Request Form */}
        <div className="col-lg-5">
          <div className="sticky-lg-top" style={{ top: '5rem' }}>
            <RentalRequestForm item={item} onSuccess={fetchItem} />
            <div className="mt-3 p-3 rounded-4 bg-white border small text-muted d-flex align-items-start gap-2">
              <FiShield size={18} className="flex-shrink-0 mt-1" style={{ color: '#1D3557' }} />
              <span>
                Inspect the item condition together at pickup. Confirm the return date and deposit
                refund terms directly with the owner.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsPage;
