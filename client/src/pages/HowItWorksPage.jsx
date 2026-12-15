import { Link } from 'react-router-dom';
import { FiCalendar, FiCheckCircle, FiPackage, FiSearch, FiShield, FiSliders } from 'react-icons/fi';

const HowItWorksPage = () => (
  <div className="container py-5">
    <div className="text-center mb-5">
      <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
        Step-by-Step Guide
      </span>
      <h1 className="display-5 fw-bold mt-1" style={{ color: '#1D3557' }}>
        How Rent My Stuff Works
      </h1>
      <p className="text-muted mx-auto" style={{ maxWidth: 650 }}>
        Whether you want to borrow gear for a few days or earn money from items you already own,
        the workflow is fast, structured, and transparent.
      </p>
    </div>

    <div className="row g-4 mb-5">
      <div className="col-lg-6">
        <div className="rms-card p-4 h-100">
          <span className="badge rounded-pill px-3 py-2 mb-3" style={{ backgroundColor: '#1D3557', color: '#fff' }}>
            For Renters
          </span>
          <h4 className="fw-bold mb-4" style={{ color: '#1D3557' }}>
            Renting Items in 4 Easy Steps
          </h4>
          <div className="d-flex flex-column gap-4">
            {[
              {
                icon: <FiSearch />,
                title: '1. Browse & Filter Listings',
                text: 'Search by item name, category, city, condition, or daily budget to find exactly what you need.',
              },
              {
                icon: <FiCalendar />,
                title: '2. Choose Rental Dates & Review Cost',
                text: 'Pick start and end dates within the availability window. Estimated rent and security deposit calculate automatically.',
              },
              {
                icon: <FiCheckCircle />,
                title: '3. Send Request & Get Approved',
                text: 'Submit your request with a short note. Once the owner accepts, the dates are reserved and contact info unlocks.',
              },
              {
                icon: <FiPackage />,
                title: '4. Pickup, Use & Return',
                text: 'Meet locally for handover and payment settlement, use the item safely, and return it on the scheduled end date.',
              },
            ].map((step) => (
              <div className="d-flex gap-3" key={step.title}>
                <div className="rms-category-icon flex-shrink-0">{step.icon}</div>
                <div>
                  <h6 className="fw-bold mb-1" style={{ color: '#1D3557' }}>{step.title}</h6>
                  <p className="text-muted small mb-0">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="col-lg-6">
        <div className="rms-card p-4 h-100">
          <span className="badge rounded-pill px-3 py-2 mb-3" style={{ backgroundColor: '#F4A261', color: '#1D3557' }}>
            For Owners
          </span>
          <h4 className="fw-bold mb-4" style={{ color: '#1D3557' }}>
            Earning From Your Items
          </h4>
          <div className="d-flex flex-column gap-4">
            {[
              {
                icon: <FiSliders />,
                title: '1. List Your Item With Photos',
                text: 'Add up to 5 photos, condition, daily rate, optional security deposit, pickup city, and availability window.',
              },
              {
                icon: <FiShield />,
                title: '2. Review Incoming Requests',
                text: 'Receive rental requests in your dashboard. Accept or reject based on your schedule without double-booking risk.',
              },
              {
                icon: <FiPackage />,
                title: '3. Mark as Rented at Handover',
                text: 'When the renter picks up the item, update the booking to Rented to track active handovers clearly.',
              },
              {
                icon: <FiCheckCircle />,
                title: '4. Mark Completed Upon Return',
                text: 'Confirm the item is returned safely, mark the rental Completed, and your item becomes Available again.',
              },
            ].map((step) => (
              <div className="d-flex gap-3" key={step.title}>
                <div
                  className="rms-category-icon flex-shrink-0"
                  style={{ backgroundColor: 'rgba(29, 53, 87, 0.08)', color: '#1D3557' }}
                >
                  {step.icon}
                </div>
                <div>
                  <h6 className="fw-bold mb-1" style={{ color: '#1D3557' }}>{step.title}</h6>
                  <p className="text-muted small mb-0">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <div className="text-center">
      <Link to="/browse" className="btn btn-rms-primary btn-lg me-2">
        Browse Available Items
      </Link>
      <Link to="/dashboard/add-item" className="btn btn-rms-secondary btn-lg">
        List Your Item
      </Link>
    </div>
  </div>
);

export default HowItWorksPage;
