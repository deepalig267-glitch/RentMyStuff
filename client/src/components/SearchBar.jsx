import { FiSearch, FiX } from 'react-icons/fi';

const SearchBar = ({ value, onChange, onSubmit, placeholder = 'Search items by name, keyword, or city...' }) => (
  <form
    onSubmit={(e) => {
      e.preventDefault();
      if (onSubmit) onSubmit();
    }}
    className="input-group"
  >
    <span className="input-group-text bg-white border-end-0 rounded-start-3 text-muted">
      <FiSearch size={18} />
    </span>
    <input
      type="text"
      className="form-control border-start-0 border-end-0 ps-1"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search items"
    />
    {value && (
      <button
        type="button"
        className="btn btn-outline-secondary border-start-0 border-end-0 bg-white text-muted"
        onClick={() => onChange('')}
        aria-label="Clear search"
      >
        <FiX size={16} />
      </button>
    )}
    <button type="submit" className="btn btn-rms-primary rounded-end-3 px-4">
      Search
    </button>
  </form>
);

export default SearchBar;
