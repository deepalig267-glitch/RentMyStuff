import { CATEGORIES } from '../utils/constants';

const CategoryFilter = ({ selectedCategory, onChange }) => (
  <div className="mb-3">
    <label className="form-label fw-semibold small text-uppercase text-muted">Category</label>
    <select
      className="form-select"
      value={selectedCategory}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All Categories</option>
      {CATEGORIES.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  </div>
);

export default CategoryFilter;
