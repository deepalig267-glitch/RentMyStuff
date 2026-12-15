import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { rentalService } from '../services/rentalService';
import { getApiErrorMessage } from '../services/api';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

const RentalHistoryPage = () => {
  const [tab, setTab] = useState('all'); // 'all' | 'renter' | 'owner'
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [sentRes, recRes] = await Promise.all([
        rentalService.getMyRequests(),
        rentalService.getReceivedRequests(),
      ]);
      setSent(sentRes.requests || []);
      setReceived(recRes.requests || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load rental history.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  if (loading) return <LoadingSpinner message="Loading rental history..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadHistory} />;

  const combined = [
    ...sent.map((r) => ({ ...r, roleType: 'Renter', partyName: r.owner?.name })),
    ...received.map((r) => ({ ...r, roleType: 'Owner', partyName: r.renter?.name })),
  ].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

  const filtered = combined.filter((entry) => {
    if (tab === 'renter') return entry.roleType === 'Renter';
    if (tab === 'owner') return entry.roleType === 'Owner';
    return true;
  });

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          Rental History
        </h2>
        <p className="text-muted small mb-0">
          Complete log of rentals where you participated as a renter or item owner.
        </p>
      </div>

      <div className="d-flex gap-2 mb-4">
        {[
          { key: 'all', label: `All Activity (${combined.length})` },
          { key: 'renter', label: `As Renter (${sent.length})` },
          { key: 'owner', label: `As Owner (${received.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`btn btn-sm rounded-pill px-3 ${
              tab === t.key ? 'btn-rms-primary' : 'btn-light border'
            }`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rms-card p-5 text-center text-muted">
          No rental history records found for this filter.
        </div>
      ) : (
        <div className="rms-card overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Item</th>
                  <th>Role</th>
                  <th>Counterparty</th>
                  <th>Dates</th>
                  <th>Est. Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={`${row.roleType}-${row._id}`}>
                    <td>
                      {row.item?._id ? (
                        <Link
                          to={`/items/${row.item._id}`}
                          className="fw-semibold"
                          style={{ color: '#1D3557' }}
                        >
                          {row.item.title}
                        </Link>
                      ) : (
                        <span className="text-muted">Deleted Item</span>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">{row.roleType}</span>
                    </td>
                    <td className="small">{row.partyName || '—'}</td>
                    <td className="small">
                      {formatDate(row.startDate)} → {formatDate(row.endDate)} ({row.totalDays}d)
                    </td>
                    <td className="fw-semibold">{formatCurrency(row.totalEstimatedAmount)}</td>
                    <td>
                      <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[row.status] || ''}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalHistoryPage;
