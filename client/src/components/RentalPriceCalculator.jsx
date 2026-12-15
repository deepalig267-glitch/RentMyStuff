import { FiInfo } from 'react-icons/fi';
import { formatCurrency } from '../utils/formatters';

const RentalPriceCalculator = ({ pricePerDay, totalDays, securityDeposit = 0 }) => {
  const validDays = totalDays > 0 ? totalDays : 0;
  const rentalAmount = validDays * Number(pricePerDay || 0);
  const deposit = Number(securityDeposit || 0);
  const totalEstimatedAmount = validDays > 0 ? rentalAmount + deposit : 0;

  return (
    <div className="rounded-4 p-3 bg-light border">
      <h6 className="fw-bold mb-3" style={{ color: '#1D3557' }}>
        Estimated Rental Charges
      </h6>

      <div className="d-flex justify-content-between small mb-2">
        <span className="text-muted">Price per day</span>
        <span className="fw-semibold">{formatCurrency(pricePerDay)}</span>
      </div>

      <div className="d-flex justify-content-between small mb-2">
        <span className="text-muted">Number of rental days</span>
        <span className="fw-semibold">{validDays} {validDays === 1 ? 'day' : 'days'}</span>
      </div>

      <div className="d-flex justify-content-between small mb-2">
        <span className="text-muted">
          Rental amount ({formatCurrency(pricePerDay)} × {validDays})
        </span>
        <span className="fw-semibold">{formatCurrency(rentalAmount)}</span>
      </div>

      {deposit > 0 && (
        <div className="d-flex justify-content-between small mb-2">
          <span className="text-muted">Refundable security deposit</span>
          <span className="fw-semibold">{formatCurrency(deposit)}</span>
        </div>
      )}

      <hr className="my-2" />

      <div className="d-flex justify-content-between align-items-center">
        <span className="fw-bold" style={{ color: '#1D3557' }}>
          Total Estimated Amount
        </span>
        <span className="fw-bold fs-5" style={{ color: '#1D3557' }}>
          {formatCurrency(totalEstimatedAmount)}
        </span>
      </div>

      <p className="text-muted mb-0 mt-2 d-flex align-items-start gap-1" style={{ fontSize: '0.78rem' }}>
        <FiInfo size={14} className="flex-shrink-0 mt-1" />
        <span>
          Estimated rental summary only. No online payment is collected; payment and deposit
          settlement happen directly between renter and owner at handover.
        </span>
      </p>
    </div>
  );
};

export default RentalPriceCalculator;
