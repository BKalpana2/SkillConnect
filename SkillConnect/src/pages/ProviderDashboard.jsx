import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API_URL from '../services/api'

function ProviderDashboard() {
  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [providers, setProviders] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      if (!loggedInUser?.id) {
        setError('Please login to access your dashboard.')
        return
      }

      const [providersResponse, bookingsResponse] = await Promise.all([
        fetch(`${API_URL}/providers`),
        fetch(`${API_URL}/bookings`)
      ])

      if (!providersResponse.ok || !bookingsResponse.ok) {
        throw new Error('Unable to fetch dashboard data.')
      }

      const providersData = await providersResponse.json()
      const bookingsData = await bookingsResponse.json()

      const myProviders = providersData.filter(
        provider =>
          String(provider.userId) === String(loggedInUser.id)
      )

      const myProviderIds = myProviders.map(provider =>
        String(provider.id)
      )

      const myBookings = bookingsData
        .filter(booking =>
          myProviderIds.includes(String(booking.providerId))
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )

      setProviders(myProviders)
      setBookings(myBookings)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const updateBookingStatus = async (bookingId, status) => {
    try {
      setUpdatingId(bookingId)

      const response = await fetch(
        `${API_URL}/bookings/${bookingId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        }
      )

      if (!response.ok) {
        throw new Error('Unable to update booking status.')
      }

      setBookings(previousBookings =>
        previousBookings.map(booking =>
          String(booking.id) === String(bookingId)
            ? { ...booking, status }
            : booking
        )
      )

    } catch (err) {
      alert(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingBookings = bookings.filter(
    booking => booking.status === 'Pending'
  ).length

  const confirmedBookings = bookings.filter(
    booking => booking.status === 'Confirmed'
  ).length

  const completedBookings = bookings.filter(
    booking => booking.status === 'Completed'
  ).length

  const cancelledBookings = bookings.filter(
    booking => booking.status === 'Cancelled'
  ).length

  const formatDate = date => {
    if (!date) return 'Not specified'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading Provider Dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    )
  }

  if (providers.length === 0) {
    return (
      <div className="container py-5 text-center">
        <i className="bi bi-person-workspace display-1 text-secondary"></i>

        <h3 className="mt-3">Professional Profile Not Found</h3>

        <p className="text-muted">
          You haven't registered as a professional yet.
        </p>

        <Link to="/add-professional" className="btn btn-primary">
          Register as Professional
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-5">

      {/* Dashboard Heading */}
      <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
        <div>
          <h2 className="fw-bold">Provider Dashboard</h2>
          <p className="text-muted mb-0">
            Welcome, {loggedInUser?.name}!
            Manage your professional services and bookings.
          </p>
        </div>

        <Link to="/add-professional" className="btn btn-primary mt-2">
          <i className="bi bi-plus-circle me-2"></i>
          Add Another Service
        </Link>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-5">

        <div className="col-md-3 col-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <i className="bi bi-calendar-check fs-3 text-primary"></i>
              <h3 className="fw-bold mt-2">{bookings.length}</h3>
              <p className="text-muted mb-0">Total Bookings</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <i className="bi bi-hourglass-split fs-3 text-warning"></i>
              <h3 className="fw-bold mt-2">{pendingBookings}</h3>
              <p className="text-muted mb-0">Pending</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <i className="bi bi-check-circle fs-3 text-success"></i>
              <h3 className="fw-bold mt-2">{confirmedBookings}</h3>
              <p className="text-muted mb-0">Confirmed</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <i className="bi bi-trophy fs-3 text-info"></i>
              <h3 className="fw-bold mt-2">{completedBookings}</h3>
              <p className="text-muted mb-0">Completed</p>
            </div>
          </div>
        </div>

      </div>

      {/* Professional Profiles */}
      <h4 className="fw-bold mb-3">My Professional Services</h4>

      <div className="row g-3 mb-5">
        {providers.map(provider => (
          <div className="col-md-6" key={provider.id}>
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="fw-bold">{provider.name}</h5>

                <span className="badge bg-primary mb-3">
                  {provider.category}
                </span>

                <p className="mb-1">
                  <i className="bi bi-geo-alt me-2"></i>
                  {provider.location}
                </p>

                <p className="mb-1">
                  <i className="bi bi-briefcase me-2"></i>
                  {provider.experience} years experience
                </p>

                <p className="mb-0">
                  <i className="bi bi-currency-rupee me-2"></i>
                  {provider.price} per service
                </p>

                <Link
                  to={`/provider/${provider.id}`}
                  className="btn btn-outline-primary btn-sm mt-3"
                >
                  View Profile
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Management */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Customer Bookings</h4>
        <span className="badge bg-secondary">
          {bookings.length} Bookings
        </span>
      </div>

      {bookings.length === 0 ? (
        <div className="alert alert-info">
          <i className="bi bi-info-circle me-2"></i>
          No customer bookings received yet.
        </div>
      ) : (
        <div className="row g-4">

          {bookings.map(booking => (

            <div className="col-lg-6" key={booking.id}>

              <div className="card shadow-sm border-0 h-100">

                <div className="card-body">

                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="fw-bold mb-1">
                        {booking.customerName}
                      </h5>

                      <small className="text-muted">
                        Booking ID: #{booking.id}
                      </small>
                    </div>

                    <span
                      className={`badge ${
                        booking.status === 'Pending'
                          ? 'bg-warning text-dark'
                          : booking.status === 'Confirmed'
                          ? 'bg-success'
                          : booking.status === 'Completed'
                          ? 'bg-primary'
                          : 'bg-danger'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <hr />

                  <p>
                    <i className="bi bi-person me-2"></i>
                    {booking.customerName}
                  </p>

                  <p>
                    <i className="bi bi-telephone me-2"></i>
                    {booking.mobile}
                  </p>

                  <p>
                    <i className="bi bi-geo-alt me-2"></i>
                    {booking.address}
                  </p>

                  <p>
                    <i className="bi bi-calendar me-2"></i>
                    {formatDate(booking.bookingDate)}
                  </p>

                  <p>
                    <i className="bi bi-clock me-2"></i>
                    {booking.bookingTime}
                  </p>

                  <p>
                    <i className="bi bi-tools me-2"></i>
                    {booking.category}
                  </p>

                  <p>
                    <i className="bi bi-currency-rupee me-2"></i>
                    ₹{booking.price}
                  </p>

                  <div className="bg-light rounded p-3 mb-3">
                    <strong>Customer Requirements:</strong>
                    <p className="mb-0 mt-1">
                      {booking.requirements || 'No additional requirements'}
                    </p>
                  </div>

                  {/* Booking Actions */}
                  {booking.status === 'Pending' && (
                    <div className="d-flex gap-2">

                      <button
                        className="btn btn-success flex-fill"
                        disabled={updatingId === booking.id}
                        onClick={() =>
                          updateBookingStatus(booking.id, 'Confirmed')
                        }
                      >
                        Confirm Booking
                      </button>

                      <button
                        className="btn btn-outline-danger flex-fill"
                        disabled={updatingId === booking.id}
                        onClick={() => {
                          if (window.confirm('Are you sure you want to reject this booking?')) {
                            updateBookingStatus(booking.id, 'Cancelled')
                          }
                        }}
                      >
                        Reject
                      </button>

                    </div>
                  )}

                  {booking.status === 'Confirmed' && (
                    <button
                      className="btn btn-primary w-100"
                      disabled={updatingId === booking.id}
                      onClick={() => {
                        if (window.confirm('Mark this booking as completed?')) {
                          updateBookingStatus(booking.id, 'Completed')
                        }
                      }}
                    >
                      Mark as Completed
                    </button>
                  )}

                  {booking.status === 'Completed' && (
                    <div className="alert alert-success mb-0">
                      <i className="bi bi-check-circle me-2"></i>
                      Service completed successfully.
                    </div>
                  )}

                  {booking.status === 'Cancelled' && (
                    <div className="alert alert-danger mb-0">
                      This booking was cancelled or rejected.
                    </div>
                  )}

                </div>
              </div>

            </div>

          ))}

        </div>
      )}

      {cancelledBookings > 0 && (
        <p className="text-muted mt-3">
          Cancelled bookings: {cancelledBookings}
        </p>
      )}

    </div>
  )
}

export default ProviderDashboard