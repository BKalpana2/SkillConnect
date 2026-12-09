import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function ProviderDetails() {

  const { id } = useParams()
  const navigate = useNavigate()

  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  // Fetch professional details
  useEffect(() => {

    fetch(`http://localhost:3000/providers/${id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Professional not found')
        }
        return response.json()
      })
      .then(data => {
        setProvider(data)
        setLoading(false)
      })
      .catch(error => {
        setError(error.message)
        setLoading(false)
      })

  }, [id])

  // Delete professional using DELETE API
  async function handleDelete() {

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this professional?'
    )

    if (!confirmDelete) {
      return
    }

    setDeleting(true)

    try {

      const response = await fetch(
        `http://localhost:3000/providers/${id}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete professional')
      }

      alert('Professional deleted successfully!')

      navigate('/')

    } catch (error) {

      alert(error.message)
      setDeleting(false)

    }

  }

  // Loading
  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading professional details...</p>
      </div>
    )
  }

  // Error
  if (error) {
    return (
      <div className="container text-center py-5">
        <h3>{error}</h3>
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

    <section className="container py-5">

      <button
        className="btn btn-outline-primary mb-4"
        onClick={() => navigate(-1)}
      >
        <i className="bi bi-arrow-left me-2"></i>
        Back
      </button>

      <div className="card shadow border-0 p-4">

        <div className="text-center">

          <div className="provider-avatar mx-auto">
            <i className="bi bi-person-fill"></i>
          </div>

          <h2 className="fw-bold mt-3">
            {provider.name}
          </h2>

          <h5 className="text-primary">
            {provider.category}
          </h5>

          <span className="badge bg-success mt-2">
            Available
          </span>

        </div>

        <hr />

        <div className="row g-4 text-center">

          <div className="col-md-4">
            <i className="bi bi-star-fill text-warning fs-3"></i>
            <h5 className="mt-2">{provider.rating}</h5>
            <p className="text-secondary">
              {provider.reviews} Reviews
            </p>
          </div>

          <div className="col-md-4">
            <i className="bi bi-briefcase text-primary fs-3"></i>
            <h5 className="mt-2">
              {provider.experience} Years
            </h5>
            <p className="text-secondary">Experience</p>
          </div>

          <div className="col-md-4">
            <i className="bi bi-geo-alt text-danger fs-3"></i>
            <h5 className="mt-2">{provider.location}</h5>
            <p className="text-secondary">Location</p>
          </div>

        </div>

        <hr />

        <div className="text-center">

          <h3 className="fw-bold">
            ₹{provider.price}
            <span className="text-secondary fs-6 fw-normal">
              {' '}/ visit
            </span>
          </h3>

          <div className="d-flex justify-content-center gap-3 flex-wrap mt-3">

            {/* Edit Profile Button */}
            <button
              className="btn btn-outline-primary btn-lg px-4"
              onClick={() => navigate(`/edit-professional/${provider.id}`)}
            >
              <i className="bi bi-pencil-square me-2"></i>
              Edit Profile
            </button>

            {/* Book Now Button */}
            <button
              className="btn btn-primary btn-lg px-5"
              onClick={() => navigate(`/book/${provider.id}`)}
            >
              <i className="bi bi-calendar-check me-2"></i>
              Book Now
            </button>

            {/* Delete Profile Button */}
            <button
              className="btn btn-danger btn-lg px-4"
              onClick={handleDelete}
              disabled={deleting}
            >
              <i className="bi bi-trash me-2"></i>
              {deleting ? 'Deleting...' : 'Delete Profile'}
            </button>

          </div>

        </div>

      </div>

    </section>

  )

}

export default ProviderDetails