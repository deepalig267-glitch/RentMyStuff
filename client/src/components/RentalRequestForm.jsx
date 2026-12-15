import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCalendar, FiSend } from 'react-icons/fi';
import RentalPriceCalculator from './RentalPriceCalculator';
import { rentalService } from '../services/rentalService';
import { getApiErrorMessage } from '../services/api';
import { calculateRentalDays, formatDate, getTodayInputDate, toInputDate } from '../utils/dateUtils';
import { useAuth } from '../hooks/useAuth';

const RentalRequestForm = ({ item, onSuccess }) => {
  const { isAuthenticated, user } = useAuth();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const today = getTodayInputDate();
  const itemAvailStart = toInputDate(item.availableFrom);
  const minSelectableStart = itemAvailStart > today ? itemAvailStart : today;
  const maxSelectableEnd = toInputDate(item.availableUntil);

  const isOwnItem = user && item.owner && user._id === item.owner._id;
  const isUnavailable = item.status === 'Unavailable';

  const totalDays = useMemo(
    () => calculateRentalDays(startDate, endDate),
    [startDate, endDate]
  );

  const hasOverlapWithBooked = useMemo(() => {
    if (!startDate || !endDate || totalDays <= 0 || !item.bookedRanges?.length) return false;
    const reqStart = new Date(`${startDate}T00:00:00Z`).getTime();
    const reqEnd = new Date(`${endDate}T00:00:00Z`).getTime();
    return item.bookedRanges.some((range) => {
      const bStart = new Date(range.startDate).getTime();
      const bEnd = new Date(range.endDate).getTime();
      return reqStart < bEnd && reqEnd > bStart;
    });
  }, [startDate, endDate, totalDays, item.bookedRanges]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!startDate || !endDate) {
      setFormError('Please select both rental start and end dates.');
      return;
    }
    if (totalDays < 1) {
      setFormError('Rental end date must be after the start date.');
      return;
    }
    if (hasOverlapWithBooked) {
      setFormError('Your selected dates overlap with an already accepted or active booking.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await rentalService.createRental({
        itemId: item._id,
        startDate,
        endDate,
        message,
      });
      toast.success(data.message || 'Rental request sent!');
      setStartDate('');
      setEndDate('');
      setMessage('');
      if (onSuccess) onSuccess(data.rental);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to send rental request.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="rms-card p-4">
        <h5 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
          Request This Item
        </h5>
        <p className="text-muted small mb-3">
          Sign in or create a free account to select rental dates, calculate charges, and send a
          request to the owner.
        </p>
        <div className="d-grid gap-2">
          <Link to="/login" className="btn btn-rms-primary">
            Login to Request Rental
          </Link>
          <Link to="/register" className="btn btn-rms-outline">
            Create New Account
          </Link>
        </div>
      </div>
    );
  }

  if (isOwnItem) {
    return (
      <div className="rms-card p-4">
        <h5 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
          Manage Your Listing
        </h5>
        <p className="text-muted small mb-3">
          You are the owner of this item, so you cannot send a rental request to yourself.
        </p>
        <div className="d-grid gap-2">
          <Link to={`/dashboard/edit-item/${item._id}`} className="btn btn-rms-primary">
            Edit Item Details
          </Link>
          <Link to="/dashboard/received-requests" className="btn btn-rms-outline">
            View Received Requests
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rms-card p-4">
      <div className="d-flex align-items-center gap-2 mb-3">
        <FiCalendar style={{ color: '#F4A261' }} size={20} />
        <h5 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
          Select Rental Dates
        </h5>
      </div>

      {isUnavailable && (
        <div className="alert alert-secondary small mb-3">
          This item is currently marked <strong>Unavailable</strong> by the owner.
        </div>
      )}

      {item.bookedRanges?.length > 0 && (
        <div className="alert alert-warning small py-2 px-3 mb-3">
          <div className="fw-semibold mb-1">Already Reserved Dates:</div>
          {item.bookedRanges.map((b, idx) => (
            <div key={idx}>
              • {formatDate(b.startDate)} – {formatDate(b.endDate)} ({b.status})
            </div>
          ))}
        </div>
      )}

      {formError && <div className="alert alert-danger small py-2">{formError}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row g-3 mb-3">
          <div className="col-6">
            <label className="form-label small fw-semibold">Start Date</label>
            <input
              type="date"
              className="form-control"
              min={minSelectableStart}
              max={maxSelectableEnd}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={isUnavailable}
              required
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">End Date</label>
            <input
              type="date"
              className="form-control"
              min={startDate || minSelectableStart}
              max={maxSelectableEnd}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={isUnavailable}
              required
            />
          </div>
        </div>

        <div className="mb-3">
          <RentalPriceCalculator
            pricePerDay={item.pricePerDay}
            totalDays={totalDays}
            securityDeposit={item.securityDeposit}
          />
        </div>

        {hasOverlapWithBooked && (
          <div className="alert alert-danger small py-2 mb-3">
            Selected dates overlap with an existing confirmed booking. Please choose different dates.
          </div>
        )}

        <div className="mb-3">
          <label className="form-label small fw-semibold">Message to Owner (optional)</label>
          <textarea
            className="form-control"
            rows={3}
            placeholder="Share pickup time, purpose, or any questions for the owner..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
            disabled={isUnavailable}
          />
        </div>

        <button
          type="submit"
          className="btn btn-rms-secondary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
          disabled={submitting || isUnavailable || totalDays < 1 || hasOverlapWithBooked}
        >
          <FiSend size={16} />
          {submitting ? 'Sending Request...' : 'Send Rental Request'}
        </button>
      </form>
    </div>
  );
};

export default RentalRequestForm;
