import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API_URL from '../services/api'

function EditProfessional() {

  const { id } = useParams()
  const navigate = useNavigate()

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [provider, setProvider] = useState({
    name: '',
    category: '',
    experience: '',
    location: '',
    rating: '',
    reviews: '',
    price: ''
  })

  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  useEffect(() => {

    async function fetchProvider() {

      try {

        if (!loggedInUser?.id) {
          throw new Error('Please login to edit this professional.')
        }

        const response = await fetch(`${API_URL}/providers/${id}`)

        if (!response.ok) {
          throw new Error('Professional not found')
        }

        const data = await response.json()

        // Verify professional ownership
        if (String(data.userId) !== String(loggedInUser.id)) {
          throw new Error('You are not authorized to edit this professional.')
        }

        setProvider(data)

      } catch (error) {

        setMessage(error.message)
        setMessageType('danger')

      } finally {

        setLoading(false)

      }

    }

    fetchProvider()

  }, [id])

  const handleChange = (e) => {

    const { name, value } = e.target

    setProvider({
      ...provider,
      [name]: value
    })

  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    setMessage('')

    if (String(provider.userId) !== String(loggedInUser?.id)) {
      setMessage('You are not authorized to update this professional.')
      setMessageType('danger')
      return
    }

    if (provider.name.trim().length < 3) {
      setMessage('Name must contain at least 3 characters')
      setMessageType('danger')
      return
    }

    if (!provider.category) {
      setMessage('Please select a service category')
      setMessageType('danger')
      return
    }

    if (provider.location.trim().length < 3) {
      setMessage('Location must contain at least 3 characters')
      setMessageType('danger')
      return
    }

    if (provider.experience === '' || Number(provider.experience) < 0) {
      setMessage('Experience cannot be negative')
      setMessageType('danger')
      return
    }

    if (
      provider.rating === '' ||
      Number(provider.rating) < 0 ||
      Number(provider.rating) > 5
    ) {
      setMessage('Rating must be between 0 and 5')
      setMessageType('danger')
      return
    }

    if (provider.reviews === '' || Number(provider.reviews) < 0) {
      setMessage('Reviews cannot be negative')
      setMessageType('danger')
      return
    }

    if (provider.price === '' || Number(provider.price) <= 0) {
      setMessage('Price must be greater than 0')
      setMessageType('danger')
      return
    }

    setUpdating(true)

    try {

      const response = await fetch(
        `${API_URL}/providers/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({

            ...provider,

            name: provider.name.trim(),
            location: provider.location.trim(),

            experience: Number(provider.experience),
            rating: Number(provider.rating),
            reviews: Number(provider.reviews),
            price: Number(provider.price),

            // Preserve ownership information
            userId: loggedInUser.id,
            userName: loggedInUser.name,
            userEmail: loggedInUser.email

          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update professional')
      }

      setMessage('Professional updated successfully!')
      setMessageType('success')

      setTimeout(() => {
        navigate(`/provider/${id}`)
      }, 1500)

    } catch (error) {

      setMessage(error.message || 'Something went wrong')
      setMessageType('danger')

    } finally {

      setUpdating(false)

    }

  }

  if (loading) {

    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading professional details...</p>
      </div>
    )

  }

  if (messageType === 'danger' && !provider.name) {

    return (
      <div className="container py-5">
        <div className="alert alert-danger rounded-4 p-4">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {message}

          <div className="mt-3">
            <button
              className="btn btn-outline-danger"
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )

  }

  return (

    <div className="container py-5">

      <div className="row justify-content-center">

        <div className="col-lg-7">

          <div className="card border-0 shadow-lg rounded-4">

            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">

                <div className="feature-icon mx-auto mb-3">
                  <i className="bi bi-pencil-square"></i>
                </div>

                <h2 className="fw-bold">Edit Professional</h2>

                <p className="text-muted">
                  Update your professional information
                </p>

              </div>

              {message && (
                <div className={`alert alert-${messageType}`}>
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Full Name
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={provider.name}
                    onChange={handleChange}
                    minLength="3"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Service Category
                  </label>

                  <select
                    className="form-select"
                    name="category"
                    value={provider.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Carpenter">Carpenter</option>
                    <option value="AC Technician">AC Technician</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Painting">Painting</option>
                    <option value="Gardening">Gardening</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Experience (Years)
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    name="experience"
                    value={provider.experience}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Location
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    name="location"
                    value={provider.location}
                    onChange={handleChange}
                    minLength="3"
                    required
                  />
                </div>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      Rating
                    </label>

                    <input
                      type="number"
                      className="form-control"
                      name="rating"
                      value={provider.rating}
                      onChange={handleChange}
                      min="0"
                      max="5"
                      step="0.1"
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      Reviews
                    </label>

                    <input
                      type="number"
                      className="form-control"
                      name="reviews"
                      value={provider.reviews}
                      onChange={handleChange}
                      min="0"
                      required
                    />
                  </div>

                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Price (₹)
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    name="price"
                    value={provider.price}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={updating}
                >
                  {updating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      Update Professional
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary w-100 mt-2"
                  onClick={() => navigate(`/provider/${id}`)}
                  disabled={updating}
                >
                  Cancel
                </button>

              </form>

            </div>

          </div>

        </div>

      </div>

    </div>

  )

}

export default EditProfessional