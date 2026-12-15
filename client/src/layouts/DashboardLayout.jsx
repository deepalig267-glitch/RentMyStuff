import { NavLink, Outlet } from 'react-router-dom';
import {
  FiBox,
  FiCalendar,
  FiClock,
  FiGrid,
  FiInbox,
  FiList,
  FiPlusCircle,
  FiSend,
  FiShield,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';

const userLinks = [
  { to: '/dashboard', label: 'Dashboard Overview', icon: <FiGrid />, end: true },
  { to: '/dashboard/my-items', label: 'My Listed Items', icon: <FiBox /> },
  { to: '/dashboard/add-item', label: 'Add New Item', icon: <FiPlusCircle /> },
  { to: '/dashboard/my-requests', label: 'My Rental Requests', icon: <FiSend /> },
  { to: '/dashboard/received-requests', label: 'Received Requests', icon: <FiInbox /> },
  { to: '/dashboard/availability', label: 'Availability Manager', icon: <FiCalendar /> },
  { to: '/dashboard/history', label: 'Rental History', icon: <FiClock /> },
  { to: '/dashboard/profile', label: 'My Profile', icon: <FiUser /> },
];

const adminLinks = [
  { to: '/admin', label: 'Admin Dashboard', icon: <FiShield />, end: true },
  { to: '/admin/users', label: 'Manage Users', icon: <FiUsers /> },
  { to: '/admin/items', label: 'Manage Items', icon: <FiList /> },
  { to: '/admin/rentals', label: 'Manage Rental Requests', icon: <FiCalendar /> },
];

const DashboardLayout = ({ isAdminPanel = false }) => {
  const { user, isAdmin } = useAuth();
  const links = isAdminPanel ? adminLinks : userLinks;

  return (
    <div className="container py-4 py-lg-5">
      <div className="row g-4">
        <div className="col-lg-3">
          <div className="rms-sidebar sticky-lg-top" style={{ top: '5rem' }}>
            <div className="pb-3 mb-3 border-bottom">
              <div className="fw-bold" style={{ color: '#1D3557' }}>
                {user?.name}
              </div>
              <div className="small text-muted">
                {user?.city} • {isAdminPanel ? 'Administrator' : 'Owner & Renter'}
              </div>
            </div>

            <nav className="d-flex flex-column gap-1">
              {links.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rms-sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {isAdmin && (
              <div className="mt-3 pt-3 border-top">
                <NavLink
                  to={isAdminPanel ? '/dashboard' : '/admin'}
                  className="btn btn-sm btn-rms-outline w-100"
                >
                  {isAdminPanel ? 'Switch to User Dashboard' : 'Open Admin Panel'}
                </NavLink>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
