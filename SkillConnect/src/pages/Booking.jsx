
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'
import './Booking.css'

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
      setMessage(submitError.message || 'Something went wrong.')
      setMessageType('danger')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="sc-text-booking-page booking-state">
        <div className="spinner-border text-primary"></div>
        <p>Loading booking details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="sc-text-booking-page booking-state">
        <i className="bi bi-exclamation-circle text-danger"></i>
        <h4>{error}</h4>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    )
  }

  if (success) {
    return (
      <div className="sc-text-booking-page booking-state">
        <div className="booking-success-icon">
          <i className="bi bi-check-lg"></i>
        </div>

        <h2>Booking Successful!</h2>

        <p>
          Your booking request has been submitted successfully.
        </p>

        <div className="d-flex gap-2 flex-wrap justify-content-center">
          <button
            className="btn btn-primary"
            onClick={() => navigate('/bookings')}
          >
            <i className="bi bi-calendar-check me-2"></i>
            My Bookings
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <section className="sc-text-booking-page">

      {/* Heading */}

      <div className="text-booking-heading">
        <span className="text-booking-badge">
          <i className="bi bi-calendar-check me-2"></i>
          SKILLCONNECT BOOKING
        </span>

        <h2>Complete Your Booking</h2>

        <p>Just a few details to schedule your service.</p>
      </div>

      <div className="text-booking-layout">

        {/* Left - Professional Details */}

        <aside className="booking-provider-card">

          <div className="booking-provider-top">
            <span className="booking-section-label">
              SELECTED PROFESSIONAL
            </span>

            <div className="booking-provider-avatar">
              <i className="bi bi-person-fill"></i>
            </div>

            <h4>{provider.name}</h4>

            <span className="booking-provider-category">
              {provider.category}
            </span>

            <p className="booking-provider-experience">
              <i className="bi bi-award me-2"></i>
              {provider.experience} Years Experience
            </p>
          </div>

          <div className="booking-provider-divider"></div>

          <div className="booking-price-box">
            <span>Service Price</span>
            <h3>₹{provider.price}</h3>
          </div>

          <div className="booking-provider-note">
            <i className="bi bi-shield-check"></i>
            <span>
              Review your details before confirming your booking.
            </span>
          </div>

          <button
            type="button"
            className="booking-change-method"
            onClick={() => navigate(`/book/${id}`)}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Change Booking Method
          </button>

        </aside>

        {/* Right - Booking Form */}

        <div className="booking-form-card">

          <div className="booking-form-heading">
            <div className="booking-form-heading-icon">
              <i className="bi bi-pencil-square"></i>
            </div>

            <div>
              <h4>Booking Information</h4>
              <p>Enter your service details below.</p>
            </div>
          </div>

          {message && (
            <div
              className={`alert alert-${messageType} py-2 small`}
              role="alert"
            >
              {message}
            </div>
          )}

          <form onSubmit={submitBooking}>

            <div className="booking-form-grid">

              {/* Customer Name */}

              <div className="booking-field">
                <label>
                  Customer Name
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={formData.customerName}
                  readOnly
                />
              </div>

              {/* Mobile */}

              <div className="booking-field">
                <label>
                  Mobile Number
                </label>

                <input
                  type="tel"
                  className="form-control"
                  value={formData.mobile}
                  readOnly
                />
              </div>

              {/* Address */}

              <div className="booking-field booking-field-full">
                <label>
                  Service Address <span>*</span>
                </label>

                <textarea
                  name="address"
                  className="form-control"
                  rows="2"
                  placeholder="Enter your complete service address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  minLength="10"
                />
              </div>

              {/* Date */}

              <div className="booking-field">
                <label>
                  Booking Date <span>*</span>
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

              {/* Time */}

              <div className="booking-field">
                <label>
                  Booking Time <span>*</span>
                </label>

                  <input
  type="text"
  name="bookingTime"
  placeholder="HH : MM"
  value={formData.bookingTime}
  onChange={handleChange}
  onFocus={(e) => {
    e.target.type = "time"
  }}
  onBlur={(e) => {
    if (!e.target.value) e.target.type = "text"
  }}
  required
/>
               
              </div>

              {/* Requirements */}

              <div className="booking-field booking-field-full">
                <label>
                  Additional Requirements
                  <small>(Optional)</small>
                </label>

                <textarea
                  name="requirements"
                  className="form-control"
                  rows="2"
                  placeholder="Briefly describe the work you need..."
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>

            </div>

            {/* Review */}

            <div className="booking-review-box">
              <i className="bi bi-clipboard-check"></i>

              <div>
                <strong>Ready to confirm?</strong>
                <p>
                  Check your address, date and time before submitting.
                </p>
              </div>
            </div>

            {/* Submit */}

            <button
              type="submit"
              className="booking-confirm-button"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Submitting...
                </>
              ) : (
                <>
                  <i className="bi bi-calendar-check me-2"></i>
                  Confirm Booking
                  <i className="bi bi-arrow-right ms-2"></i>
                </>
              )}
            </button>

          </form>
        </div>

      </div>
    </section>
  )
}

export default Booking
