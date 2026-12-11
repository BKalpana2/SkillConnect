import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function MyBookings() {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  // Fetch logged-in customer's bookings
  const fetchBookings = async () => {
    if (!loggedInUser?.id) {
      setBookings([])
      setLoading(false)
      return
    }

    setLoading(true)
    setRefreshing(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/bookings`)

      if (!response.ok) {
        throw new Error('Unable to fetch bookings.')
      }

      const data = await response.json()

      const userBookings = data
        .filter(
          booking =>
            String(booking.userId) === String(loggedInUser.id)
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        )

      setBookings(userBookings)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  // Status badge styling
  const getStatusBadge = status => {
    switch ((status || 'Pending').toLowerCase()) {
      case 'pending':
        return 'bg-warning-subtle text-warning-emphasis'

      case 'confirmed':
        return 'bg-success-subtle text-success-emphasis'

      case 'completed':
        return 'bg-primary-subtle text-primary'

      case 'cancelled':
        return 'bg-danger-subtle text-danger'

      default:
        return 'bg-secondary-subtle text-secondary'
    }
  }

  // Status icon
  const getStatusIcon = status => {
    switch ((status || 'Pending').toLowerCase()) {
      case 'pending':
        return 'bi-clock-history'

      case 'confirmed':
        return 'bi-check-circle-fill'

      case 'completed':
        return 'bi-check2-all'

      case 'cancelled':
        return 'bi-x-circle-fill'

      default:
        return 'bi-info-circle'
    }
  }

  // Format date
  const formatDate = date => {
    if (!date) return 'Not available'

    const parsedDate = new Date(`${date}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  // Cancel booking without deleting history
  const handleCancel = async id => {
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
        throw new Error('Unable to cancel booking.')
      }

      const updatedBooking = await response.json()

      setBookings(previousBookings =>
        previousBookings.map(booking =>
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

  // Booking statistics
  const totalBookings = bookings.length

  const pendingBookings = bookings.filter(
    booking =>
      (booking.status || 'Pending').toLowerCase() === 'pending'
  ).length

  const confirmedBookings = bookings.filter(
    booking => booking.status?.toLowerCase() === 'confirmed'
  ).length

  const completedBookings = bookings.filter(
    booking => booking.status?.toLowerCase() === 'completed'
  ).length

  const cancelledBookings = bookings.filter(
    booking => booking.status?.toLowerCase() === 'cancelled'
  ).length

  const statistics = [
    {
      title: 'Total Bookings',
      count: totalBookings,
      icon: 'bi-calendar-check',
      color: '#3156c9'
    },
    {
      title: 'Pending',
      count: pendingBookings,
      icon: 'bi-clock-history',
      color: '#b7791f'
    },
    {
      title: 'Confirmed',
      count: confirmedBookings,
      icon: 'bi-check-circle',
      color: '#16845b'
    },
    {
      title: 'Completed',
      count: completedBookings,
      icon: 'bi-check2-all',
      color: '#087e9b'
    }
  ]

  // Login check
  if (!loggedInUser?.id) {
    return (
      <main className="container py-5 text-center">
        <div className="booking-panel p-5">
          <i
            className="bi bi-person-lock display-1 text-primary"
            aria-hidden="true"
          ></i>

          <h1 className="h3 fw-bold mt-4">
            Login Required
          </h1>

          <p className="text-secondary">
            Please login to view your bookings.
          </p>

          <button
            className="btn btn-primary rounded-pill px-4 py-3"
            onClick={() => navigate('/login')}
          >
            Login Now
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="my-bookings-page py-4 py-lg-5">

      <style>{`
        .my-bookings-page {
          min-height: 70vh;
          background: #f5f7fc;
        }

        .booking-container {
          max-width: 1240px;
        }

        .booking-hero {
          background: linear-gradient(
            120deg,
            #142b66,
            #3156c9,
            #7356c8
          );
          border-radius: 24px;
        }

        .booking-panel {
          background: white;
          border: 1px solid #e9edf5;
          border-radius: 22px;
          box-shadow: 0 8px 28px rgba(27,45,88,.07);
        }

        .booking-stat {
          background: white;
          border: 1px solid #e9edf5;
          border-radius: 20px;
          transition: transform .2s ease,
                      box-shadow .2s ease;
        }

        .booking-stat:hover,
        .booking-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(27,45,88,.12);
        }

        .booking-card {
          border: 1px solid #e9edf5;
          border-radius: 22px;
          transition: transform .2s ease,
                      box-shadow .2s ease;
        }

        .booking-icon {
          width: 48px;
          height: 48px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 15px;
          background: #eaf0ff;
          color: #3156c9;
          font-size: 23px;
        }

        .booking-action {
          min-height: 48px;
          font-weight: 600;
        }

        .my-bookings-page button:focus-visible,
        .my-bookings-page a:focus-visible {
          outline: 3px solid #f0ad4e;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          .booking-stat,
          .booking-card {
            transition: none;
          }
        }
      `}</style>

      <div className="container booking-container">

        {/* Page Header */}

        <section
          className="booking-hero text-white shadow p-4 p-lg-5 mb-4"
          aria-labelledby="bookings-heading"
        >
          <div className="row align-items-center">

            <div className="col-lg-8">

              <span className="badge bg-white bg-opacity-25 text-white rounded-pill px-3 py-2 mb-3">
                CUSTOMER BOOKING HISTORY
              </span>

              <h1
                id="bookings-heading"
                className="display-6 fw-bold mb-3"
              >
                My Bookings
              </h1>

              <p className="fs-5 text-white-50 mb-4">
                Manage your home service requests and track
                your booking progress.
              </p>

              <button
                className="btn btn-light text-primary rounded-pill px-4 py-3 booking-action"
                onClick={() => navigate('/services')}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Book a New Service
              </button>

            </div>

            <div className="col-lg-4 text-center d-none d-lg-block">
              <i
                className="bi bi-calendar2-check-fill"
                style={{
                  fontSize: '110px',
                  opacity: 0.85
                }}
                aria-hidden="true"
              ></i>
            </div>

          </div>
        </section>

        {/* Booking Statistics */}

        {!loading && !error && (

          <section
            className="row g-3 mb-4"
            aria-label="Booking statistics"
          >

            {statistics.map(item => (

              <div className="col-sm-6 col-xl-3" key={item.title}>

                <article className="booking-stat p-4 h-100">

                  <div className="d-flex justify-content-between align-items-center mb-3">

                    <div
                      className="rounded-4 p-3"
                      style={{
                        background: `${item.color}15`
                      }}
                    >
                      <i
                        className={`bi ${item.icon} fs-3`}
                        style={{ color: item.color }}
                        aria-hidden="true"
                      ></i>
                    </div>

                    <span className="small text-secondary">
                      Your activity
                    </span>

                  </div>

                  <p className="display-6 fw-bold mb-1">
                    {item.count}
                  </p>

                  <h2 className="h6 fw-bold mb-0">
                    {item.title}
                  </h2>

                </article>

              </div>

            ))}

          </section>

        )}

        {/* Booking List Heading */}

        <div className="booking-panel p-3 p-md-4 mb-4">

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

            <div>

              <h2 className="h4 fw-bold mb-1">
                Your Service Requests
              </h2>

              <p className="text-secondary mb-0">
                View your booking details and current status.
              </p>

            </div>

            <button
              type="button"
              className="btn btn-outline-primary rounded-pill px-4 py-2 booking-action"
              onClick={fetchBookings}
              disabled={loading}
              aria-label="Refresh your bookings"
            >
              {refreshing ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Refreshing...
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Refresh
                </>
              )}
            </button>

          </div>

        </div>

        {/* Loading */}

        {loading && (

          <div
            className="booking-panel text-center p-5"
            role="status"
            aria-live="polite"
          >
            <div className="spinner-border text-primary">
              <span className="visually-hidden">
                Loading bookings
              </span>
            </div>

            <p className="text-secondary mt-3 mb-0">
              Loading your bookings...
            </p>

          </div>

        )}

        {/* Error */}

        {!loading && error && (

          <div className="alert alert-danger rounded-4 p-4" role="alert">

            <i className="bi bi-exclamation-triangle-fill me-2"></i>

            {error}

            <div className="mt-3">

              <button
                className="btn btn-outline-danger rounded-pill px-4"
                onClick={fetchBookings}
              >
                Try Again
              </button>

            </div>

          </div>

        )}

        {/* Empty State */}

        {!loading && !error && bookings.length === 0 && (

          <div className="booking-panel text-center p-5">

            <div className="booking-icon mx-auto mb-3">
              <i className="bi bi-calendar-x"></i>
            </div>

            <h2 className="h4 fw-bold">
              No Bookings Yet
            </h2>

            <p className="text-secondary mb-4">
              You haven't booked any services yet.
              Find a trusted professional to get started.
            </p>

            <button
              className="btn btn-primary rounded-pill px-4 py-3 booking-action"
              onClick={() => navigate('/services')}
            >
              <i className="bi bi-search me-2"></i>
              Explore Services
            </button>

          </div>

        )}

        {/* Booking Cards */}

        {!loading && !error && bookings.length > 0 && (

          <section
            className="row g-4"
            aria-label="Your bookings"
          >

            {bookings.map(booking => {

              const currentStatus = (
                booking.status || 'Pending'
              ).toLowerCase()

              const canCancel = [
                'pending',
                'confirmed'
              ].includes(currentStatus)

              return (

                <div
                  className="col-lg-6"
                  key={booking.id}
                >

                  <article className="booking-card bg-white shadow-sm h-100">

                    <div className="p-4">

                      {/* Professional */}

                      <div className="d-flex justify-content-between align-items-start gap-3">

                        <div className="d-flex align-items-center gap-3">

                          <div className="booking-icon flex-shrink-0">
                            <i className="bi bi-person-fill"></i>
                          </div>

                          <div>

                            <h3 className="h5 fw-bold mb-1">
                              {booking.providerName || 'Professional'}
                            </h3>

                            <span className="text-primary fw-semibold">
                              {booking.category || 'Service'}
                            </span>

                          </div>

                        </div>

                        <span
                          className={`badge rounded-pill px-3 py-2 ${getStatusBadge(booking.status)}`}
                          aria-label={`Booking status: ${booking.status || 'Pending'}`}
                        >
                          <i
                            className={`bi ${getStatusIcon(booking.status)} me-1`}
                            aria-hidden="true"
                          ></i>
                          {booking.status || 'Pending'}
                        </span>

                      </div>

                      <hr className="my-4" />

                      {/* Customer Information */}

                      <h4 className="h6 fw-bold mb-3">
                        <i className="bi bi-person-lines-fill text-primary me-2"></i>
                        Customer Information
                      </h4>

                      <div className="mb-3">

                        <p className="mb-2">
                          <i className="bi bi-person text-primary me-2"></i>
                          <strong>Name:</strong>{' '}
                          {booking.customerName || 'Not available'}
                        </p>

                        <p className="mb-2">
                          <i className="bi bi-telephone text-primary me-2"></i>
                          <strong>Mobile:</strong>{' '}
                          {booking.mobile || 'Not available'}
                        </p>

                        <p className="mb-0">
                          <i className="bi bi-geo-alt text-primary me-2"></i>
                          <strong>Address:</strong>{' '}
                          {booking.address || 'Not available'}
                        </p>

                      </div>

                      <hr className="my-4" />

                      {/* Schedule */}

                      <h4 className="h6 fw-bold mb-3">
                        <i className="bi bi-calendar-event text-primary me-2"></i>
                        Booking Schedule
                      </h4>

                      <div className="row g-3">

                        <div className="col-6">

                          <div className="bg-light rounded-4 p-3 h-100">

                            <p className="text-secondary small mb-2">
                              Date
                            </p>

                            <p className="fw-semibold mb-0">
                              <i className="bi bi-calendar text-primary me-2"></i>
                              {formatDate(booking.bookingDate)}
                            </p>

                          </div>

                        </div>

                        <div className="col-6">

                          <div className="bg-light rounded-4 p-3 h-100">

                            <p className="text-secondary small mb-2">
                              Time
                            </p>

                            <p className="fw-semibold mb-0">
                              <i className="bi bi-clock text-primary me-2"></i>
                              {booking.bookingTime || 'Not available'}
                            </p>

                          </div>

                        </div>

                      </div>

                      {/* Requirements */}

                      {booking.requirements && (

                        <div className="bg-light rounded-4 p-3 mt-3">

                          <h4 className="h6 fw-bold mb-2">
                            <i className="bi bi-chat-left-text text-primary me-2"></i>
                            Additional Requirements
                          </h4>

                          <p className="text-secondary mb-0">
                            {booking.requirements}
                          </p>

                        </div>

                      )}

                      <hr className="my-4" />

                      {/* Price */}

                      <div className="d-flex justify-content-between align-items-center">

                        <div>

                          <p className="text-secondary small mb-1">
                            Service Price
                          </p>

                          <h3 className="h4 fw-bold text-primary mb-0">
                            ₹{booking.price ?? 'Not available'}
                          </h3>

                        </div>

                        <div className="text-end">

                          <p className="text-secondary small mb-1">
                            Booking ID
                          </p>

                          <span className="fw-bold">
                            #{booking.id}
                          </span>

                        </div>

                      </div>

                      {/* Status Message */}

                      <div className="mt-4" aria-live="polite">

                        {currentStatus === 'pending' && (

                          <div className="alert alert-warning rounded-4 mb-0">

                            <i className="bi bi-hourglass-split me-2"></i>

                            Waiting for professional confirmation.

                          </div>

                        )}

                        {currentStatus === 'confirmed' && (

                          <div className="alert alert-success rounded-4 mb-0">

                            <i className="bi bi-check-circle-fill me-2"></i>

                            Your booking has been confirmed.

                          </div>

                        )}

                        {currentStatus === 'completed' && (

                          <div className="alert alert-primary rounded-4 mb-0">

                            <i className="bi bi-check-circle-fill me-2"></i>

                            Service successfully completed.

                          </div>

                        )}

                        {currentStatus === 'cancelled' && (

                          <div className="alert alert-danger rounded-4 mb-0">

                            <i className="bi bi-x-circle-fill me-2"></i>

                            This booking has been cancelled.

                          </div>

                        )}

                      </div>

                      {/* Cancel Booking */}

                      {canCancel && (

                        <button
                          type="button"
                          className="btn btn-outline-danger w-100 rounded-pill py-3 mt-3 booking-action"
                          onClick={() => handleCancel(booking.id)}
                          disabled={updatingId === booking.id}
                          aria-label={`Cancel booking ${booking.id} for ${booking.providerName || 'professional'}`}
                        >

                          {updatingId === booking.id ? (

                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Cancelling booking...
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

                  </article>

                </div>

              )

            })}

          </section>

        )}

        {/* Bottom Information */}

        {!loading && !error && bookings.length > 0 && (

          <div className="alert alert-primary border-0 rounded-4 p-4 mt-4">

            <div className="d-flex gap-3 align-items-start">

              <i className="bi bi-info-circle-fill fs-3"></i>

              <div>

                <h2 className="h6 fw-bold">
                  Booking Information
                </h2>

                <p className="small mb-0">
                  You have {totalBookings} total booking(s),
                  including {cancelledBookings} cancelled booking(s).
                  You can cancel pending or confirmed bookings.
                  Completed and cancelled bookings remain in your history.
                </p>

              </div>

            </div>

          </div>

        )}

      </div>

    </main>
  )
}

export default MyBookings