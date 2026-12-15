import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiRotateCcw } from 'react-icons/fi';
import ItemCard from '../components/ItemCard';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import PriceFilter from '../components/PriceFilter';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { itemService } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { ITEM_CONDITIONS, ITEM_STATUSES } from '../utils/constants';

const BrowseItemsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [condition, setCondition] = useState(searchParams.get('condition') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [items, setItems] = useState([]);
  const [cities, setCities] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 350);
  const debouncedCity = useDebounce(city, 350);

  // Sync URL query param updates when navigating from Navbar category links
  useEffect(() => {
    const urlCat = searchParams.get('category') || '';
    const urlSearch = searchParams.get('search') || '';
    const urlCity = searchParams.get('city') || '';
    const urlSort = searchParams.get('sort') || 'newest';
    setCategory(urlCat);
    setSearch(urlSearch);
    setCity(urlCity);
    setSort(urlSort);
    setPage(1);
  }, [searchParams]);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await itemService.getItems({
        search: debouncedSearch,
        category,
        city: debouncedCity,
        minPrice,
        maxPrice,
        condition,
        status,
        sort,
        page,
        limit: 9,
      });
      setItems(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      setCities(data.cities || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch rental items.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, debouncedCity, minPrice, maxPrice, condition, status, sort, page]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setCondition('');
    setStatus('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="mb-4">
        <h1 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          Browse Rental Items
        </h1>
        <p className="text-muted mb-0">
          Search verified listings by category, city, price range, condition, and availability.
        </p>
      </div>

      <div className="row g-4">
        {/* Sidebar Filters */}
        <div className="col-lg-3">
          <div className="rms-card p-4 sticky-lg-top" style={{ top: '5rem' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <span className="fw-bold d-flex align-items-center gap-2" style={{ color: '#1D3557' }}>
                <FiFilter /> Filters
              </span>
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none p-0 d-flex align-items-center gap-1"
                onClick={handleClearFilters}
              >
                <FiRotateCcw size={13} /> Clear all
              </button>
            </div>

            <CategoryFilter
              selectedCategory={category}
              onChange={(val) => {
                setCategory(val);
                setPage(1);
              }}
            />

            <div className="mb-3">
              <label className="form-label fw-semibold small text-uppercase text-muted">
                City / Location
              </label>
              <input
                type="text"
                list="browse-cities"
                className="form-control"
                placeholder="e.g. Bengaluru, Mumbai..."
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
              />
              <datalist id="browse-cities">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <PriceFilter
              minPrice={minPrice}
              maxPrice={maxPrice}
              onMinChange={(val) => {
                setMinPrice(val);
                setPage(1);
              }}
              onMaxChange={(val) => {
                setMaxPrice(val);
                setPage(1);
              }}
            />

            <div className="mb-3">
              <label className="form-label fw-semibold small text-uppercase text-muted">
                Condition
              </label>
              <select
                className="form-select"
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Conditions</option>
                {ITEM_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-2">
              <label className="form-label fw-semibold small text-uppercase text-muted">
                Availability
              </label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Statuses</option>
                {ITEM_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="col-lg-9">
          <div className="rms-card p-3 mb-4">
            <div className="row g-2 align-items-center">
              <div className="col-md-8">
                <SearchBar
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    setPage(1);
                  }}
                  onSubmit={fetchItems}
                />
              </div>
              <div className="col-md-4">
                <select
                  className="form-select"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort items"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="lowest">Sort: Lowest Price</option>
                  <option value="highest">Sort: Highest Price</option>
                </select>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted small fw-medium">
              Showing <strong>{items.length}</strong> of <strong>{pagination.total}</strong> results
            </span>
          </div>

          {loading ? (
            <LoadingSpinner message="Searching marketplace..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={fetchItems} />
          ) : items.length === 0 ? (
            <div className="rms-card p-5 text-center">
              <h5 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
                No Matching Items Found
              </h5>
              <p className="text-muted small mb-3">
                Try adjusting your search keywords, price range, or location filters.
              </p>
              <button type="button" className="btn btn-rms-outline btn-sm" onClick={handleClearFilters}>
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="row g-4">
                {items.map((item) => (
                  <div className="col-sm-6 col-xl-4" key={item._id}>
                    <ItemCard item={item} />
                  </div>
                ))}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrowseItemsPage;
