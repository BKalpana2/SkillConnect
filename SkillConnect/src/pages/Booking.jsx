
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
  const [savedBooking, setSavedBooking] = useState(null)

  const [formData, setFormData] = useState({
    customerName: '',
    mobile: '',
    address: '',
    bookingDate: '',
    bookingTime: '',
    requirements: ''
  })

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const today = new Date()

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  // Fetch professional details
  useEffect(() => {

    const fetchProvider = async () => {

      try {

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

  // Handle input changes
  const handleChange = (e) => {

    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })

  }

  // Submit booking
  const handleSubmit = async (e) => {

    e.preventDefault()

    setMessage('')

    if (
      localStorage.getItem('isLoggedIn') !== 'true' ||
      !loggedInUser ||
      !loggedInUser.id
    ) {

      setMessage('Please login before booking a service.')
      setMessageType('danger')
      return

    }

    if (formData.customerName.trim().length < 3) {

      setMessage('Customer name must contain at least 3 characters.')
      setMessageType('danger')
      return

    }

    if (!/^[6-9][0-9]{9}$/.test(formData.mobile.trim())) {

      setMessage('Enter a valid 10-digit mobile number.')
      setMessageType('danger')
      return

    }

    if (formData.address.trim().length < 10) {

      setMessage('Address must contain at least 10 characters.')
      setMessageType('danger')
      return

    }

    if (!formData.bookingDate || formData.bookingDate < minDate) {

      setMessage('Please select a valid booking date.')
      setMessageType('danger')
      return

    }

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

      const savedData = await response.json()

      setSavedBooking(savedData)
      setSuccess(true)

    } catch (err) {

      setMessage(err.message || 'Something went wrong.')
      setMessageType('danger')

    } finally {

      setSubmitting(false)

    }

  }

  // Loading
  if (loading) {

    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading booking details...</p>
      </div>
    )

  }

  // Error
  if (error) {

    return (
      <div className="container text-center py-5">
        <i className="bi bi-exclamation-circle text-danger display-3"></i>
        <h3 className="fw-bold mt-3">{error}</h3>
        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    )

  }

  // Success
  if (success) {

    return (

      <section className="py-5 bg-light">

        <div className="container">

          <div className="row justify-content-center">

            <div className="col-lg-7">

              <div className="card border-0 shadow-sm rounded-4 text-center p-4 p-md-5">

                <i className="bi bi-check-circle-fill text-success display-1"></i>

                <h2 className="fw-bold mt-4">
                  Booking Successful!
                </h2>

                <p className="text-secondary">
                  Your service request has been submitted successfully.
                </p>

                <div className="bg-light rounded-3 p-4 text-start my-4">

                  <h5 className="fw-bold mb-3">
                    Booking Summary
                  </h5>

                  <p>
                    <strong>Booking ID:</strong> {savedBooking?.id}
                  </p>

                  <p>
                    <strong>Professional:</strong> {provider.name}
                  </p>

                  <p>
                    <strong>Service:</strong> {provider.category}
                  </p>

                  <p>
                    <strong>Date:</strong> {formData.bookingDate}
                  </p>

                  <p>
                    <strong>Time:</strong> {formData.bookingTime}
                  </p>

                  <p>
                    <strong>Amount:</strong> ₹{provider.price}
                  </p>

                  <p className="mb-0">
                    <strong>Status:</strong>{' '}
                    <span className="badge bg-warning text-dark">
                      Pending
                    </span>
                  </p>

                </div>

                <div className="d-flex flex-wrap justify-content-center gap-3">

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

            </div>

          </div>

        </div>

      </section>

    )

  }

  return (

    <section className="py-5 bg-light">

      <div className="container">

        {/* Page Heading */}

        <div className="text-center mb-5">

          <span className="badge bg-primary-subtle text-primary px-3 py-2">
            <i className="bi bi-calendar-check me-2"></i>
            BOOK YOUR SERVICE
          </span>

          <h2 className="fw-bold mt-3">
            Complete Your Booking
          </h2>

          <p className="text-secondary">
            Provide your details to schedule your home service.
          </p>

        </div>

        <div className="row justify-content-center g-4">

          {/* Left Booking Summary */}

          <div className="col-lg-4">

            <div className="card border-0 shadow-sm rounded-4">

              <div className="card-body p-4">

                <h5 className="fw-bold mb-4">
                  Booking Summary
                </h5>

                <div className="text-center">

                  <div className="provider-avatar mx-auto">
                    <i className="bi bi-person-fill"></i>
                  </div>

                  <h5 className="fw-bold mt-3 mb-1">
                    {provider.name}
                  </h5>

                  <span className="badge bg-primary-subtle text-primary">
                    {provider.category}
                  </span>

                </div>

                <hr className="my-4" />

                <div className="d-flex justify-content-between mb-3">

                  <span className="text-secondary">
                    Experience
                  </span>

                  <strong>
                    {provider.experience} Years
                  </strong>

                </div>

                <div className="d-flex justify-content-between mb-3">

                  <span className="text-secondary">
                    Rating
                  </span>

                  <strong>
                    <i className="bi bi-star-fill text-warning me-1"></i>
                    {provider.rating}
                  </strong>

                </div>

                <div className="d-flex justify-content-between mb-3">

                  <span className="text-secondary">
                    Location
                  </span>

                  <strong>
                    {provider.location}
                  </strong>

                </div>

                <hr />

                <div className="d-flex justify-content-between align-items-center">

                  <span className="fw-semibold">
                    Total Service Price
                  </span>

                  <h4 className="fw-bold text-primary mb-0">
                    ₹{provider.price}
                  </h4>

                </div>

                <small className="text-secondary">
                  Final charges may vary depending on the work required.
                </small>

              </div>

            </div>

            <div className="alert alert-primary mt-4 border-0 rounded-3">

              <i className="bi bi-shield-check me-2"></i>

              Your booking details will be saved securely in the system.

            </div>

          </div>

          {/* Right Booking Form */}

          <div className="col-lg-8">

            <div className="card border-0 shadow-sm rounded-4">

              <div className="card-body p-4 p-md-5">

                <h4 className="fw-bold mb-2">
                  Customer Information
                </h4>

                <p className="text-secondary small mb-4">
                  Enter your contact and service details.
                </p>

                {message && (
                  <div className={`alert alert-${messageType}`}>
                    {message}
                  </div>
                )}

                <form onSubmit={handleSubmit}>

                  {/* Customer Name */}

                  <div className="mb-4">

                    <label className="form-label fw-semibold">
                      Full Name
                    </label>

                    <div className="input-group">

                      <span className="input-group-text bg-light">
                        <i className="bi bi-person text-primary"></i>
                      </span>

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

                  </div>

                  {/* Mobile */}

                  <div className="mb-4">

                    <label className="form-label fw-semibold">
                      Mobile Number
                    </label>

                    <div className="input-group">

                      <span className="input-group-text bg-light">
                        <i className="bi bi-telephone text-primary"></i>
                      </span>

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

                    </div>

                    <small className="text-secondary">
                      Enter a 10-digit number starting with 6–9.
                    </small>

                  </div>

                  {/* Address */}

                  <div className="mb-4">

                    <label className="form-label fw-semibold">
                      Service Address
                    </label>

                    <div className="input-group">

                      <span className="input-group-text bg-light">
                        <i className="bi bi-geo-alt text-primary"></i>
                      </span>

                      <textarea
                        name="address"
                        className="form-control"
                        rows="3"
                        placeholder="Enter your complete service address"
                        value={formData.address}
                        onChange={handleChange}
                        minLength="10"
                        required
                      ></textarea>

                    </div>

                  </div>

                  {/* Date and Time */}

                  <div className="row">

                    <div className="col-md-6 mb-4">

                      <label className="form-label fw-semibold">
                        Booking Date
                      </label>

                      <div className="input-group">

                        <span className="input-group-text bg-light">
                          <i className="bi bi-calendar text-primary"></i>
                        </span>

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

                    </div>

                    <div className="col-md-6 mb-4">

                      <label className="form-label fw-semibold">
                        Booking Time
                      </label>

                      <div className="input-group">

                        <span className="input-group-text bg-light">
                          <i className="bi bi-clock text-primary"></i>
                        </span>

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

                  </div>

                  {/* Requirements */}

                  <div className="mb-4">

                    <label className="form-label fw-semibold">
                      Additional Requirements
                    </label>

                    <textarea
                      name="requirements"
                      className="form-control"
                      rows="4"
                      placeholder="Describe the work you need..."
                      value={formData.requirements}
                      onChange={handleChange}
                    ></textarea>

                  </div>

                  {/* Submit */}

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

                  <p className="text-secondary text-center small mt-3 mb-0">
                    Please review your information before confirming.
                  </p>

                </form>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  )

}
export default Booking
