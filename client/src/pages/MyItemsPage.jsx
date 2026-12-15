import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCalendar, FiEdit2, FiEye, FiPlusCircle, FiTrash2 } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmationModal from '../components/ConfirmationModal';
import { itemService } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatCurrency, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/formatters';

const MyItemsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMyItems = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await itemService.getMyItems();
      setItems(data.items || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your listed items.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyItems();
  }, [loadMyItems]);

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      setDeleting(true);
      const res = await itemService.deleteItem(itemToDelete._id);
      toast.success(res.message || 'Item deleted.');
      setItems((prev) => prev.filter((i) => i._id !== itemToDelete._id));
      setItemToDelete(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete item.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading your listed items..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadMyItems} />;

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
            My Listed Items
          </h2>
          <p className="text-muted small mb-0">
            Edit details, manage availability, or remove items you own.
          </p>
        </div>
        <Link to="/dashboard/add-item" className="btn btn-rms-secondary d-inline-flex align-items-center gap-1">
          <FiPlusCircle /> Add New Item
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rms-card p-5 text-center">
          <h5 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
            No Items Listed Yet
          </h5>
          <p className="text-muted small mb-3">
            Start earning by sharing unused books, cameras, electronics, or bikes.
          </p>
          <Link to="/dashboard/add-item" className="btn btn-rms-primary">
            List Your First Item
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {items.map((item) => {
            const imgSrc = item.images?.length ? getImageUrl(item.images[0]) : PLACEHOLDER_IMAGE;
            const pendingCount = item.requestCounts?.Pending || 0;
            return (
              <div className="col-md-6" key={item._id}>
                <div className="rms-card h-100 p-3 d-flex flex-column">
                  <div className="d-flex gap-3">
                    <img
                      src={imgSrc}
                      alt={item.title}
                      className="rounded-3 object-fit-cover flex-shrink-0"
                      style={{ width: 110, height: 110 }}
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMAGE;
                      }}
                    />
                    <div className="min-w-0 flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <h6 className="fw-bold mb-1 text-truncate" style={{ color: '#1D3557' }}>
                          {item.title}
                        </h6>
                        <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[item.status] || ''}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="small text-muted mb-1">
                        {item.category} • {item.condition}
                      </div>
                      <div className="fw-bold mb-1" style={{ color: '#1D3557' }}>
                        {formatCurrency(item.pricePerDay)} / day
                      </div>
                      {pendingCount > 0 && (
                        <Link
                          to="/dashboard/received-requests"
                          className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle text-decoration-none"
                        >
                          {pendingCount} pending request{pendingCount > 1 ? 's' : ''}
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="mt-auto pt-3 mt-3 border-top d-flex flex-wrap gap-2">
                    <Link
                      to={`/items/${item._id}`}
                      className="btn btn-light btn-sm border rounded-3 d-inline-flex align-items-center gap-1"
                    >
                      <FiEye size={13} /> View
                    </Link>
                    <Link
                      to={`/dashboard/edit-item/${item._id}`}
                      className="btn btn-rms-outline btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <FiEdit2 size={13} /> Edit
                    </Link>
                    <Link
                      to="/dashboard/availability"
                      className="btn btn-light btn-sm border rounded-3 d-inline-flex align-items-center gap-1"
                    >
                      <FiCalendar size={13} /> Availability
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm rounded-3 ms-auto d-inline-flex align-items-center gap-1"
                      onClick={() => setItemToDelete(item)}
                    >
                      <FiTrash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        show={Boolean(itemToDelete)}
        title="Delete Item Listing"
        message={`Are you sure you want to delete "${itemToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete Item"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
};

export default MyItemsPage;
