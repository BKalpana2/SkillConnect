
import { useNavigate } from 'react-router-dom'

function ProviderCard({ provider }) {

  const navigate = useNavigate()

  return (
    <div className="col-lg-3 col-md-6 mb-4">

      <div className="card provider-card h-100 border-0 shadow-sm">

        {/* Profile Header */}

        <div className="text-center pt-4">

          <div className="provider-avatar mx-auto">
            <i className="bi bi-person-fill"></i>
          </div>

          <span className="badge bg-success-subtle text-success mt-3">
            <i className="bi bi-circle-fill me-1 small"></i>
            Available
          </span>

        </div>

        {/* Provider Information */}

        <div className="card-body text-center">

          <h5 className="fw-bold mb-1">
            {provider.name}
          </h5>

          <span className="badge bg-primary-subtle text-primary mb-3">
            {provider.category}
          </span>

          {/* Rating */}

          <div className="d-flex justify-content-center align-items-center gap-2 mb-3">

            <span className="text-warning">
              <i className="bi bi-star-fill"></i>
            </span>

            <span className="fw-bold">
              {provider.rating}
            </span>

            <span className="text-secondary small">
              ({provider.reviews} reviews)
            </span>

          </div>

          <hr className="text-secondary opacity-25" />

          {/* Experience */}

          <div className="d-flex align-items-center text-secondary small mb-3">

            <i className="bi bi-briefcase text-primary fs-5 me-3"></i>

            <span>
              {provider.experience} Years Experience
            </span>

          </div>

          {/* Location */}

          <div className="d-flex align-items-center text-secondary small mb-3">

            <i className="bi bi-geo-alt text-primary fs-5 me-3"></i>

            <span>
              {provider.location}
            </span>

          </div>

          <hr className="text-secondary opacity-25" />

          {/* Price */}

          <div className="d-flex justify-content-between align-items-center mb-3">

            <span className="text-secondary small">
              Starting Price
            </span>

            <h5 className="fw-bold text-primary mb-0">
              ₹{provider.price}
              <span className="text-secondary small fw-normal">
                / visit
              </span>
            </h5>

          </div>

          {/* View Profile Button */}

          <button
            className="btn btn-outline-primary w-100"
            onClick={() => navigate(`/provider/${provider.id}`)}
          >
            View Profile
            <i className="bi bi-arrow-right ms-2"></i>
          </button>

        </div>

      </div>

    </div>
  )
}

export default ProviderCard
