import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiSave } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { itemService } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';
import { ITEM_STATUSES, STATUS_BADGE_MAP } from '../utils/constants';
import { toInputDate } from '../utils/dateUtils';

const ManageAvailabilityPage = () => {
  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await itemService.getMyItems();
      const loaded = data.items || [];
      setItems(loaded);
      const initialDrafts = {};
      loaded.forEach((it) => {
        initialDrafts[it._id] = {
          status: it.status,
          availableFrom: toInputDate(it.availableFrom),
          availableUntil: toInputDate(it.availableUntil),
        };
      });
      setDrafts(initialDrafts);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load items for availability management.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const updateDraft = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const handleSave = async (itemId) => {
    const draft = drafts[itemId];
    if (!draft) return;

    if (draft.availableUntil < draft.availableFrom) {
      toast.error('Available until date must be on or after Available from date.');
      return;
    }

    try {
      setSavingId(itemId);
      const res = await itemService.updateAvailability(itemId, draft);
      toast.success(res.message || 'Availability updated!');
      setItems((prev) =>
        prev.map((it) => (it._id === itemId ? { ...it, ...res.item } : it))
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update availability.'));
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading item availability settings..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadItems} />;

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          Item Availability Management
        </h2>
        <p className="text-muted small mb-0">
          Quickly update rental date windows or pause/resume availability for your listed items.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rms-card p-5 text-center">
          <p className="text-muted mb-3">You don&apos;t have any listed items yet.</p>
          <Link to="/dashboard/add-item" className="btn btn-rms-primary">
            Add New Item
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((item) => {
            const draft = drafts[item._id] || {};
            return (
              <div key={item._id} className="rms-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <div>
                    <Link
                      to={`/items/${item._id}`}
                      className="fw-bold fs-6"
                      style={{ color: '#1D3557' }}
                    >
                      {item.title}
                    </Link>
                    <div className="small text-muted">
                      {item.category} • {item.city}
                    </div>
                  </div>
                  <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[item.status] || ''}`}>
                    Current: {item.status}
                  </span>
                </div>

                <div className="row g-3 align-items-end">
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Status</label>
                    <select
                      className="form-select"
                      value={draft.status || 'Available'}
                      onChange={(e) => updateDraft(item._id, 'status', e.target.value)}
                    >
                      {ITEM_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Available From</label>
                    <input
                      type="date"
                      className="form-control"
                      value={draft.availableFrom || ''}
                      onChange={(e) => updateDraft(item._id, 'availableFrom', e.target.value)}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Available Until</label>
                    <input
                      type="date"
                      className="form-control"
                      min={draft.availableFrom || ''}
                      value={draft.availableUntil || ''}
                      onChange={(e) => updateDraft(item._id, 'availableUntil', e.target.value)}
                    />
                  </div>

                  <div className="col-md-3 d-grid">
                    <button
                      type="button"
                      className="btn btn-rms-primary d-inline-flex align-items-center justify-content-center gap-2"
                      disabled={savingId === item._id}
                      onClick={() => handleSave(item._id)}
                    >
                      <FiSave size={15} />
                      {savingId === item._id ? 'Saving...' : 'Update'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManageAvailabilityPage;
