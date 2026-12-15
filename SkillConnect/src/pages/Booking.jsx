import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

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

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [formData, setFormData] = useState({
    customerName: loggedInUser?.name || '',
    mobile: loggedInUser?.phone || '',
    address: '',
    bookingDate: '',
    bookingTime: '',
    requirements: ''
  })

  const today = new Date()
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  useEffect(() => {
    fetch(`${API_URL}/providers/${id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Professional not found.')
        }
        return response.json()
      })
      .then(data => {
        setProvider(data)
        setLoading(false)
      })
      .catch(fetchError => {
        setError(fetchError.message)
        setLoading(false)
      })
  }, [id])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const validateForm = () => {
    if (
      localStorage.getItem('isLoggedIn') !== 'true' ||
      !loggedInUser?.id
    ) {
      setMessage('Please login before booking a service.')
      setMessageType('danger')
      return false
    }

    if (
      loggedInUser.role &&
      loggedInUser.role !== 'customer'
    ) {
      setMessage('Only customer accounts can create bookings.')
      setMessageType('danger')
      return false
    }

    if (formData.customerName.trim().length < 3) {
      setMessage('Customer name must contain at least 3 characters.')
      setMessageType('danger')
      return false
    }

    if (!/^[6-9][0-9]{9}$/.test(formData.mobile.trim())) {
      setMessage('Enter a valid 10-digit mobile number.')
      setMessageType('danger')
      return false
    }

    if (formData.address.trim().length < 10) {
      setMessage('Address must contain at least 10 characters.')
      setMessageType('danger')
      return false
    }

    if (!formData.bookingDate) {
      setMessage('Please select a booking date.')
      setMessageType('danger')
      return false
    }

    if (formData.bookingDate < minDate) {
      setMessage('Booking date cannot be in the past.')
      setMessageType('danger')
      return false
    }

    if (!formData.bookingTime) {
      setMessage('Please select a booking time.')
      setMessageType('danger')
      return false
    }

    if (!provider) {
      setMessage('Professional information is unavailable.')
      setMessageType('danger')
      return false
    }

    return true
  }

  const submitBooking = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!validateForm()) return

    setSubmitting(true)

    try {
      const bookingData = {
        ...formData,
        customerName: formData.customerName.trim(),
        mobile: formData.mobile.trim(),
        address: formData.address.trim(),
        requirements: formData.requirements.trim(),
        userId: loggedInUser.id,
        userName: loggedInUser.name,
        userEmail: loggedInUser.email,
        providerId: provider.id,
        providerName: provider.name,
        category: provider.category,
        price: provider.price,
        status: 'Pending',
        createdAt: new Date().toISOString()
      }

      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingData)
      })

      if (!response.ok) {
        throw new Error('Booking failed. Please try again.')
      }

      await response.json()
      setSuccess(true)
    } catch (submitError) {
      setMessage(
        submitError.message || 'Something went wrong.'
      )
      setMessageType('danger')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading booking details...</p>
      </div>
    )
  }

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

      {/* Page Heading */}
      <div className="text-center mb-5">
        <span className="text-primary fw-bold">
          BOOK YOUR SERVICE
        </span>

        <h2 className="fw-bold mt-2">
          Complete Your Booking
        </h2>

        <p className="text-secondary">
          Enter your details below to book your preferred professional.
        </p>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">

          {/* Selected Professional */}
          <div className="card border-0 shadow-sm mb-4 rounded-4">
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

          {/* Text Booking Form */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">

              <div className="d-flex align-items-center gap-2 mb-4">
                <i className="bi bi-pencil-square fs-4 text-primary"></i>

                <h4 className="fw-bold mb-0">
                  Booking Information
                </h4>
              </div>

              {message && (
                <div
                  className={`alert alert-${messageType}`}
                  role="alert"
                >
                  {message}
                </div>
              )}

              <form onSubmit={submitBooking}>

                {/* Customer Name */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    className="form-control bg-light"
                    value={formData.customerName}
                    readOnly
                  />

                  <small className="text-muted">
                    Automatically filled from your account.
                  </small>
                </div>

                {/* Mobile Number */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Mobile Number
                  </label>

                  <input
                    type="tel"
                    className="form-control bg-light"
                    value={formData.mobile}
                    readOnly
                  />

                  <small className="text-muted">
                    Automatically filled from your account.
                  </small>
                </div>

                {/* Address */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Service Address *
                  </label>

                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    placeholder="Enter your complete service address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    minLength="10"
                  />
                </div>

                {/* Booking Date */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Booking Date *
                  </label>

                  <input
                    type="date"
                    name="bookingDate"
                    className="form-control"
                    value={formData.bookingDate}
                    onChange={handleChange}
                    min={minDate}
                    required
                  />
                </div>

                {/* Booking Time */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Booking Time *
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

                {/* Additional Requirements */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Additional Requirements
                  </label>

                  <textarea
                    name="requirements"
                    className="form-control"
                    rows="3"
                    placeholder="Describe the work you need..."
                    value={formData.requirements}
                    onChange={handleChange}
                  />
                </div>

                {/* Review Booking */}
                <div className="border rounded-4 p-3 mt-4">
                  <h5 className="fw-bold mb-2">
                    <i className="bi bi-clipboard-check text-primary me-2"></i>
                    Review Your Booking
                  </h5>

                  <p className="text-secondary small mb-0">
                    Please check your details before confirming your booking.
                  </p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 mt-4"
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

                <button
                  type="button"
                  className="btn btn-outline-secondary w-100 mt-2"
                  onClick={() => navigate(`/book/${id}`)}
                  disabled={submitting}
                >
                  Change Booking Method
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