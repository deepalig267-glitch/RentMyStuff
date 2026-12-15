import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiTrash2 } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmationModal from '../components/ConfirmationModal';
import { adminService } from '../services/adminService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/dateUtils';

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [targetUser, setTargetUser] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminService.getUsers();
      setUsers(data.users || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleDeleteUser = async () => {
    if (!targetUser) return;
    try {
      setDeleting(true);
      const res = await adminService.deleteUser(targetUser._id);
      toast.success(res.message || 'User deleted.');
      setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
      setTargetUser(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete user.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading user accounts..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadUsers} />;

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.city?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
            Manage Users
          </h2>
          <p className="text-muted small mb-0">
            Total registered accounts: <strong>{users.length}</strong>
          </p>
        </div>
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Filter by name, email, city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rms-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Email & Phone</th>
                <th>City</th>
                <th>Role</th>
                <th>Items / Rentals</th>
                <th>Joined</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td className="fw-semibold" style={{ color: '#1D3557' }}>
                    {u.name}
                  </td>
                  <td className="small">
                    <div>{u.email}</div>
                    <div className="text-muted">{u.phone}</div>
                  </td>
                  <td className="small">{u.city}</td>
                  <td>
                    <span
                      className={`badge rounded-pill ${
                        u.role === 'admin' ? 'bg-dark' : 'bg-light text-dark border'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="small">
                    {u.itemsCount || 0} items • {u.rentalsCount || 0} requests
                  </td>
                  <td className="small text-muted">{formatDate(u.createdAt)}</td>
                  <td className="text-end">
                    {u._id !== currentUser?._id && u.role !== 'admin' ? (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm rounded-3 d-inline-flex align-items-center gap-1"
                        onClick={() => setTargetUser(u)}
                      >
                        <FiTrash2 size={13} /> Remove
                      </button>
                    ) : (
                      <span className="small text-muted">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        show={Boolean(targetUser)}
        title="Remove User Account"
        message={`Delete user "${targetUser?.name}" (${targetUser?.email}) along with their listed items and rental requests?`}
        confirmText="Delete User"
        loading={deleting}
        onConfirm={handleDeleteUser}
        onCancel={() => setTargetUser(null)}
      />
    </div>
  );
};

export default AdminUsersPage;
