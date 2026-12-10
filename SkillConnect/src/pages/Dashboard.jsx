
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API_URL from '../services/api'

function Dashboard() {

  // Get logged-in user information
  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [bookings, setBookings] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')

  // Fetch dashboard data
  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        if (refreshKey === 0) {
          setLoading(true)
        }

        setError('')

        const [bookingResponse, providerResponse] = await Promise.all([
          fetch(`${API_URL}/bookings`),
          fetch(`${API_URL}/providers`)
        ])

        if (!bookingResponse.ok || !providerResponse.ok) {
          throw new Error('Unable to load dashboard data')
        }

        const bookingData = await bookingResponse.json()
        const providerData = await providerResponse.json()

        // Filter bookings belonging to the logged-in user
        const userBookings = bookingData.filter(
          booking =>
            String(booking.userId) === String(loggedInUser?.id)
        )

        setBookings(userBookings)
        setProviders(providerData)

      } catch (error) {

        setError(error.message)

      } finally {

        setLoading(false)
        setRefreshing(false)

      }

    }

    fetchDashboardData()

  }, [refreshKey])

  // Refresh dashboard
  const handleRefresh = () => {
    setRefreshing(true)
    setRefreshKey(previous => previous + 1)
  }

  // Calculate booking statistics
  const pendingBookings = bookings.filter(
    booking => (booking.status || 'Pending').toLowerCase() === 'pending'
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

  // Dashboard statistics
  const statistics = [
    {
      title: 'Total Bookings',
      count: bookings.length,
      icon: 'bi-calendar-check',
      color: 'primary',
      description: 'Your service bookings'
    },
    {
      title: 'Pending Bookings',
      count: pendingBookings,
      icon: 'bi-clock-history',
      color: 'warning',
      description: 'Awaiting confirmation'
    },
    {
      title: 'Confirmed Bookings',
      count: confirmedBookings,
      icon: 'bi-check-circle',
      color: 'success',
      description: 'Successfully confirmed'
    },
    {
      title: 'Completed Bookings',
      count: completedBookings,
      icon: 'bi-check2-all',
      color: 'info',
      description: 'Services completed'
    }
  ]

  // Status badge colors
  const getStatusClass = (status) => {

    const currentStatus = (status || 'Pending').toLowerCase()

    switch (currentStatus) {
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

  // Loading state
  if (loading) {
    return (
      <div className="container text-center py-5 my-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="text-secondary mt-3">Loading dashboard...</p>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger rounded-4 p-4">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}

          <button
            className="btn btn-outline-danger btn-sm ms-3"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (

    <section className="container py-5">

      {/* Welcome Section */}

      <div
        className="rounded-4 p-4 p-md-5 mb-5 text-white shadow"
        style={{
          background: 'linear-gradient(120deg, #173b8f, #4361ee, #7057d9)'
        }}
      >

        <div className="row align-items-center">

          <div className="col-md-8">

            <span className="badge bg-white bg-opacity-25 text-white px-3 py-2 mb-3">
              <i className="bi bi-grid-fill me-2"></i>
              SKILLCONNECT OVERVIEW
            </span>

            <h2 className="fw-bold display-6 mb-3">
              Welcome back, {loggedInUser?.name || 'User'}! 👋
            </h2>

            <p className="mb-2 text-white-50 fs-6">
              Manage your home services, track bookings, and monitor
              your professional network in one place.
            </p>

            <p className="mb-4 text-white fw-semibold">
              <i className="bi bi-envelope me-2"></i>
              {loggedInUser?.email}
            </p>

            <Link to="/services" className="btn btn-light text-primary fw-semibold px-4 py-2 rounded-pill">
              Explore Services
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>

          </div>

          <div className="col-md-4 text-center d-none d-md-block">

            <i
              className="bi bi-speedometer2"
              style={{
                fontSize: '120px',
                opacity: '0.8'
              }}
            ></i>

          </div>

        </div>

      </div>

      {/* Dashboard Heading and Refresh Button */}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">

        <div>
          <h3 className="fw-bold mb-1">
            Dashboard Overview
          </h3>

          <p className="text-secondary mb-0">
            Here's what's happening with your bookings.
          </p>
        </div>

        <div className="d-flex align-items-center gap-3 mt-3 mt-md-0">

          <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2">
            <i className="bi bi-circle-fill me-2" style={{ fontSize: '8px' }}></i>
            Platform Active
          </span>

          <button
            className="btn btn-outline-primary rounded-pill px-3"
            onClick={handleRefresh}
            disabled={refreshing}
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

      {/* Statistics Cards */}

      <div className="row g-4 mb-5">

        {statistics.map((item, index) => (

          <div className="col-sm-6 col-xl-3" key={index}>

            <div className="card border-0 shadow-sm rounded-4 h-100">

              <div className="card-body p-4">

                <div className="d-flex justify-content-between align-items-center mb-3">

                  <div className={`bg-${item.color} bg-opacity-10 rounded-4 p-3`}>
                    <i className={`bi ${item.icon} fs-3 text-${item.color}`}></i>
                  </div>

                  <i className="bi bi-three-dots fs-4 text-secondary"></i>

                </div>

                <h2 className="fw-bold mb-1">
                  {item.count}
                </h2>

                <h6 className="fw-semibold mb-1">
                  {item.title}
                </h6>

                <p className="text-secondary small mb-0">
                  {item.description}
                </p>

              </div>

            </div>

          </div>

        ))}

      </div>

      {/* Platform Overview */}

      <h4 className="fw-bold mb-4">
        Platform Overview
      </h4>

      <div className="row g-4 mb-5">

        <div className="col-md-6">

          <div className="card border-0 shadow-sm rounded-4 h-100">

            <div className="card-body p-4">

              <div className="d-flex align-items-center gap-3">

                <div className="bg-primary bg-opacity-10 rounded-4 p-3">
                  <i className="bi bi-people-fill fs-2 text-primary"></i>
                </div>

                <div>
                  <p className="text-secondary mb-1">
                    Registered Professionals
                  </p>

                  <h3 className="fw-bold mb-0">
                    {providers.length}
                  </h3>
                </div>

              </div>

              <div className="mt-3">
                <Link to="/services" className="text-primary text-decoration-none fw-semibold small">
                  View Professionals
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>
              </div>

            </div>

          </div>

        </div>

        <div className="col-md-6">

          <div className="card border-0 shadow-sm rounded-4 h-100">

            <div className="card-body p-4">

              <div className="d-flex align-items-center gap-3">

                <div className="bg-danger bg-opacity-10 rounded-4 p-3">
                  <i className="bi bi-x-circle-fill fs-2 text-danger"></i>
                </div>

                <div>
                  <p className="text-secondary mb-1">
                    Cancelled Bookings
                  </p>

                  <h3 className="fw-bold mb-0">
                    {cancelledBookings}
                  </h3>
                </div>

              </div>

              <div className="mt-3">
                <Link to="/bookings" className="text-danger text-decoration-none fw-semibold small">
                  View Bookings
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Recent Bookings */}

      <div className="card border-0 shadow-sm rounded-4 mb-5">

        <div className="card-body p-3 p-md-4">

          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">

            <div>
              <h4 className="fw-bold mb-1">
                Recent Bookings
              </h4>

              <p className="text-secondary small mb-0">
                Your latest service requests
              </p>
            </div>

            <Link to="/bookings" className="btn btn-outline-primary rounded-pill px-4 btn-sm mt-3 mt-md-0">
              View All
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>

          </div>

          {bookings.length === 0 ? (

            <div className="text-center py-5">

              <div className="bg-light rounded-circle d-inline-flex p-4 mb-3">
                <i className="bi bi-calendar-x display-5 text-secondary"></i>
              </div>

              <h5 className="fw-bold">
                No Bookings Yet
              </h5>

              <p className="text-secondary mb-0">
                Your service bookings will appear here.
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table align-middle">

                <thead>
                  <tr className="table-light">
                    <th className="py-3">Customer</th>
                    <th>Professional</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {[...bookings].reverse().slice(0, 5).map(booking => (

                    <tr key={booking.id}>

                      <td className="fw-semibold py-3">
                        <i className="bi bi-person-circle text-primary me-2"></i>
                        {booking.customerName || 'N/A'}
                      </td>

                      <td>
                        {booking.providerName || 'N/A'}
                      </td>

                      <td>
                        <span className="badge bg-light text-dark border px-3 py-2">
                          {booking.category || 'N/A'}
                        </span>
                      </td>

                      <td>
                        {booking.bookingDate || 'N/A'}
                      </td>

                      <td>
                        <span className={`badge rounded-pill px-3 py-2 ${getStatusClass(booking.status)}`}>
                          {booking.status || 'Pending'}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

      {/* Quick Actions */}

      <div className="mb-4">

        <h4 className="fw-bold mb-1">
          Quick Actions
        </h4>

        <p className="text-secondary mb-4">
          Quickly access the important features of SkillConnect.
        </p>

        <div className="row g-3">

          <div className="col-md-4">

            <Link
              to="/services"
              className="card border-0 shadow-sm rounded-4 text-decoration-none h-100"
            >

              <div className="card-body p-4">

                <div className="bg-primary bg-opacity-10 rounded-3 d-inline-flex p-3 mb-3">
                  <i className="bi bi-search fs-3 text-primary"></i>
                </div>

                <h5 className="fw-bold text-dark">
                  Explore Services
                </h5>

                <p className="text-secondary small mb-0">
                  Find skilled professionals for your home services.
                </p>

                <div className="text-primary fw-semibold mt-3">
                  Explore Now
                  <i className="bi bi-arrow-right ms-2"></i>
                </div>

              </div>

            </Link>

          </div>

          <div className="col-md-4">

            <Link
              to="/add-professional"
              className="card border-0 shadow-sm rounded-4 text-decoration-none h-100"
            >

              <div className="card-body p-4">

                <div className="bg-success bg-opacity-10 rounded-3 d-inline-flex p-3 mb-3">
                  <i className="bi bi-person-plus fs-3 text-success"></i>
                </div>

                <h5 className="fw-bold text-dark">
                  Add Professional
                </h5>

                <p className="text-secondary small mb-0">
                  Register a new service professional on the platform.
                </p>

                <div className="text-success fw-semibold mt-3">
                  Add Now
                  <i className="bi bi-arrow-right ms-2"></i>
                </div>

              </div>

            </Link>

          </div>

          <div className="col-md-4">

            <Link
              to="/bookings"
              className="card border-0 shadow-sm rounded-4 text-decoration-none h-100"
            >

              <div className="card-body p-4">

                <div className="bg-warning bg-opacity-10 rounded-3 d-inline-flex p-3 mb-3">
                  <i className="bi bi-calendar-check fs-3 text-warning"></i>
                </div>

                <h5 className="fw-bold text-dark">
                  Manage Bookings
                </h5>

                <p className="text-secondary small mb-0">
                  Track and manage your service bookings.
                </p>

                <div className="text-warning fw-semibold mt-3">
                  Manage Now
                  <i className="bi bi-arrow-right ms-2"></i>
                </div>

              </div>

            </Link>

          </div>

        </div>

      </div>

    </section>

  )

}

export default Dashboard