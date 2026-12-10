import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function AddProfessional() {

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

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('info')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {

    const { name, value } = e.target

    setProvider({
      ...provider,
      [name]: value
    })

  }

  async function handleSubmit(e) {

    e.preventDefault()

    setMessage('')

    if (!loggedInUser?.id) {
      setMessage('Please login before registering as a professional.')
      setMessageType('danger')
      return
    }

    if (provider.name.trim().length < 3) {
      setMessage('Name must contain at least 3 characters.')
      setMessageType('danger')
      return
    }

    if (!provider.category) {
      setMessage('Please select a service category.')
      setMessageType('danger')
      return
    }

    if (provider.location.trim().length < 3) {
      setMessage('Location must contain at least 3 characters.')
      setMessageType('danger')
      return
    }

    if (provider.experience === '' || Number(provider.experience) < 0) {
      setMessage('Please enter valid experience.')
      setMessageType('danger')
      return
    }

    if (
      provider.rating === '' ||
      Number(provider.rating) < 0 ||
      Number(provider.rating) > 5
    ) {
      setMessage('Rating must be between 0 and 5.')
      setMessageType('danger')
      return
    }

    if (provider.reviews === '' || Number(provider.reviews) < 0) {
      setMessage('Please enter valid reviews.')
      setMessageType('danger')
      return
    }

    if (provider.price === '' || Number(provider.price) <= 0) {
      setMessage('Price must be greater than zero.')
      setMessageType('danger')
      return
    }

    setLoading(true)

    try {

      const response = await fetch(`${API_URL}/providers`, {
        method: 'POST',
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

          // Associate professional with logged-in account
          userId: loggedInUser.id,
          userName: loggedInUser.name,
          userEmail: loggedInUser.email

        })
      })

      if (!response.ok) {
        throw new Error('Failed to register professional.')
      }

      setMessage('Professional registered successfully!')
      setMessageType('success')

      setTimeout(() => {
        navigate('/dashboard')
      }, 1500)

    } catch (error) {

      console.error(error)

      setMessage(error.message || 'Something went wrong.')
      setMessageType('danger')

    } finally {

      setLoading(false)

    }

  }

  return (

    <section className="add-professional py-5">

      <div className="container">

        <div className="row justify-content-center">

          <div className="col-lg-7">

            <div className="card border-0 shadow-lg rounded-4">

              <div className="card-body p-4 p-md-5">

                <div className="text-center mb-4">

                  <div className="feature-icon mx-auto mb-3">
                    <i className="bi bi-person-plus-fill"></i>
                  </div>

                  <h2 className="fw-bold">
                    Join SkillConnect
                  </h2>

                  <p className="text-secondary">
                    Register as a service professional.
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
                      Professional Name
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      value={provider.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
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
                      <option value="">Select Service</option>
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
                      placeholder="Enter your location"
                      minLength="3"
                      required
                    />

                  </div>

                  <div className="row">

                    <div className="col-md-4 mb-3">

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

                    <div className="col-md-4 mb-3">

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

                    <div className="col-md-4 mb-3">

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

                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-3 fw-semibold"
                    disabled={loading}
                  >

                    {loading ? (

                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Registering...
                      </>

                    ) : (

                      <>
                        <i className="bi bi-person-check me-2"></i>
                        Register Professional
                      </>

                    )}

                  </button>

                </form>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  )

}

export default AddProfessional