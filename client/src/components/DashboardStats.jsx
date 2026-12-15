const DashboardStats = ({ items = [] }) => (
  <div className="row g-3">
    {items.map((stat) => (
      <div className="col-6 col-lg-4 col-xl-2" key={stat.label}>
        <div className="rms-stat-card h-100">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span
              className="rms-stat-icon"
              style={{
                backgroundColor: stat.bg || 'rgba(29, 53, 87, 0.1)',
                color: stat.color || '#1D3557',
              }}
            >
              {stat.icon}
            </span>
          </div>
          <div className="fs-3 fw-bold" style={{ color: '#1D3557' }}>
            {stat.value}
          </div>
          <div className="small text-muted fw-medium">{stat.label}</div>
        </div>
      </div>
    ))}
  </div>
);

export default DashboardStats;
