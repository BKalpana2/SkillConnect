import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'
import './ProviderDetails.css'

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
    loggedInUser?.role === 'provider' &&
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
    if (
      !loggedInUser?.id ||
      String(provider.userId) !== String(loggedInUser.id)
    ) {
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
      <div className="pd-state">
        <div className="spinner-border text-primary"></div>
        <h5>Loading professional details...</h5>
      </div>
    )
  }

  // Error
  if (error) {
    return (
      <div className="pd-state">
        <i className="bi bi-exclamation-circle text-danger"></i>
        <h3>{error}</h3>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    )
  }

  return (
    <section className="pd-page">
      <div className="container pd-container">

        {/* Back Button */}
        <button
          className="pd-back-btn"
          onClick={() => navigate(-1)}
        >
          <i className="bi bi-arrow-left"></i>
          Back to Results
        </button>

        {/* Page Heading */}
        <div className="pd-heading">
          <span className="pd-eyebrow">MEET YOUR PROFESSIONAL</span>
          <h2>Find the Right Expert for Your Home</h2>
          <p>
            Explore professional details, experience and service
            information before booking.
          </p>
        </div>

        <div className="row g-4">

          {/* Professional Profile */}
          <div className="col-lg-4">
            <div className="pd-profile-card">

              <div className="pd-profile-top">
                <div className="pd-avatar">
                  <i className="bi bi-person-fill"></i>
                </div>

                <span className="pd-availability">
                  <i className="bi bi-check-circle-fill"></i>
                  Available for Booking
                </span>

                <h3>{provider.name}</h3>
                <span className="pd-category">
                  {provider.category}
                </span>
              </div>

              <div className="pd-rating">
                <i className="bi bi-star-fill"></i>
                <strong>{provider.rating || 'New'}</strong>
                <span>
                  ({provider.reviews || 0} Reviews)
                </span>
              </div>

              <div className="pd-profile-info">

                <div className="pd-info-item">
                  <div className="pd-info-icon">
                    <i className="bi bi-briefcase-fill"></i>
                  </div>
                  <div>
                    <span>Experience</span>
                    <h6>{provider.experience} Years</h6>
                  </div>
                </div>

                <div className="pd-info-item">
                  <div className="pd-info-icon">
                    <i className="bi bi-geo-alt-fill"></i>
                  </div>
                  <div>
                    <span>Service Location</span>
                    <h6>{provider.location}</h6>
                  </div>
                </div>

              </div>

              <div className="pd-profile-footer">
                <span>Starting Price</span>
                <h3>₹{provider.price}</h3>
                <small>Per service visit</small>
              </div>

            </div>
          </div>

          {/* Professional Details */}
          <div className="col-lg-8">

            {/* About Section */}
            <div className="pd-content-card">
              <span className="pd-eyebrow">ABOUT THE PROFESSIONAL</span>

              <h3>Meet {provider.name}</h3>

              <p className="pd-description">
                Connect with {provider.name}, an experienced{' '}
                {provider.category.toLowerCase()} professional
                offering reliable home services in {provider.location}.
                Get quality service and convenient booking through
                SkillConnect.
              </p>

              <div className="pd-highlights">

                <div className="pd-highlight">
                  <div className="pd-highlight-icon">
                    <i className="bi bi-patch-check-fill"></i>
                  </div>
                  <div>
                    <h6>Professional Service</h6>
                    <span>Dedicated home service support</span>
                  </div>
                </div>

                <div className="pd-highlight">
                  <div className="pd-highlight-icon">
                    <i className="bi bi-clock-fill"></i>
                  </div>
                  <div>
                    <h6>Experienced Expert</h6>
                    <span>{provider.experience} years of experience</span>
                  </div>
                </div>

                <div className="pd-highlight">
                  <div className="pd-highlight-icon">
                    <i className="bi bi-geo-alt-fill"></i>
                  </div>
                  <div>
                    <h6>Service Area</h6>
                    <span>{provider.location}</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Service Information */}
            <div className="pd-content-card pd-service-card">
              <span className="pd-eyebrow">SERVICE INFORMATION</span>
              <h3>What You Need to Know</h3>

              <div className="row g-3">

                <div className="col-md-6">
                  <div className="pd-service-box">
                    <div className="pd-service-icon">
                      <i className="bi bi-tools"></i>
                    </div>
                    <span>Service Category</span>
                    <h5>{provider.category}</h5>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="pd-service-box">
                    <div className="pd-service-icon">
                      <i className="bi bi-currency-rupee"></i>
                    </div>
                    <span>Starting Price</span>
                    <h5>₹{provider.price} / visit</h5>
                  </div>
                </div>

              </div>
            </div>

            {/* Booking / Management Section */}
            <div className="pd-booking-card">
              <div className="pd-booking-text">
                <span className="pd-eyebrow">
                  {isOwner ? 'MANAGE YOUR PROFILE' : 'READY TO GET STARTED?'}
                </span>

                <h3>
                  {isOwner
                    ? 'Manage Your Professional Service'
                    : 'Need This Service?'}
                </h3>

                <p>
                  {isOwner
                    ? 'Keep your professional profile updated and manage your service information.'
                    : 'Book this professional and get reliable service at your convenience.'}
                </p>
              </div>

              <div className="pd-booking-actions">

                {!isOwner && (
                  <button
                    className="pd-book-btn"
                    onClick={() => navigate(`/book/${provider.id}`)}
                  >
                    <i className="bi bi-calendar-check"></i>
                    Book This Professional
                    <i className="bi bi-arrow-right"></i>
                  </button>
                )}

                {isOwner && (
                  <>
                    <button
                      className="pd-book-btn"
                      onClick={() => navigate(`/edit-professional/${provider.id}`)}
                    >
                      <i className="bi bi-pencil-square"></i>
                      Edit Profile
                    </button>

                    <button
                      className="pd-delete-btn"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      <i className="bi bi-trash"></i>
                      {deleting ? 'Deleting...' : 'Delete Profile'}
                    </button>
                  </>
                )}

              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}

export default ProviderDetails