import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function ProviderDetails() {

  const { id } = useParams()
  const navigate = useNavigate()

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  // Check whether the logged-in user owns this professional
const isOwner =
  provider &&
  loggedInUser?.role === 'professional' &&
  loggedInUser?.id &&
  String(provider.userId) === String(loggedInUser.id)

  // Fetch professional details
  useEffect(() => {

    const fetchProvider = async () => {

      try {

        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/providers/${id}`)

        if (!response.ok) {
          throw new Error('Professional not found')
        }

        const data = await response.json()
        setProvider(data)

      } catch (err) {

        setError(err.message)

      } finally {

        setLoading(false)

      }

    }

    fetchProvider()

  }, [id])

  // Delete professional
  async function handleDelete() {

    // Verify ownership before deletion
    if (!loggedInUser?.id ||
        String(provider.userId) !== String(loggedInUser.id)) {

      alert('You are not authorized to delete this professional.')
      return

    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this professional?'
    )

    if (!confirmDelete) return

    setDeleting(true)

    try {

      const response = await fetch(
        `${API_URL}/providers/${id}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete professional')
      }

      alert('Professional deleted successfully!')

      navigate('/')

    } catch (err) {

      alert(err.message)
      setDeleting(false)

    }

  }

  // Loading
  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3 text-secondary">
          Loading professional details...
        </p>
      </div>
    )
  }

  // Error
  if (error) {
    return (
      <div className="container text-center py-5">

        <i className="bi bi-exclamation-circle text-danger fs-1"></i>

        <h3 className="fw-bold mt-3">
          {error}
        </h3>

        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>

      </div>
    )
  }

  return (

    <section className="py-5 bg-light">

      <div className="container">

        {/* Back Button */}

        <button
          className="btn btn-outline-primary mb-4"
          onClick={() => navigate(-1)}
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Results
        </button>

        <div className="row g-4">

          {/* Left Profile Section */}

          <div className="col-lg-4">

            <div className="card border-0 shadow-sm rounded-4 h-100">

              <div className="card-body text-center p-4">

                <div className="provider-avatar mx-auto mt-3">
                  <i className="bi bi-person-fill"></i>
                </div>

                <h3 className="fw-bold mt-4 mb-2">
                  {provider.name}
                </h3>

                <span className="badge bg-primary-subtle text-primary px-3 py-2">
                  {provider.category}
                </span>

                <div className="mt-3">

                  <span className="badge bg-success-subtle text-success px-3 py-2">
                    <i className="bi bi-circle-fill me-2 small"></i>
                    Available for Booking
                  </span>

                </div>

                <hr className="my-4" />

                <div className="d-flex justify-content-center align-items-center gap-2">

                  <i className="bi bi-star-fill text-warning fs-5"></i>

                  <h5 className="fw-bold mb-0">
                    {provider.rating}
                  </h5>

                  <span className="text-secondary small">
                    ({provider.reviews} Reviews)
                  </span>

                </div>

                <hr className="my-4" />

                <div className="text-start">

                  <div className="d-flex align-items-center mb-4">

                    <div className="service-icon me-3"
                      style={{ width: '45px', height: '45px', fontSize: '20px', borderRadius: '12px' }}
                    >
                      <i className="bi bi-briefcase"></i>
                    </div>

                    <div>
                      <small className="text-secondary">
                        Experience
                      </small>
                      <h6 className="fw-bold mb-0">
                        {provider.experience} Years
                      </h6>
                    </div>

                  </div>

                  <div className="d-flex align-items-center">

                    <div className="service-icon me-3"
                      style={{ width: '45px', height: '45px', fontSize: '20px', borderRadius: '12px' }}
                    >
                      <i className="bi bi-geo-alt"></i>
                    </div>

                    <div>
                      <small className="text-secondary">
                        Service Location
                      </small>
                      <h6 className="fw-bold mb-0">
                        {provider.location}
                      </h6>
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* Right Details Section */}

          <div className="col-lg-8">

            <div className="card border-0 shadow-sm rounded-4 mb-4">

              <div className="card-body p-4 p-md-5">

                <span className="text-primary fw-semibold">
                  PROFESSIONAL DETAILS
                </span>

                <h3 className="fw-bold mt-2 mb-3">
                  About This Professional
                </h3>

                <p className="text-secondary">
                  Connect with {provider.name}, an experienced{' '}
                  {provider.category.toLowerCase()} professional
                  offering reliable home services in{' '}
                  {provider.location}.
                </p>

                <hr className="my-4" />

                <h5 className="fw-bold mb-4">
                  Service Information
                </h5>

                <div className="row g-4">

                  <div className="col-md-6">

                    <div className="bg-light rounded-3 p-3 h-100">

                      <i className="bi bi-tools text-primary fs-3"></i>

                      <p className="text-secondary small mb-1 mt-2">
                        Service Category
                      </p>

                      <h6 className="fw-bold mb-0">
                        {provider.category}
                      </h6>

                    </div>

                  </div>

                  <div className="col-md-6">

                    <div className="bg-light rounded-3 p-3 h-100">

                      <i className="bi bi-currency-rupee text-primary fs-3"></i>

                      <p className="text-secondary small mb-1 mt-2">
                        Starting Price
                      </p>

                      <h6 className="fw-bold mb-0">
                        ₹{provider.price} / visit
                      </h6>

                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* Booking Section */}

            <div className="card border-0 shadow-sm rounded-4">

              <div className="card-body p-4 p-md-5">

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

                  <div>

                    <small className="text-secondary">
                      Starting Service Price
                    </small>

                    <h2 className="fw-bold text-primary mb-0">
                      ₹{provider.price}
                      <span className="text-secondary fs-6 fw-normal">
                        {' '}/ visit
                      </span>
                    </h2>

                  </div>

                  <span className="badge bg-success-subtle text-success p-2">
                    <i className="bi bi-check-circle me-1"></i>
                    Available
                  </span>

                </div>

                <hr className="my-4" />

                <h5 className="fw-bold mb-2">
                  Interested in this professional?
                </h5>

                <p className="text-secondary small">
                  Book a service or manage this professional profile.
                </p>

                <div className="d-flex flex-wrap gap-2 mt-3">

                  <button
                    className="btn btn-primary btn-lg flex-grow-1"
                    onClick={() => navigate(`/book/${provider.id}`)}
                  >
                    <i className="bi bi-calendar-check me-2"></i>
                    Book Now
                  </button>

                  {/* Show Edit and Delete only to the owner */}

                  {isOwner && (

                    <>
                      <button
                        className="btn btn-outline-primary btn-lg"
                        onClick={() => navigate(`/edit-professional/${provider.id}`)}
                      >
                        <i className="bi bi-pencil-square me-2"></i>
                        Edit
                      </button>

                      <button
                        className="btn btn-outline-danger btn-lg"
                        onClick={handleDelete}
                        disabled={deleting}
                      >
                        <i className="bi bi-trash me-2"></i>
                        {deleting ? 'Deleting...' : 'Delete'}
                      </button>
                    </>

                  )}

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  )

}

export default ProviderDetails