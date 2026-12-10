import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function MyBookings() {

  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  // Fetch logged-in user's bookings
  const fetchBookings = async () => {

    if (!loggedInUser?.id) {
      setBookings([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {

      const response = await fetch(`${API_URL}/bookings`)

      if (!response.ok) {
        throw new Error('Unable to fetch bookings')
      }

      const data = await response.json()

      const userBookings = data.filter(booking =>
        String(booking.userId) === String(loggedInUser.id)
      )

      setBookings(
        userBookings.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      )

    } catch (error) {

      setError(error.message)

    } finally {

      setLoading(false)

    }

  }

  useEffect(() => {
    fetchBookings()
  }, [])

  // Status badge
  const getStatusBadge = (status) => {

    switch ((status || 'Pending').toLowerCase()) {

      case 'pending':
        return 'bg-warning text-dark'

      case 'confirmed':
        return 'bg-success'

      case 'completed':
        return 'bg-primary'

      case 'cancelled':
        return 'bg-danger'

      default:
        return 'bg-secondary'

    }

  }

  // Format date
  const formatDate = (date) => {

    if (!date) return 'Not available'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    )

  }

  // Cancel booking without deleting history
  const handleCancel = async (id) => {

    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmCancel) return

    setUpdatingId(id)

    try {

      const response = await fetch(
        `${API_URL}/bookings/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: 'Cancelled'
          })
        }
      )

      if (!response.ok) {
        throw new Error('Unable to cancel booking')
      }

      const updatedBooking = await response.json()

      setBookings(prevBookings =>
        prevBookings.map(booking =>
          String(booking.id) === String(id)
            ? updatedBooking
            : booking
        )
      )

    } catch (error) {

      alert(error.message)

    } finally {

      setUpdatingId(null)

    }

  }

  return (

    <section className="container py-5">

      {/* Page Heading */}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-5">

        <div>

          <span className="text-primary fw-bold">
            BOOKING HISTORY
          </span>

          <h2 className="fw-bold mt-2">
            My Bookings
          </h2>

          <p className="text-secondary mb-0">
            View and manage your service bookings.
          </p>

        </div>

        <button
          className="btn btn-outline-primary mt-3 mt-md-0"
          onClick={fetchBookings}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Refresh
        </button>

      </div>

      {/* Login Check */}

      {!loggedInUser?.id && (

        <div className="text-center py-5">

          <i className="bi bi-person-lock display-1 text-secondary"></i>

          <h4 className="fw-bold mt-3">
            Login Required
          </h4>

          <p className="text-secondary">
            Please login to view your bookings.
          </p>

          <button
            className="btn btn-primary"
            onClick={() => navigate('/login')}
          >
            Login Now
          </button>

        </div>

      )}

      {/* Booking Count */}

      {loggedInUser?.id && !loading && !error && (

        <div className="card border-0 shadow-sm mb-4">

          <div className="card-body d-flex justify-content-between align-items-center">

            <div>

              <p className="text-secondary mb-1">
                Total Bookings
              </p>

              <h3 className="fw-bold mb-0">
                {bookings.length}
              </h3>

            </div>

            <div className="feature-icon">
              <i className="bi bi-calendar-check"></i>
            </div>

          </div>

        </div>

      )}

      {/* Loading */}

      {loggedInUser?.id && loading && (

        <div className="text-center py-5">

          <div className="spinner-border text-primary"></div>

          <p className="mt-3">
            Loading bookings...
          </p>

        </div>

      )}

      {/* Error */}

      {!loading && error && (

        <div className="alert alert-danger text-center">

          <i className="bi bi-exclamation-triangle me-2"></i>

          {error}

          <div>

            <button
              className="btn btn-outline-danger mt-3"
              onClick={fetchBookings}
            >
              Try Again
            </button>

          </div>

        </div>

      )}

      {/* Empty State */}

      {!loading &&
        !error &&
        loggedInUser?.id &&
        bookings.length === 0 && (

          <div className="text-center py-5">

            <i className="bi bi-calendar-x display-1 text-secondary"></i>

            <h4 className="fw-bold mt-3">
              No Bookings Yet
            </h4>

            <p className="text-secondary">
              You haven't booked any services yet.
            </p>

            <button
              className="btn btn-primary mt-2"
              onClick={() => navigate('/')}
            >
              Explore Services
            </button>

          </div>

        )}

      {/* Booking Cards */}

      {!loading && !error && bookings.length > 0 && (

        <div className="row g-4">

          {bookings.map(booking => {

            const currentStatus = (
              booking.status || 'Pending'
            ).toLowerCase()

            const canCancel = [
              'pending',
              'confirmed'
            ].includes(currentStatus)

            return (

              <div className="col-lg-6" key={booking.id}>

                <div className="card border-0 shadow-sm rounded-4 h-100">

                  <div className="card-body p-4">

                    {/* Professional Information */}

                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">

                      <div>

                        <h5 className="fw-bold mb-1">
                          {booking.providerName}
                        </h5>

                        <span className="text-primary fw-semibold">
                          {booking.category}
                        </span>

                      </div>

                      <span className={`badge ${getStatusBadge(booking.status)} px-3 py-2`}>
                        {booking.status || 'Pending'}
                      </span>

                    </div>

                    <hr />

                    {/* Customer Information */}

                    <h6 className="fw-bold mb-3">
                      Customer Information
                    </h6>

                    <p>
                      <i className="bi bi-person me-2 text-primary"></i>
                      {booking.customerName}
                    </p>

                    <p>
                      <i className="bi bi-telephone me-2 text-primary"></i>
                      {booking.mobile}
                    </p>

                    <p>
                      <i className="bi bi-geo-alt me-2 text-primary"></i>
                      {booking.address}
                    </p>

                    <hr />

                    {/* Booking Schedule */}

                    <h6 className="fw-bold mb-3">
                      Booking Schedule
                    </h6>

                    <div className="row">

                      <div className="col-6">

                        <p className="text-secondary small mb-1">
                          Date
                        </p>

                        <p className="fw-semibold">
                          <i className="bi bi-calendar text-primary me-2"></i>
                          {formatDate(booking.bookingDate)}
                        </p>

                      </div>

                      <div className="col-6">

                        <p className="text-secondary small mb-1">
                          Time
                        </p>

                        <p className="fw-semibold">
                          <i className="bi bi-clock text-primary me-2"></i>
                          {booking.bookingTime}
                        </p>

                      </div>

                    </div>

                    {/* Additional Requirements */}

                    {booking.requirements && (

                      <div className="bg-light rounded-3 p-3 mb-3">

                        <h6 className="fw-bold">
                          Additional Requirements
                        </h6>

                        <p className="text-secondary mb-0">
                          {booking.requirements}
                        </p>

                      </div>

                    )}

                    <hr />

                    {/* Price and Booking ID */}

                    <div className="d-flex justify-content-between align-items-center">

                      <div>

                        <p className="text-secondary small mb-1">
                          Service Price
                        </p>

                        <h4 className="fw-bold text-primary mb-0">
                          ₹{booking.price}
                        </h4>

                      </div>

                      <div className="text-end">

                        <p className="text-secondary small mb-1">
                          Booking ID
                        </p>

                        <span className="fw-semibold">
                          #{booking.id}
                        </span>

                      </div>

                    </div>

                    {/* Booking Status Messages */}

                    {currentStatus === 'pending' && (

                      <div className="alert alert-warning mt-4 mb-0">
                        <i className="bi bi-hourglass-split me-2"></i>
                        Waiting for professional confirmation.
                      </div>

                    )}

                    {currentStatus === 'confirmed' && (

                      <div className="alert alert-success mt-4 mb-0">
                        <i className="bi bi-check-circle me-2"></i>
                        Your booking has been confirmed.
                      </div>

                    )}

                    {currentStatus === 'completed' && (

                      <div className="alert alert-primary mt-4 mb-0">
                        <i className="bi bi-check-circle-fill me-2"></i>
                        Service successfully completed.
                      </div>

                    )}

                    {currentStatus === 'cancelled' && (

                      <div className="alert alert-danger mt-4 mb-0">
                        <i className="bi bi-x-circle me-2"></i>
                        This booking has been cancelled.
                      </div>

                    )}

                    {/* Cancel Booking */}

                    {canCancel && (

                      <button
                        className="btn btn-outline-danger w-100 mt-3"
                        onClick={() => handleCancel(booking.id)}
                        disabled={updatingId === booking.id}
                      >

                        {updatingId === booking.id ? (

                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Cancelling...
                          </>

                        ) : (

                          <>
                            <i className="bi bi-x-circle me-2"></i>
                            Cancel Booking
                          </>

                        )}

                      </button>

                    )}

                  </div>

                </div>

              </div>

            )

          })}

        </div>

      )}

    </section>

  )

}

export default MyBookings