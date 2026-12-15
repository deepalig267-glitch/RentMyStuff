import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBox, FiCalendar, FiCheckCircle, FiClock, FiLayers, FiUsers } from 'react-icons/fi';
import DashboardStats from '../components/DashboardStats';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { adminService } from '../services/adminService';
import { getApiErrorMessage } from '../services/api';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminService.getDashboard();
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminDashboard();
  }, [loadAdminDashboard]);

  if (loading) return <LoadingSpinner message="Loading admin overview..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadAdminDashboard} />;

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Users', value: stats.totalUsers || 0, icon: <FiUsers />, bg: '#E8F1F8', color: '#1D3557' },
    { label: 'Total Items', value: stats.totalItems || 0, icon: <FiBox />, bg: '#FFF4E6', color: '#C2410C' },
    { label: 'Available Items', value: stats.availableItems || 0, icon: <FiCheckCircle />, bg: '#DCFCE7', color: '#15803D' },
    { label: 'Rental Requests', value: stats.totalRentalRequests || 0, icon: <FiLayers />, bg: '#F1F5F9', color: '#334155' },
    { label: 'Active Rentals', value: stats.activeRentals || 0, icon: <FiCalendar />, bg: '#E0F2FE', color: '#0369A1' },
    { label: 'Completed Rentals', value: stats.completedRentals || 0, icon: <FiClock />, bg: '#DCFCE7', color: '#15803D' },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
            Admin Dashboard
          </h2>
          <p className="text-muted small mb-0">
            Monitor platform users, listings, and rental transactions across Rent My Stuff.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/users" className="btn btn-rms-outline btn-sm">
            Manage Users
          </Link>
          <Link to="/admin/items" className="btn btn-rms-primary btn-sm">
            Manage Items
          </Link>
        </div>
      </div>

      <DashboardStats items={statCards} />

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="rms-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                Recent Rental Requests
              </h6>
              <Link to="/admin/rentals" className="small fw-semibold">
                View All
              </Link>
            </div>
            {(data?.recentRentals || []).length === 0 ? (
              <p className="text-muted small mb-0">No rental requests recorded yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="text-muted small">
                      <th>Item</th>
                      <th>Renter</th>
                      <th>Dates</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentRentals.map((r) => (
                      <tr key={r._id}>
                        <td className="fw-semibold small">{r.item?.title || 'Item'}</td>
                        <td className="small">{r.renter?.name || 'User'}</td>
                        <td className="small">
                          {formatDate(r.startDate)} – {formatDate(r.endDate)}
                        </td>
                        <td>
                          <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[r.status] || ''}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="rms-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                Newest Listed Items
              </h6>
              <Link to="/admin/items" className="small fw-semibold">
                Manage All
              </Link>
            </div>
            {(data?.recentItems || []).length === 0 ? (
              <p className="text-muted small mb-0">No items listed yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {data.recentItems.map((item) => (
                  <div key={item._id} className="p-2 rounded-3 bg-light d-flex justify-content-between align-items-center">
                    <div className="min-w-0 me-2">
                      <Link
                        to={`/items/${item._id}`}
                        className="fw-semibold small d-block text-truncate"
                        style={{ color: '#1D3557' }}
                      >
                        {item.title}
                      </Link>
                      <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {formatCurrency(item.pricePerDay)}/day • {item.owner?.name}
                      </span>
                    </div>
                    <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[item.status] || ''}`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
