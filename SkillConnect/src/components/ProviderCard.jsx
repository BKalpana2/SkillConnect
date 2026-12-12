
import { useNavigate } from 'react-router-dom'

function ProviderCard({ provider }) {

  const navigate = useNavigate()

  return (
    <>
      <style>{`

        .sc-provider-card {
          border: 1px solid #e8edf7 !important;
          border-radius: 20px !important;
          overflow: hidden;
          background: #fff;
          transition: all .3s ease;
        }

        .sc-provider-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 18px 38px rgba(37, 55, 100, .12) !important;
          border-color: #c7d2fe !important;
        }

        .sc-provider-top {
          background: linear-gradient(135deg, #eef2ff, #f5f3ff);
          padding: 28px 15px 18px;
        }

        .sc-provider-avatar {
          width: 76px;
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: auto;
          border-radius: 24px;
          background: linear-gradient(135deg, #4f46e5, #7c3aed);
          color: white;
          font-size: 35px;
          box-shadow: 0 8px 20px rgba(79, 70, 229, .22);
        }

        .sc-provider-available {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border-radius: 30px;
          background: #dcfce7;
          color: #15803d;
          font-size: 11px;
          font-weight: 750;
        }

        .sc-provider-name {
          color: #172554;
          font-size: 19px;
          font-weight: 800;
          margin-bottom: 9px;
        }

        .sc-provider-category {
          display: inline-block;
          padding: 7px 13px;
          border-radius: 8px;
          background: #eef2ff;
          color: #5145cd;
          font-size: 12px;
          font-weight: 700;
        }

        .sc-provider-rating {
          color: #475569;
          font-size: 13px;
        }

        .sc-provider-details {
          color: #64748b;
          font-size: 13px;
        }

        .sc-provider-detail-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #eef2ff;
          color: #5145cd;
          font-size: 16px;
          flex-shrink: 0;
        }

        .sc-provider-price {
          color: #4338ca;
          font-size: 21px;
          font-weight: 800;
        }

        .sc-provider-button {
          padding: 11px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 13px;
          background: linear-gradient(120deg, #2563eb, #6d4ce8);
          border: none;
          color: white;
          transition: all .3s ease;
        }

        .sc-provider-button:hover {
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(79, 70, 229, .25);
        }

      `}</style>

      <div className="col-xl-3 col-lg-4 col-md-6 mb-4">

        <div className="card sc-provider-card h-100 shadow-sm">

          {/* Profile Header */}

          <div className="sc-provider-top text-center">

            <div className="sc-provider-avatar">
              <i className="bi bi-person-fill"></i>
            </div>

            <div className="mt-3">
              <span className="sc-provider-available">
                <i className="bi bi-circle-fill"></i>
                Available
              </span>
            </div>

          </div>

          {/* Provider Information */}

          <div className="card-body p-4">

            <div className="text-center mb-3">

              <h5 className="sc-provider-name">
                {provider.name || 'Professional'}
              </h5>

              <span className="sc-provider-category">
                <i className="bi bi-tools me-2"></i>
                {provider.category || 'Service Professional'}
              </span>

            </div>

            {/* Rating */}

            <div className="text-center mb-3">

              <span className="text-warning me-1">
                <i className="bi bi-star-fill"></i>
              </span>

              <span className="fw-bold">
                {provider.rating ?? 'New'}
              </span>

              <span className="sc-provider-rating ms-2">
                ({provider.reviews ?? 0} reviews)
              </span>

            </div>

            <hr className="opacity-10" />

            {/* Experience */}

            <div className="d-flex align-items-center gap-3 mb-3">

              <div className="sc-provider-detail-icon">
                <i className="bi bi-briefcase"></i>
              </div>

              <div>
                <div className="small fw-semibold text-dark">
                  Experience
                </div>

                <div className="sc-provider-details">
                  {provider.experience ?? 0} Years
                </div>
              </div>

            </div>

            {/* Location */}

            <div className="d-flex align-items-center gap-3 mb-3">

              <div className="sc-provider-detail-icon">
                <i className="bi bi-geo-alt"></i>
              </div>

              <div>
                <div className="small fw-semibold text-dark">
                  Location
                </div>

                <div className="sc-provider-details">
                  {provider.location || 'Location not specified'}
                </div>
              </div>

            </div>

            <hr className="opacity-10" />

            {/* Price */}

            <div className="d-flex justify-content-between align-items-center mb-3">

              <span className="sc-provider-details">
                Starting Price
              </span>

              <div className="text-end">

                <div className="sc-provider-price">
                  ₹{provider.price ?? 0}
                </div>

                <small className="text-secondary">
                  per visit
                </small>

              </div>

            </div>

            {/* View Profile */}

            <button
              className="btn sc-provider-button w-100"
              onClick={() => navigate(`/provider/${provider.id}`)}
            >
              View Profile
              <i className="bi bi-arrow-right ms-2"></i>
            </button>

          </div>

        </div>

      </div>

    </>
  )
}

export default ProviderCard
