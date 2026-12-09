import { useNavigate } from 'react-router-dom'

function ProviderCard({ provider }) {

  const navigate = useNavigate()

  return (
    <div className="col-lg-3 col-md-6 mb-4">

      <div className="card provider-card h-100 border-0 shadow-sm">

        <div className="text-center pt-4">

          <div className="provider-avatar mx-auto">
            <i className="bi bi-person-fill"></i>
          </div>

          <span className="badge bg-success-subtle text-success mt-3">
            Available
          </span>

        </div>

        <div className="card-body text-center">

          <h5 className="fw-bold mb-1">
            {provider.name}
          </h5>

          <p className="text-primary mb-2">
            {provider.category}
          </p>

          <div className="d-flex justify-content-center align-items-center gap-1 mb-3">

            <i className="bi bi-star-fill text-warning"></i>

            <span className="fw-semibold">
              {provider.rating}
            </span>

            <span className="text-secondary small">
              ({provider.reviews} reviews)
            </span>

          </div>

          <div className="text-secondary small mb-2">
            <i className="bi bi-briefcase me-2"></i>
            {provider.experience} Years Experience
          </div>

          <div className="text-secondary small mb-3">
            <i className="bi bi-geo-alt me-2"></i>
            {provider.location}
          </div>

          <h5 className="fw-bold mb-3">
            ₹{provider.price}
            <span className="text-secondary small fw-normal">
              / visit
            </span>
          </h5>

          <button
            className="btn btn-outline-primary w-100"
            onClick={() => navigate(`/provider/${provider.id}`)}
          >
            View Profile
          </button>

        </div>

      </div>

    </div>
  )
}

export default ProviderCard