import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiSave, FiUser } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { getApiErrorMessage } from '../services/api';

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    address: user?.address || '',
    currentPassword: '',
    newPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        name: form.name,
        phone: form.phone,
        city: form.city,
        address: form.address,
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const res = await authService.updateProfile(payload);
      updateUserState(res.user);
      toast.success(res.message || 'Profile updated!');
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rms-card p-4 p-md-5">
      <div className="d-flex align-items-center gap-3 mb-4">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle"
          style={{ width: 52, height: 52, backgroundColor: '#1D3557', color: '#F4A261' }}
        >
          <FiUser size={24} />
        </div>
        <div>
          <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
            My Profile
          </h2>
          <p className="text-muted small mb-0">
            {user?.email} • Role: <span className="text-capitalize fw-semibold">{user?.role}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold small">Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={form.name}
              onChange={handleChange}
              required
              minLength={2}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">Email Address (read-only)</label>
            <input type="email" className="form-control bg-light" value={user?.email || ''} disabled />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">Phone Number</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              value={form.phone}
              onChange={handleChange}
              required
              minLength={7}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">City</label>
            <input
              type="text"
              name="city"
              className="form-control"
              value={form.city}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold small">Address</label>
            <input
              type="text"
              name="address"
              className="form-control"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-12 pt-3 border-top mt-4">
            <h6 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
              Change Password (Optional)
            </h6>
            <p className="small text-muted mb-3">
              Leave blank if you want to keep your existing password.
            </p>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">Current Password</label>
            <input
              type="password"
              name="currentPassword"
              className="form-control"
              value={form.currentPassword}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">New Password</label>
            <input
              type="password"
              name="newPassword"
              className="form-control"
              minLength={6}
              value={form.newPassword}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 mt-4">
            <button
              type="submit"
              className="btn btn-rms-primary px-4 py-2 d-inline-flex align-items-center gap-2"
              disabled={submitting}
            >
              <FiSave /> {submitting ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
