import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { adminService } from '../services/adminService';
import { getApiErrorMessage } from '../services/api';
import { RENTAL_STATUSES, STATUS_BADGE_MAP } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

const AdminRentalsPage = () => {
  const [rentals, setRentals] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRentals = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminService.getRentals();
      setRentals(data.rentals || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load rental requests.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRentals();
  }, [loadRentals]);

  if (loading) return <LoadingSpinner message="Loading all rental requests..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadRentals} />;

  const filtered = rentals.filter((r) =>
    statusFilter === 'All' ? true : r.status === statusFilter
  );

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          Manage Rental Requests
        </h2>
        <p className="text-muted small mb-0">
          Monitor every rental transaction across the platform ({rentals.length} total).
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

      <div className="rms-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Item</th>
                <th>Owner</th>
                <th>Renter</th>
                <th>Dates</th>
                <th>Est. Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    No rental requests match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r._id}>
                    <td>
                      {r.item?._id ? (
                        <Link
                          to={`/items/${r.item._id}`}
                          className="fw-semibold"
                          style={{ color: '#1D3557' }}
                        >
                          {r.item.title}
                        </Link>
                      ) : (
                        <span className="text-muted">Deleted Item</span>
                      )}
                    </td>
                    <td className="small">{r.owner?.name || '—'}</td>
                    <td className="small">{r.renter?.name || '—'}</td>
                    <td className="small">
                      {formatDate(r.startDate)} → {formatDate(r.endDate)} ({r.totalDays}d)
                    </td>
                    <td className="fw-semibold">{formatCurrency(r.totalEstimatedAmount)}</td>
                    <td>
                      <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[r.status] || ''}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminRentalsPage;
