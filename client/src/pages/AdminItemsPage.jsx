import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiEye, FiTrash2 } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmationModal from '../components/ConfirmationModal';
import { adminService } from '../services/adminService';
import { getApiErrorMessage } from '../services/api';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';

const AdminItemsPage = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [targetItem, setTargetItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminService.getItems();
      setItems(data.items || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load items.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleDeleteItem = async () => {
    if (!targetItem) return;
    try {
      setDeleting(true);
      const res = await adminService.deleteItem(targetItem._id);
      toast.success(res.message || 'Item listing removed.');
      setItems((prev) => prev.filter((i) => i._id !== targetItem._id));
      setTargetItem(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete item.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading platform listings..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadItems} />;

  const filtered = items.filter((i) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      i.title?.toLowerCase().includes(q) ||
      i.category?.toLowerCase().includes(q) ||
      i.city?.toLowerCase().includes(q) ||
      i.owner?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
            Manage Listed Items
          </h2>
          <p className="text-muted small mb-0">
            Total marketplace listings: <strong>{items.length}</strong>
          </p>
        </div>
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Filter by title, category, city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rms-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Owner</th>
                <th>City</th>
                <th>Rate / Day</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id}>
                  <td className="fw-semibold" style={{ color: '#1D3557' }}>
                    {item.title}
                  </td>
                  <td className="small">{item.category}</td>
                  <td className="small">
                    <div>{item.owner?.name || 'User'}</div>
                    <div className="text-muted">{item.owner?.email}</div>
                  </td>
                  <td className="small">{item.city}</td>
                  <td className="fw-semibold">{formatCurrency(item.pricePerDay)}</td>
                  <td>
                    <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[item.status] || ''}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <Link
                        to={`/items/${item._id}`}
                        className="btn btn-light btn-sm border rounded-3"
                        title="View item"
                      >
                        <FiEye size={13} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm rounded-3"
                        onClick={() => setTargetItem(item)}
                        title="Remove listing"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        show={Boolean(targetItem)}
        title="Remove Listing"
        message={`Remove listing "${targetItem?.title}"? Associated rental requests will also be deleted.`}
        confirmText="Remove Listing"
        loading={deleting}
        onConfirm={handleDeleteItem}
        onCancel={() => setTargetItem(null)}
      />
    </div>
  );
};

export default AdminItemsPage;
