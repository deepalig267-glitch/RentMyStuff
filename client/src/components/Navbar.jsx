import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiBox, FiGrid, FiLogOut, FiPlusCircle, FiShield, FiUser } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { CATEGORIES } from '../utils/constants';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top rms-navbar py-2">
      <div className="container">
        <Link className="navbar-brand rms-brand d-flex align-items-center gap-2" to="/">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3"
            style={{ width: 36, height: 36, backgroundColor: '#1D3557', color: '#F4A261' }}
          >
            <FiBox size={20} />
          </span>
          <span>
            Rent<span style={{ color: '#F4A261' }}>My</span>Stuff
          </span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#rmsMainNav"
          aria-controls="rmsMainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="rmsMainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1 ms-lg-3">
            <li className="nav-item">
              <NavLink className="nav-link rms-nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link rms-nav-link" to="/browse">
                Browse Items
              </NavLink>
            </li>
            <li className="nav-item dropdown">
              <button
                className="nav-link rms-nav-link dropdown-toggle bg-transparent border-0"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Categories
              </button>
              <ul className="dropdown-menu border-0 shadow-lg rounded-3 p-2" style={{ minWidth: 240 }}>
                {CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link
                      className="dropdown-item rounded-2 py-2"
                      to={`/browse?category=${encodeURIComponent(category)}`}
                    >
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link rms-nav-link" to="/how-it-works">
                How It Works
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link rms-nav-link" to="/about">
                About Us
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link rms-nav-link" to="/contact">
                Contact
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard/add-item"
                  className="btn btn-rms-secondary btn-sm d-inline-flex align-items-center gap-1"
                >
                  <FiPlusCircle size={15} /> List Item
                </Link>
                <Link
                  to="/dashboard"
                  className="btn btn-rms-outline btn-sm d-inline-flex align-items-center gap-1"
                >
                  <FiGrid size={15} /> Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="btn btn-sm btn-dark d-inline-flex align-items-center gap-1 rounded-3"
                  >
                    <FiShield size={14} /> Admin
                  </Link>
                )}
                <div className="dropdown">
                  <button
                    className="btn btn-light btn-sm dropdown-toggle d-inline-flex align-items-center gap-1 rounded-3 border"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <FiUser size={14} />
                    <span className="fw-semibold">{user?.name?.split(' ')[0]}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg rounded-3 p-2">
                    <li>
                      <Link className="dropdown-item rounded-2 py-2" to="/dashboard/profile">
                        My Profile
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item rounded-2 py-2" to="/dashboard/my-items">
                        My Listed Items
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item rounded-2 py-2" to="/dashboard/my-requests">
                        My Rental Requests
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item rounded-2 py-2" to="/dashboard/received-requests">
                        Received Requests
                      </Link>
                    </li>
                    <li>
                      <hr className="dropdown-divider" />
                    </li>
                    <li>
                      <button
                        type="button"
                        className="dropdown-item rounded-2 py-2 text-danger d-flex align-items-center gap-2"
                        onClick={handleLogout}
                      >
                        <FiLogOut size={14} /> Logout
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-rms-outline btn-sm px-3">
                  Login
                </Link>
                <Link to="/register" className="btn btn-rms-primary btn-sm px-3">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
