import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCamera,
  FiCheckCircle,
  FiCpu,
  FiDollarSign,
  FiHome,
  FiMapPin,
  FiMusic,
  FiPackage,
  FiSearch,
  FiShield,
  FiTool,
  FiTrendingUp,
} from 'react-icons/fi';
import { FaBicycle, FaChair, FaFutbol } from 'react-icons/fa';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { itemService } from '../services/itemService';
import { CATEGORIES, CATEGORY_DETAILS } from '../utils/constants';

const CATEGORY_ICON_MAP = {
  'Books & Study Materials': <FiBookOpen />,
  Electronics: <FiCpu />,
  'Cameras & Photography': <FiCamera />,
  Bicycles: <FaBicycle />,
  'Sports Equipment': <FaFutbol />,
  'Musical Instruments': <FiMusic />,
  Furniture: <FaChair />,
  'Home Appliances': <FiHome />,
  'Other Items': <FiTool />,
};

const HomePage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const [featuredItems, setFeaturedItems] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [cities, setCities] = useState([]);
  const [stats, setStats] = useState({
    totalItems: 0,
    availableItems: 0,
    totalUsers: 0,
    completedRentals: 0,
    categoryCounts: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [itemsRes, popularRes, statsRes] = await Promise.all([
          itemService.getItems({ limit: 4, sort: 'newest' }),
          itemService.getItems({ limit: 4, sort: 'lowest' }),
          itemService.getPublicStats(),
        ]);
        setFeaturedItems(itemsRes.items || []);
        setCities(itemsRes.cities || []);
        setPopularItems(popularRes.items || []);
        if (statsRes.stats) setStats(statsRes.stats);
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedCity.trim()) params.set('city', selectedCity.trim());
    navigate(`/browse${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="rms-hero py-5">
        <div className="container py-lg-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-10 mx-auto text-center">
              <span className="badge rounded-pill px-3 py-2 mb-3 bg-white bg-opacity-10 text-white border border-light border-opacity-25">
                Peer-to-Peer Item Rental & Sharing Marketplace
              </span>
              <h1 className="display-4 fw-bold mb-3">
                Rent What You Need.{' '}
                <span className="rms-hero-accent">Earn From What You Own.</span>
              </h1>
              <p className="lead mb-4 mx-auto" style={{ maxWidth: 700, color: 'rgba(255,255,255,0.86)' }}>
                Discover affordable rentals around you or turn your unused items into an opportunity
                to earn.
              </p>

              <div className="d-flex flex-wrap justify-content-center gap-3 mb-5">
                <Link to="/browse" className="btn btn-rms-secondary btn-lg px-4">
                  Explore Items
                </Link>
                <Link to="/dashboard/add-item" className="btn btn-outline-light btn-lg px-4 rounded-3 fw-semibold">
                  List Your Item
                </Link>
              </div>

              {/* Search Bar Box */}
              <form onSubmit={handleHeroSearch} className="rms-hero-search-box text-start text-dark">
                <div className="row g-2 align-items-center">
                  <div className="col-md-4">
                    <div className="input-group">
                      <span className="input-group-text bg-transparent border-0 text-muted">
                        <FiSearch />
                      </span>
                      <input
                        type="text"
                        className="form-control border-0 shadow-none"
                        placeholder="Search cameras, laptops, books..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3 border-start-md">
                    <select
                      className="form-select border-0 shadow-none"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      aria-label="Category"
                    >
                      <option value="">All Categories</option>
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3 border-start-md">
                    <div className="input-group">
                      <span className="input-group-text bg-transparent border-0 text-muted">
                        <FiMapPin />
                      </span>
                      <input
                        type="text"
                        list="hero-city-options"
                        className="form-control border-0 shadow-none"
                        placeholder="City (e.g. Bengaluru)"
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                      />
                      <datalist id="hero-city-options">
                        {cities.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                  <div className="col-md-2 d-grid">
                    <button type="submit" className="btn btn-rms-primary py-2">
                      Search
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Featured Items */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
                Freshly Listed
              </span>
              <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                Featured Items
              </h2>
            </div>
            <Link to="/browse" className="btn btn-rms-outline btn-sm d-inline-flex align-items-center gap-1">
              View All Items <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading featured items..." />
          ) : featuredItems.length === 0 ? (
            <div className="rms-card p-5 text-center text-muted">
              No items listed yet. Be the first to list an item!
            </div>
          ) : (
            <div className="row g-4">
              {featuredItems.map((item) => (
                <div className="col-sm-6 col-lg-3" key={item._id}>
                  <ItemCard item={item} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Browse Categories */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="text-center mb-4">
            <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
              Explore By Need
            </span>
            <h2 className="fw-bold" style={{ color: '#1D3557' }}>
              Browse Categories
            </h2>
          </div>

          <div className="row g-3">
            {CATEGORY_DETAILS.map((cat) => (
              <div className="col-sm-6 col-lg-4" key={cat.name}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/browse?category=${encodeURIComponent(cat.name)}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      navigate(`/browse?category=${encodeURIComponent(cat.name)}`);
                    }
                  }}
                  className="rms-category-card p-3 h-100 d-flex align-items-center gap-3"
                >
                  <div className="rms-category-icon flex-shrink-0">
                    {CATEGORY_ICON_MAP[cat.name] || <FiPackage />}
                  </div>
                  <div className="min-w-0">
                    <div className="d-flex align-items-center gap-2">
                      <h6 className="fw-bold mb-0 text-truncate" style={{ color: '#1D3557' }}>
                        {cat.name}
                      </h6>
                      {stats.categoryCounts?.[cat.name] > 0 && (
                        <span className="badge rounded-pill bg-light text-dark border">
                          {stats.categoryCounts[cat.name]}
                        </span>
                      )}
                    </div>
                    <p className="text-muted small mb-0 text-truncate">{cat.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
              Simple 4-Step Flow
            </span>
            <h2 className="fw-bold" style={{ color: '#1D3557' }}>
              How Rent My Stuff Works
            </h2>
          </div>

          <div className="row g-4">
            {[
              {
                step: '01',
                title: 'Search & Compare',
                desc: 'Filter verified items by category, city, condition, and daily rental price.',
                icon: <FiSearch size={22} />,
              },
              {
                step: '02',
                title: 'Pick Dates & Calculate',
                desc: 'Select start and end dates to view instant daily rent and security deposit estimates.',
                icon: <FiCalendar size={22} />,
              },
              {
                step: '03',
                title: 'Owner Approves Request',
                desc: 'Owners review requests and accept bookings without overlapping date conflicts.',
                icon: <FiCheckCircle size={22} />,
              },
              {
                step: '04',
                title: 'Handover & Return',
                desc: 'Meet locally, settle charges directly, enjoy the item, and mark completed on return.',
                icon: <FiAward size={22} />,
              },
            ].map((item) => (
              <div className="col-sm-6 col-lg-3" key={item.step}>
                <div className="rms-card p-4 h-100 text-center">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{ width: 54, height: 54, backgroundColor: '#1D3557', color: '#F4A261' }}
                  >
                    {item.icon}
                  </div>
                  <div className="small fw-bold mb-1" style={{ color: '#F4A261' }}>
                    STEP {item.step}
                  </div>
                  <h5 className="fw-bold" style={{ color: '#1D3557' }}>
                    {item.title}
                  </h5>
                  <p className="text-muted small mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Rentals */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
                Budget-Friendly Picks
              </span>
              <h2 className="fw-bold mb-0" style={{ color: '#1D3557' }}>
                Popular Rentals
              </h2>
            </div>
            <Link to="/browse?sort=lowest" className="btn btn-rms-outline btn-sm d-inline-flex align-items-center gap-1">
              Explore Affordable Deals <FiArrowRight />
            </Link>
          </div>

          <div className="row g-4">
            {popularItems.map((item) => (
              <div className="col-sm-6 col-lg-3" key={item._id}>
                <ItemCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Rent My Stuff */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
              Built For Trust & Convenience
            </span>
            <h2 className="fw-bold" style={{ color: '#1D3557' }}>
              Why Choose Rent My Stuff
            </h2>
          </div>

          <div className="row g-4">
            {[
              {
                icon: <FiDollarSign size={24} />,
                title: 'Save Money & Earn Extra',
                desc: 'Rent expensive gear for a fraction of retail price, or monetize items sitting idle at home.',
              },
              {
                icon: <FiShield size={24} />,
                title: 'Conflict-Free Reservations',
                desc: 'Smart backend date validation ensures the same item is never double-booked for overlapping dates.',
              },
              {
                icon: <FiTrendingUp size={24} />,
                title: 'One Account, Both Roles',
                desc: 'Switch effortlessly between renting items you need and managing bookings for items you own.',
              },
            ].map((feat) => (
              <div className="col-md-4" key={feat.title}>
                <div className="rms-card p-4 h-100">
                  <div
                    className="rms-category-icon mb-3"
                    style={{ backgroundColor: 'rgba(29, 53, 87, 0.08)', color: '#1D3557' }}
                  >
                    {feat.icon}
                  </div>
                  <h5 className="fw-bold" style={{ color: '#1D3557' }}>
                    {feat.title}
                  </h5>
                  <p className="text-muted small mb-0">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Platform Statistics */}
      <section className="py-5 text-white" style={{ backgroundColor: '#1D3557' }}>
        <div className="container">
          <div className="row g-4 text-center">
            {[
              { label: 'Total Listed Items', value: stats.totalItems },
              { label: 'Currently Available', value: stats.availableItems },
              { label: 'Registered Members', value: stats.totalUsers },
              { label: 'Completed Rentals', value: stats.completedRentals },
            ].map((stat) => (
              <div className="col-6 col-md-3" key={stat.label}>
                <div className="display-5 fw-bold" style={{ color: '#F4A261' }}>
                  {stat.value}
                </div>
                <div className="small text-white-50 fw-semibold text-uppercase mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Call To Action */}
      <section className="py-5">
        <div className="container">
          <div className="rms-card p-4 p-md-5 text-center border-0 shadow">
            <h2 className="fw-bold mb-2" style={{ color: '#1D3557' }}>
              Have Unused Cameras, Books, Bikes, or Electronics?
            </h2>
            <p className="text-muted mb-4 mx-auto" style={{ maxWidth: 620 }}>
              List your item in under two minutes, set your own daily rate and availability dates,
              and stay in full control of every rental request.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link to="/dashboard/add-item" className="btn btn-rms-secondary btn-lg px-4">
                Start Listing Today
              </Link>
              <Link to="/how-it-works" className="btn btn-rms-outline btn-lg px-4">
                Learn How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
