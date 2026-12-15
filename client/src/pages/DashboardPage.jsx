import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBox,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiInbox,
  FiLayers,
  FiPlusCircle,
  FiSend,
} from 'react-icons/fi';
import DashboardStats from '../components/DashboardStats';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { itemService } from '../services/itemService';
import { rentalService } from '../services/rentalService';
import { getApiErrorMessage } from '../services/api';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

const DashboardPage = () => {
  const [myItems, setMyItems] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [itemsRes, myReqRes, recReqRes] = await Promise.all([
        itemService.getMyItems(),
        rentalService.getMyRequests(),
        rentalService.getReceivedRequests(),
      ]);
      setMyItems(itemsRes.items || []);
      setMyRequests(myReqRes.requests || []);
      setReceivedRequests(recReqRes.requests || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDashboard} />;

  const availableItems = myItems.filter((i) => i.status === 'Available').length;
  const reservedItems = myItems.filter((i) => i.status === 'Reserved').length;

  const allRentals = [...myRequests, ...receivedRequests];
  const activeRentals = allRentals.filter((r) => ['Accepted', 'Rented'].includes(r.status)).length;
  const pendingRequests = allRentals.filter((r) => r.status === 'Pending').length;
  const completedRentals = allRentals.filter((r) => r.status === 'Completed').length;

  const statCards = [
    { label: 'Total Listed Items', value: myItems.length, icon: <FiBox />, bg: '#E8F1F8', color: '#1D3557' },
    { label: 'Available Items', value: availableItems, icon: <FiCheckCircle />, bg: '#DCFCE7', color: '#15803D' },
    { label: 'Reserved Items', value: reservedItems, icon: <FiLayers />, bg: '#FEF3C7', color: '#B45309' },
    { label: 'Active Rentals', value: activeRentals, icon: <FiCalendar />, bg: '#E0F2FE', color: '#0369A1' },
    { label: 'Pending Requests', value: pendingRequests, icon: <FiClock />, bg: '#FFEDD5', color: '#C2410C' },
    { label: 'Completed Rentals', value: completedRentals, icon: <FiCheckCircle />, bg: '#F1F5F9', color: '#334155' },
  ];

  const recentActivities = [
    ...receivedRequests.map((r) => ({ ...r, roleLabel: 'Received Request' })),
    ...myRequests.map((r) => ({ ...r, roleLabel: 'Sent Request' })),
  ]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 6);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
            User Dashboard
          </h2>
          <p className="text-muted small mb-0">
            Track your listed items, incoming rental requests, and active rentals in one place.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/dashboard/add-item" className="btn btn-rms-secondary btn-sm d-inline-flex align-items-center gap-1">
            <FiPlusCircle /> Add New Item
          </Link>
          <Link to="/browse" className="btn btn-rms-outline btn-sm">
            Browse Marketplace
          </Link>
        </div>
      </div>

      <DashboardStats items={statCards} />

      {/* Quick Actions */}
      <div className="rms-card p-4">
        <h6 className="fw-bold mb-3" style={{ color: '#1D3557' }}>
          Quick Actions
        </h6>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/dashboard/add-item" className="btn btn-rms-primary btn-sm">
            + List New Item
          </Link>
          <Link to="/dashboard/received-requests" className="btn btn-light border btn-sm d-inline-flex align-items-center gap-1">
            <FiInbox size={14} /> Review Received Requests ({receivedRequests.filter((r) => r.status === 'Pending').length} pending)
          </Link>
          <Link to="/dashboard/my-requests" className="btn btn-light border btn-sm d-inline-flex align-items-center gap-1">
            <FiSend size={14} /> Track Sent Requests ({myRequests.length})
          </Link>
          <Link to="/dashboard/availability" className="btn btn-light border btn-sm">
            Manage Availability
          </Link>
          <Link to="/dashboard/history" className="btn btn-light border btn-sm">
            View Rental History
          </Link>
        </div>
      </div>

      <div className="row g-4">
        {/* Recent Activities */}
        <div className="col-lg-7">
          <div className="rms-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                Recent Rental Activity
              </h6>
              <Link to="/dashboard/history" className="small fw-semibold">
                Full History
              </Link>
            </div>

            {recentActivities.length === 0 ? (
              <p className="text-muted small mb-0">
                No rental requests yet. Browse items or list your first item to get started!
              </p>
            ) : (
              <div className="list-group list-group-flush">
                {recentActivities.map((act) => (
                  <div key={`${act.roleLabel}-${act._id}`} className="list-group-item px-0 py-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <span className="badge bg-light text-dark border me-2">{act.roleLabel}</span>
                        <span className="fw-semibold" style={{ color: '#1D3557' }}>
                          {act.item?.title || 'Item'}
                        </span>
                        <div className="small text-muted mt-1">
                          {formatDate(act.startDate)} → {formatDate(act.endDate)} • Est.{' '}
                          {formatCurrency(act.totalEstimatedAmount)}
                        </div>
                      </div>
                      <span className={`badge rms-status-badge ${STATUS_BADGE_MAP[act.status] || ''}`}>
                        {act.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* My Listed Items Preview */}
        <div className="col-lg-5">
          <div className="rms-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                My Listed Items
              </h6>
              <Link to="/dashboard/my-items" className="small fw-semibold">
                Manage All
              </Link>
            </div>

            {myItems.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-muted small mb-3">You haven&apos;t listed any items yet.</p>
                <Link to="/dashboard/add-item" className="btn btn-rms-secondary btn-sm">
                  List Your First Item
                </Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {myItems.slice(0, 5).map((item) => (
                  <div key={item._id} className="d-flex justify-content-between align-items-center p-2 rounded-3 bg-light">
                    <div className="min-w-0 me-2">
                      <Link
                        to={`/items/${item._id}`}
                        className="fw-semibold small d-block text-truncate"
                        style={{ color: '#1D3557' }}
                      >
                        {item.title}
                      </Link>
                      <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {formatCurrency(item.pricePerDay)}/day • {item.city}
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

export default DashboardPage;
