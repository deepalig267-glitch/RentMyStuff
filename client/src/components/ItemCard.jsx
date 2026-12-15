import { Link } from 'react-router-dom';
import { FiMapPin, FiTag } from 'react-icons/fi';
import { STATUS_BADGE_MAP } from '../utils/constants';
import { formatCurrency, getImageUrl, PLACEHOLDER_IMAGE } from '../utils/formatters';

const ItemCard = ({ item }) => {
  const imageSrc = item.images?.length ? getImageUrl(item.images[0]) : PLACEHOLDER_IMAGE;
  const badgeClass = STATUS_BADGE_MAP[item.status] || 'bg-secondary-subtle text-secondary';

  return (
    <div className="card rms-card rms-item-card h-100 border-0">
      <Link to={`/items/${item._id}`} className="rms-item-img-wrap d-block">
        <img
          src={imageSrc}
          alt={item.title}
          className="rms-item-img"
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        <span
          className={`badge rms-status-badge position-absolute top-0 end-0 m-3 ${badgeClass}`}
          style={{ backgroundColor: '#ffffff' }}
        >
          {item.status}
        </span>
      </Link>

      <div className="card-body d-flex flex-column p-3">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <span className="badge rounded-pill bg-light text-dark border fw-medium small">
            <FiTag size={11} className="me-1" />
            {item.category}
          </span>
          <span className="small text-muted fw-medium">{item.condition}</span>
        </div>

        <Link to={`/items/${item._id}`} className="text-decoration-none">
          <h6 className="fw-bold mb-1 text-truncate" style={{ color: '#1D3557' }} title={item.title}>
            {item.title}
          </h6>
        </Link>

        <p className="text-muted small mb-3 d-flex align-items-center gap-1 text-truncate">
          <FiMapPin size={13} className="flex-shrink-0" />
          <span>{item.city}</span>
          {item.owner?.name && <span className="ms-1">• by {item.owner.name}</span>}
        </p>

        <div className="mt-auto pt-2 border-top d-flex align-items-center justify-content-between">
          <div>
            <span className="fw-bold fs-5" style={{ color: '#1D3557' }}>
              {formatCurrency(item.pricePerDay)}
            </span>
            <span className="text-muted small"> / day</span>
          </div>
          <Link to={`/items/${item._id}`} className="btn btn-rms-outline btn-sm py-1 px-3">
            View
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;
