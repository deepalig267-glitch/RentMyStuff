const PriceFilter = ({ minPrice, maxPrice, onMinChange, onMaxChange }) => (
  <div className="mb-3">
    <label className="form-label fw-semibold small text-uppercase text-muted">
      Price Range (₹ / day)
    </label>
    <div className="row g-2">
      <div className="col-6">
        <input
          type="number"
          min="0"
          className="form-control"
          placeholder="Min ₹"
          value={minPrice}
          onChange={(e) => onMinChange(e.target.value)}
        />
      </div>
      <div className="col-6">
        <input
          type="number"
          min="0"
          className="form-control"
          placeholder="Max ₹"
          value={maxPrice}
          onChange={(e) => onMaxChange(e.target.value)}
        />
      </div>
    </div>
  </div>
);

export default PriceFilter;
