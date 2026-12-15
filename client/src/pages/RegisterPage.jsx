import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiUserPlus } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../services/api';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    try {
      setSubmitting(true);
      await register(form);
      toast.success('Account created! Welcome to Rent My Stuff.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Registration failed.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-7">
          <div className="rms-card p-4 p-md-5">
            <div className="text-center mb-4">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                style={{ width: 54, height: 54, backgroundColor: '#1D3557', color: '#F4A261' }}
              >
                <FiUserPlus size={24} />
              </div>
              <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
                Create Your Account
              </h2>
              <p className="text-muted small mb-0">
                One account lets you both list your unused items and rent from others.
              </p>
            </div>

            {error && <div className="alert alert-danger small py-2">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="e.g. Ananya Rao"
                    value={form.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    placeholder="10-digit mobile number"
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
                    placeholder="e.g. Bengaluru"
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
                    placeholder="Neighborhood, street, landmark"
                    value={form.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Password</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control"
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />
                </div>

                <div className="col-12 mt-4">
                  <button
                    type="submit"
                    className="btn btn-rms-primary w-100 py-2 fw-semibold"
                    disabled={submitting}
                  >
                    {submitting ? 'Creating Account...' : 'Create Free Account'}
                  </button>
                </div>
              </div>
            </form>

            <p className="text-center text-muted small mt-4 mb-0">
              Already have an account?{' '}
              <Link to="/login" className="fw-bold" style={{ color: '#1D3557' }}>
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
