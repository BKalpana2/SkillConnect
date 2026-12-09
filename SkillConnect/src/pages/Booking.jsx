import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function Booking() {

  const { id } = useParams()
  const navigate = useNavigate()

  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    customerName: '',
    mobile: '',
    address: '',
    bookingDate: '',
    bookingTime: '',
    requirements: ''
  })

  // Get logged-in user information
  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  // Get today's date in local YYYY-MM-DD format
  const today = new Date()

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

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

  // Handle input changes
  const handleChange = (e) => {

    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })

  }

  // Validate and submit booking
  const handleSubmit = async (e) => {

    e.preventDefault()

    setMessage('')

    // Check logged-in user
    if (
      localStorage.getItem('isLoggedIn') !== 'true' ||
      !loggedInUser ||
      !loggedInUser.id
    ) {

      setMessage('Please login before booking a service.')
      setMessageType('danger')

      return

    }

    // Customer name validation
    if (formData.customerName.trim().length < 3) {

      setMessage('Customer name must contain at least 3 characters.')
      setMessageType('danger')

      return

    }

    // Mobile number validation
    if (!/^[6-9][0-9]{9}$/.test(formData.mobile.trim())) {

      setMessage('Enter a valid 10-digit mobile number starting with 6–9.')
      setMessageType('danger')

      return

    }

    // Address validation
    if (formData.address.trim().length < 10) {

      setMessage('Address must contain at least 10 characters.')
      setMessageType('danger')

      return

    }

    // Booking date validation
    if (!formData.bookingDate) {

      setMessage('Please select a booking date.')
      setMessageType('danger')

      return

    }

    if (formData.bookingDate < minDate) {

      setMessage('Booking date cannot be in the past.')
      setMessageType('danger')

      return

    }

    // Booking time validation
    if (!formData.bookingTime) {

      setMessage('Please select a booking time.')
      setMessageType('danger')

      return

    }

    if (!provider) {

      setMessage('Professional information is unavailable.')
      setMessageType('danger')

      return

    }

    setSubmitting(true)

    try {

      // Prepare complete booking data
      const bookingData = {

        // Customer information
        ...formData,

        customerName: formData.customerName.trim(),
        mobile: formData.mobile.trim(),
        address: formData.address.trim(),
        requirements: formData.requirements.trim(),

        // Logged-in user information
        userId: loggedInUser.id,
        userName: loggedInUser.name,
        userEmail: loggedInUser.email,

        // Professional information
        providerId: provider.id,
        providerName: provider.name,
        category: provider.category,
        price: provider.price,

        // Booking information
        status: 'Pending',
        createdAt: new Date().toISOString()

      }

      // Check complete booking data in console
      console.log('Booking Data:', bookingData)

      // POST API
      const response = await fetch('http://localhost:3000/bookings', {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(bookingData)

      })

      if (!response.ok) {

        throw new Error('Booking failed. Please try again.')

      }

      const savedBooking = await response.json()

      console.log('Saved Booking:', savedBooking)

      setSuccess(true)

    } catch (error) {

      setMessage(error.message || 'Something went wrong.')
      setMessageType('danger')

    } finally {

      setSubmitting(false)

    }

  }

  // Loading screen
  if (loading) {

    return (

      <div className="container text-center py-5">

        <div className="spinner-border text-primary"></div>

        <p className="mt-3">
          Loading booking details...
        </p>

      </div>

    )

  }

  // Error screen
  if (error) {

    return (

      <div className="container text-center py-5">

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

  // Success screen
  if (success) {

    return (

      <div className="container text-center py-5">

        <i className="bi bi-check-circle-fill text-success display-1"></i>

        <h2 className="fw-bold mt-3">
          Booking Successful!
        </h2>

        <p className="text-secondary">
          Your booking request has been submitted successfully.
        </p>

        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>

        <button
          className="btn btn-outline-primary mt-3 ms-2"
          onClick={() => navigate('/bookings')}
        >
          My Bookings
        </button>

      </div>

    )

  }

  return (

    <section className="container py-5">

      <div className="text-center mb-5">

        <span className="text-primary fw-bold">
          BOOK YOUR SERVICE
        </span>

        <h2 className="fw-bold mt-2">
          Complete Your Booking
        </h2>

        <p className="text-secondary">
          Fill in your details to confirm your service request.
        </p>

      </div>

      <div className="row justify-content-center">

        <div className="col-lg-8">

          {/* Professional Information */}

          <div className="card border-0 shadow-sm mb-4">

            <div className="card-body p-4">

              <h5 className="fw-bold mb-3">
                Selected Professional
              </h5>

              <div className="d-flex align-items-center gap-3">

                <div className="provider-avatar">
                  <i className="bi bi-person-fill"></i>
                </div>

                <div>

                  <h5 className="fw-bold mb-1">
                    {provider.name}
                  </h5>

                  <p className="text-primary mb-1">
                    {provider.category}
                  </p>

                  <span className="text-secondary">
                    {provider.experience} Years Experience
                  </span>

                </div>

              </div>

              <hr />

              <h5 className="fw-bold">
                Service Price: ₹{provider.price}
              </h5>

            </div>

          </div>

          {/* Booking Form */}

          <div className="card border-0 shadow-sm">

            <div className="card-body p-4">

              <h4 className="fw-bold mb-4">
                Booking Information
              </h4>

              {message && (

                <div className={`alert alert-${messageType}`}>
                  {message}
                </div>

              )}

              <form onSubmit={handleSubmit}>

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    name="customerName"
                    className="form-control"
                    placeholder="Enter your full name"
                    value={formData.customerName}
                    onChange={handleChange}
                    minLength="3"
                    required
                  />

                </div>

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Mobile Number
                  </label>

                  <input
                    type="tel"
                    name="mobile"
                    className="form-control"
                    placeholder="Enter 10-digit mobile number"
                    pattern="[6-9][0-9]{9}"
                    maxLength="10"
                    value={formData.mobile}
                    onChange={handleChange}
                    required
                  />

                  <small className="text-muted">
                    Enter a 10-digit number starting with 6, 7, 8 or 9.
                  </small>

                </div>

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Service Address
                  </label>

                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    placeholder="Enter your complete address"
                    value={formData.address}
                    onChange={handleChange}
                    minLength="10"
                    required
                  ></textarea>

                </div>

                <div className="row">

                  <div className="col-md-6 mb-3">

                    <label className="form-label fw-semibold">
                      Booking Date
                    </label>

                    <input
                      type="date"
                      name="bookingDate"
                      className="form-control"
                      min={minDate}
                      value={formData.bookingDate}
                      onChange={handleChange}
                      required
                    />

                  </div>

                  <div className="col-md-6 mb-3">

                    <label className="form-label fw-semibold">
                      Booking Time
                    </label>

                    <input
                      type="time"
                      name="bookingTime"
                      className="form-control"
                      value={formData.bookingTime}
                      onChange={handleChange}
                      required
                    />

                  </div>

                </div>

                <div className="mb-4">

                  <label className="form-label fw-semibold">
                    Additional Requirements
                  </label>

                  <textarea
                    name="requirements"
                    className="form-control"
                    rows="3"
                    placeholder="Describe your service requirements..."
                    value={formData.requirements}
                    onChange={handleChange}
                  ></textarea>

                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100"
                  disabled={submitting}
                >

                  {submitting ? (

                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Submitting Booking...
                    </>

                  ) : (

                    <>
                      <i className="bi bi-calendar-check me-2"></i>
                      Confirm Booking
                    </>

                  )}

                </button>

              </form>

            </div>

          </div>

        </div>

      </div>

    </section>

  )

}

export default Booking