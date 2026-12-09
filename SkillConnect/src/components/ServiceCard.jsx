function ServiceCard({ icon, title, description }) {
  return (
    <div className="col-lg-3 col-md-4 col-sm-6 mb-4">

      <div className="card h-100 border-0 shadow-sm text-center p-4 service-card">

        <div className="mb-3">
          <i className={`bi ${icon} text-primary service-icon`}></i>
        </div>

        <h5 className="fw-bold">{title}</h5>

        <p className="text-secondary small mb-3">
          {description}
        </p>

        <button className="btn btn-outline-primary btn-sm mt-auto">
          Explore Services
        </button>

      </div>

    </div>
  )
}

export default ServiceCard