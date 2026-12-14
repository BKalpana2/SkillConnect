import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import API_URL from '../services/api'

function Dashboard() {
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [bookings, setBookings] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')
  const [showAllBookings, setShowAllBookings] = useState(false)

  const bookingsRef = useRef(null)

  // Get logged-in user
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem('loggedInUser'))
      setLoggedInUser(user)
    } catch {
      setLoggedInUser(null)
    }
  }, [])

  // Hide footer only on Dashboard
  useEffect(() => {
    document.body.classList.add('dashboard-view-active')

    return () => {
      document.body.classList.remove('dashboard-view-active')
    }
  }, [])

  // Fetch bookings and professionals
  useEffect(() => {
    if (!loggedInUser) {
      setLoading(false)
      return
    }

    const fetchDashboardData = async () => {
      try {
        setError('')
        setRefreshing(true)

        const [bookingResponse, providerResponse] = await Promise.all([
          fetch(`${API_URL}/bookings`),
          fetch(`${API_URL}/providers`)
        ])

        if (!bookingResponse.ok) {
          throw new Error('Unable to load bookings')
        }

        const bookingData = await bookingResponse.json()

        const providerData = providerResponse.ok
          ? await providerResponse.json()
          : []

        const userBookings = bookingData.filter(
          booking =>
            String(booking.userId) === String(loggedInUser.id)
        )

        setBookings(userBookings)
        setProviders(providerData)
      } catch (err) {
        setError('Unable to load dashboard information. Please try again.')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    }

    fetchDashboardData()
  }, [loggedInUser, refreshKey])

  const refreshDashboard = () => {
    setRefreshKey(prev => prev + 1)
  }

  // Sort bookings by latest first
  const sortedBookings = [...bookings].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.bookingDate || 0)
    const dateB = new Date(b.createdAt || b.bookingDate || 0)
    return dateB - dateA
  })

  const recentBookings = sortedBookings.slice(0, 3)

  const displayedBookings = showAllBookings
    ? sortedBookings
    : recentBookings

  // Statistics
  const totalBookings = bookings.length

  const pendingBookings = bookings.filter(
    booking => booking.status?.toLowerCase() === 'pending'
  ).length

  const confirmedBookings = bookings.filter(
    booking => booking.status?.toLowerCase() === 'confirmed'
  ).length

  const completedBookings = bookings.filter(
    booking => booking.status?.toLowerCase() === 'completed'
  ).length

  // Get provider details
  const getProvider = booking => {
    return providers.find(
      item => String(item.id) === String(booking.providerId)
    )
  }

  const getProviderName = booking => {
    const provider = getProvider(booking)

    return (
      booking.providerName ||
      provider?.name ||
      'Professional'
    )
  }

  const getProviderCategory = booking => {
    const provider = getProvider(booking)

    return (
      booking.category ||
      booking.service ||
      provider?.category ||
      'Home Service'
    )
  }

  const getProviderImage = booking => {
    const provider = getProvider(booking)

    return (
      booking.providerImage ||
      provider?.image ||
      provider?.profileImage ||
      provider?.photo ||
      ''
    )
  }

  const getStatusClass = status => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'status-confirmed'
      case 'completed':
        return 'status-completed'
      case 'cancelled':
        return 'status-cancelled'
      default:
        return 'status-pending'
    }
  }

  const statistics = [
    {
      title: 'Total Bookings',
      value: totalBookings,
      icon: 'bi-calendar-check-fill',
      color: 'blue',
      description: 'All your bookings'
    },
    {
      title: 'Pending',
      value: pendingBookings,
      icon: 'bi-clock-fill',
      color: 'orange',
      description: 'Awaiting confirmation'
    },
    {
      title: 'Confirmed',
      value: confirmedBookings,
      icon: 'bi-patch-check-fill',
      color: 'green',
      description: 'Ready to serve'
    },
    {
      title: 'Completed',
      value: completedBookings,
      icon: 'bi-check-circle-fill',
      color: 'purple',
      description: 'Successfully completed'
    }
  ]

  // Expand all bookings and scroll to the section
  const handleViewAll = () => {
    setShowAllBookings(true)

    setTimeout(() => {
      bookingsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  // Collapse bookings
  const handleShowLess = () => {
    setShowAllBookings(false)

    setTimeout(() => {
      bookingsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  if (loading) {
    return (
      <div className="sc-dashboard-loading">
        <div className="spinner-border text-primary"></div>
        <p>Preparing your dashboard...</p>
      </div>
    )
  }

  return (
    <div className="sc-dashboard-page">

     
<style>{`

/* Hide Footer on Dashboard */

body.dashboard-view-active footer,
body.dashboard-view-active .footer,
body.dashboard-view-active .sc-footer {
  display: none !important;
}

/* Dashboard Main */

.sc-dashboard-page {
  min-height: calc(100vh - 75px);
  padding: 28px 5% 40px;
  background: #ffffff;
  color: #172b4d;
}

.sc-dashboard-container {
  max-width: 1400px;
  margin: auto;
  display: flex;
  flex-direction: column;
  gap: 27px;
}

/* Welcome Hero */

.sc-dashboard-hero {
  position: relative;
  overflow: hidden;
  min-height: 190px;
  padding: 32px 40px;
  border-radius: 25px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(115deg, #075985, #0284c7, #38bdf8);
  box-shadow: 0 15px 35px rgba(2, 132, 199, 0.18);
  color: white;
}

.sc-dashboard-hero::before {
  content: '';
  position: absolute;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  border: 45px solid rgba(255,255,255,0.09);
  right: 13%;
  top: -175px;
}

.sc-dashboard-hero::after {
  content: '';
  position: absolute;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background: rgba(255,255,255,0.09);
  right: -35px;
  bottom: -115px;
}

.sc-dashboard-hero-content {
  position: relative;
  z-index: 2;
}

.sc-dashboard-tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(255,255,255,0.16);
  border: 1px solid rgba(255,255,255,0.2);
  padding: 7px 13px;
  border-radius: 30px;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.5px;
  margin-bottom: 14px;
}

.sc-dashboard-hero h2 {
  font-size: clamp(25px, 3vw, 36px);
  font-weight: 800;
  margin: 0 0 10px;
  color: white;
  letter-spacing: -0.7px;
}

.sc-dashboard-hero p {
  font-size: 14px;
  margin: 0;
  color: rgba(255,255,255,0.9);
}

.sc-dashboard-hero-button {
  position: relative;
  z-index: 3;
  background: white;
  color: #0369a1;
  padding: 14px 21px;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 750;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  transition: 0.25s;
  white-space: nowrap;
  box-shadow: 0 6px 18px rgba(0,0,0,0.10);
}

.sc-dashboard-hero-button:hover {
  background: #e0f2fe;
  color: #075985;
  transform: translateY(-3px);
}

/* Section Heading */

.sc-dashboard-section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 13px;
}

.sc-dashboard-section-title h4 {
  color: #102a43;
  font-weight: 800;
  font-size: 20px;
  margin: 0;
}

.sc-dashboard-section-title p {
  color: #8493a5;
  font-size: 12px;
  margin: 5px 0 0;
}

.sc-dashboard-refresh {
  border: 1px solid #bae6fd;
  color: #0284c7;
  background: white;
  border-radius: 10px;
  padding: 9px 14px;
  font-size: 12px;
  font-weight: 700;
  transition: 0.2s;
}

.sc-dashboard-refresh:hover {
  background: #0284c7;
  color: white;
}

/* Booking Overview Statistics */

.sc-dashboard-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
}

.sc-dashboard-stats .sc-stat-card {
  box-sizing: border-box;
  background: #ffffff;
  padding: 20px;
  border-radius: 17px;
  border: 2px solid #38c2f8f5 !important;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 5px 20px rgba(15, 45, 75, 0.07);
  transition: all 0.25s ease;
  min-width: 0;
}

.sc-dashboard-stats .sc-stat-card:hover {
  border: 2px solid #2002c7 !important;
  transform: translateY(-5px);
  box-shadow: 0 12px 28px rgba(2, 132, 199, 0.15);
}

.sc-stat-icon {
  width: 49px;
  height: 49px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  flex-shrink: 0;
}

.sc-stat-icon.blue {
  background: #e0f2fe;
  color: #0284c7;
}

.sc-stat-icon.orange {
  background: #fff7ed;
  color: #ea580c;
}

.sc-stat-icon.green {
  background: #dcfce7;
  color: #16a34a;
}

.sc-stat-icon.purple {
  background: #f3e8ff;
  color: #9333ea;
}

.sc-stat-info h3 {
  font-size: 26px;
  font-weight: 800;
  color: #102a43;
  margin: 0;
}

.sc-stat-info h6 {
  font-size: 12px;
  font-weight: 750;
  color: #334e68;
  margin: 3px 0;
}

.sc-stat-info small {
  font-size: 10px;
  color: #94a3b8;
}

/* Bookings Section */

.sc-dashboard-bookings-section {
  scroll-margin-top: 25px;
}

.sc-dashboard-bookings-panel {
  background: white;
  border: 1px solid #e8edf3;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 7px 25px rgba(15, 45, 75, 0.045);
}

.sc-dashboard-panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.sc-dashboard-panel-heading h5 {
  font-size: 18px;
  font-weight: 800;
  color: #102a43;
  margin: 0;
}

.sc-dashboard-panel-heading p {
  color: #94a3b8;
  font-size: 12px;
  margin: 5px 0 0;
}

.sc-dashboard-view-all {
  border: none;
  background: #e0f2fe;
  color: #0284c7;
  border-radius: 9px;
  padding: 9px 14px;
  font-size: 12px;
  font-weight: 750;
  transition: 0.2s;
}

.sc-dashboard-view-all:hover {
  background: #0284c7;
  color: white;
}

/* Professional Booking Cards */

.sc-booking-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.sc-booking-card {
  position: relative;
  background: #ffffff;
  border: 2px solid #38bdf8;
  border-radius: 20px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 5px 18px rgba(15, 45, 75, 0.08);
}

.sc-booking-card:hover {
  transform: translateY(-5px);
  border-color: #1902c7;
  box-shadow: 0 12px 28px rgba(2, 132, 199, 0.18);
}

/* Card Header */

.sc-booking-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 95px;
  background: linear-gradient(120deg, #e0f2fe, #bae6fd, #f0f9ff);
}

.sc-booking-card-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 18px 19px 18px;
  min-height: 50px;
}

.sc-booking-avatar {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: white;
  border: 4px solid white;
  outline: 2px solid #7dd3fc;
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 29px;
  flex-shrink: 0;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(2, 132, 199, 0.12);
}

.sc-booking-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sc-booking-professional-info {
  min-width: 0;
}

.sc-booking-professional-info h6 {
  font-size: 16px;
  color: #102a43;
  font-weight: 800;
  margin: 0 0 8px;
  overflow-wrap: anywhere;
}

.sc-booking-professional-info p {
  display: inline-flex;
  align-items: center;
  background: white;
  color: #0284c7;
  border: 1px solid #bae6fd;
  border-radius: 30px;
  padding: 5px 11px;
  font-size: 10px;
  font-weight: 750;
  margin: 0;
}

/* Booking Information */

.sc-booking-divider {
  border: 0;
  border-top: 1px solid #edf2f7;
  margin: 0 19px 15px;
}

.sc-booking-details {
  padding: 0 19px;
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.sc-booking-detail {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #526579;
  font-size: 12px;
  font-weight: 550;
}

.sc-booking-detail i {
  width: 31px;
  height: 31px;
  border-radius: 10px;
  background: #f0f9ff;
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

/* Card Footer */

.sc-booking-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 19px;
  padding: 14px 19px;
  background: #f8fbfd;
  border-top: 1px solid #edf2f7;
}

.sc-booking-reference {
  color: #94a3b8;
  font-size: 10px;
  font-weight: 650;
}

.sc-dashboard-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 30px;
  padding: 7px 11px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.status-pending {
  background: #fff7ed;
  color: #c2410c;
}

.status-confirmed {
  background: #dcfce7;
  color: #15803d;
}

.status-completed {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-cancelled {
  background: #fee2e2;
  color: #dc2626;
}

/* Empty State */

.sc-dashboard-empty {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  color: #64748b;
}

.sc-dashboard-empty i {
  font-size: 42px;
  color: #38bdf8;
  margin-bottom: 12px;
}

.sc-dashboard-empty h6 {
  font-weight: 800;
  color: #102a43;
  font-size: 16px;
}

.sc-dashboard-empty p {
  font-size: 12px;
  margin-bottom: 15px;
}

/* Quick Action Cards */

.sc-dashboard-quick-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 17px;
  padding: 8px 5px;
  overflow: visible;
}

.sc-dashboard-quick-section .sc-dashboard-action {
  box-sizing: border-box;
  width: 100%;
  min-height: 95px;
  padding: 19px;
  border: 2px solid #38bdf8 !important;
  border-radius: 16px;
  background: #ffffff;
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
  color: #1e293b;
  box-shadow: 0 5px 18px rgba(15, 45, 75, 0.08);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
  transform: none !important;
  cursor: pointer;
}

.sc-dashboard-quick-section .sc-dashboard-action:hover {
  border: 2px solid #0220c7 !important;
  box-shadow: 0 8px 22px rgba(2, 132, 199, 0.16);
  transform: none !important;
}

.sc-dashboard-quick-section .sc-dashboard-action-icon {
  width: 45px;
  height: 45px;
  min-width: 45px;
  border-radius: 13px;
  background: #e0f2fe;
  color: #0284c7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.sc-dashboard-quick-section .sc-dashboard-action h6 {
  color: #102a43;
  font-size: 13px;
  font-weight: 800;
  margin: 0 0 4px;
}

.sc-dashboard-quick-section .sc-dashboard-action p {
  color: #64748b;
  font-size: 11px;
  margin: 0;
}

.sc-dashboard-quick-section .sc-dashboard-action-arrow {
  margin-left: auto;
  color: #0284c7;
  font-size: 18px;
}

/* Loading */

.sc-dashboard-loading {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #0284c7;
}

.sc-dashboard-loading p {
  font-size: 14px;
  font-weight: 600;
}

/* Error */

.sc-dashboard-error {
  background: #fff1f2;
  border: 1px solid #fecdd3;
  color: #be123c;
  padding: 12px 15px;
  border-radius: 10px;
  font-size: 12px;
}

/* Tablet Responsive */

@media (max-width: 1000px) {

  .sc-dashboard-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sc-booking-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

}

/* Mobile Responsive */

@media (max-width: 650px) {

  .sc-dashboard-page {
    padding: 18px 15px 30px;
  }

  .sc-dashboard-container {
    gap: 21px;
  }

  .sc-dashboard-hero {
    padding: 25px 22px;
    align-items: flex-start;
    flex-direction: column;
    gap: 20px;
  }

  .sc-dashboard-hero h2 {
    font-size: 25px;
  }

  .sc-dashboard-hero p {
    line-height: 1.6;
  }

  .sc-dashboard-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .sc-dashboard-stats .sc-stat-card {
    padding: 12px;
    gap: 9px;
    border-width: 3px !important;
  }

  .sc-stat-icon {
    width: 38px;
    height: 38px;
    font-size: 17px;
  }

  .sc-stat-info h3 {
    font-size: 21px;
  }

  .sc-stat-info h6 {
    font-size: 11px;
  }

  .sc-stat-info small {
    font-size: 9px;
  }

  .sc-dashboard-bookings-panel {
    padding: 16px;
  }

  .sc-booking-cards {
    grid-template-columns: 1fr;
  }

  .sc-dashboard-panel-heading {
    align-items: flex-start;
    gap: 10px;
  }

  .sc-dashboard-quick-section {
    grid-template-columns: 1fr;
    padding: 5px 2px;
  }

}
  .sc-dashboard-stats .sc-stat-card,
.sc-booking-card,
.sc-dashboard-quick-section .sc-dashboard-action {
  border-width: 1px !important;
}

`}</style>


      <div className="sc-dashboard-container">

        {/* Welcome Hero */}

        <section className="sc-dashboard-hero">

          <div className="sc-dashboard-hero-content">

            <div className="sc-dashboard-tag">
              <i className="bi bi-stars"></i>
              CUSTOMER DASHBOARD
            </div>

            <h2>
              Welcome back, {loggedInUser?.name || 'Customer'}!
            </h2>

            <p>
              Your trusted home services are just one click away.
              Manage your bookings with ease.
            </p>

          </div>

          <Link to="/services" className="sc-dashboard-hero-button">
            <i className="bi bi-plus-circle-fill"></i>
            Book a Service
            <i className="bi bi-arrow-right"></i>
          </Link>

        </section>

        {error && (
          <div className="sc-dashboard-error">
            <i className="bi bi-exclamation-circle me-2"></i>
            {error}
          </div>
        )}

        {/* Statistics */}

        <section>

          <div className="sc-dashboard-section-title">

            <div>
              <h4>Your Booking Overview</h4>
              <p>A quick look at your service activities.</p>
            </div>

            <button
              className="sc-dashboard-refresh"
              onClick={refreshDashboard}
              disabled={refreshing}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>

          </div>

          <div className="sc-dashboard-stats">

            {statistics.map((item, index) => (
              <div className="sc-stat-card" key={index}>

                <div className={`sc-stat-icon ${item.color}`}>
                  <i className={`bi ${item.icon}`}></i>
                </div>

                <div className="sc-stat-info">
                  <h3>{item.value}</h3>
                  <h6>{item.title}</h6>
                  <small>{item.description}</small>
                </div>

              </div>
            ))}

          </div>

        </section>

        {/* Booked Professionals */}

        <section
          className="sc-dashboard-bookings-section"
          ref={bookingsRef}
        >

          <div className="sc-dashboard-bookings-panel">

            <div className="sc-dashboard-panel-heading">

              <div>
                <h5>
                  <i className="bi bi-people-fill me-2" style={{ color: '#0284c7' }}></i>
                  {showAllBookings ? 'All Your Bookings' : 'Recently Booked Professionals'}
                </h5>

                <p>
                  {showAllBookings
                    ? `Showing all ${bookings.length} booked professionals`
                    : 'Your latest service bookings'}
                </p>
              </div>

              {bookings.length > 3 && (
                <button
                  className="sc-dashboard-view-all"
                  onClick={showAllBookings ? handleShowLess : handleViewAll}
                >
                  {showAllBookings ? (
                    <>
                      Show Less <i className="bi bi-chevron-up ms-1"></i>
                    </>
                  ) : (
                    <>
                      View All <i className="bi bi-arrow-right ms-1"></i>
                    </>
                  )}
                </button>
              )}

            </div>

            {displayedBookings.length > 0 ? (

              <div className="sc-booking-cards">

                {displayedBookings.map(booking => {

                  const providerImage = getProviderImage(booking)

                  return (
                    <article className="sc-booking-card" key={booking.id}>

                      <div className="sc-booking-card-top">

                        <div className="sc-booking-avatar">

                          {providerImage ? (
                            <img
                              src={providerImage}
                              alt={getProviderName(booking)}
                            />
                          ) : (
                            <i className="bi bi-person-fill"></i>
                          )}

                        </div>

                        <div className="sc-booking-professional-info">

                          <h6>{getProviderName(booking)}</h6>

                          <p>{getProviderCategory(booking)}</p>

                        </div>

                      </div>

                      <hr className="sc-booking-divider" />

                      <div className="sc-booking-details">

                        <div className="sc-booking-detail">
                          <i className="bi bi-calendar3"></i>
                          <span>
                            {booking.bookingDate || 'Date not selected'}
                          </span>
                        </div>

                        <div className="sc-booking-detail">
                          <i className="bi bi-clock"></i>
                          <span>
                            {booking.bookingTime || 'Time not selected'}
                          </span>
                        </div>

                        <div className="sc-booking-detail">
                          <i className="bi bi-geo-alt"></i>
                          <span>
                            {booking.location || booking.address || 'Location not available'}
                          </span>
                        </div>

                      </div>

                      <div className="sc-booking-card-footer">

                        <span className="sc-booking-reference">
                          Booking #{booking.id}
                        </span>

                        <span className={`sc-dashboard-status ${getStatusClass(booking.status)}`}>
                          {booking.status || 'Pending'}
                        </span>

                      </div>

                    </article>
                  )
                })}

              </div>

            ) : (

              <div className="sc-dashboard-empty">

                <i className="bi bi-calendar2-plus"></i>

                <h6>No bookings yet!</h6>

                <p>
                  Find a trusted professional and book your first service.
                </p>

                <Link to="/services" className="btn btn-primary btn-sm">
                  Explore Services
                </Link>

              </div>

            )}

          </div>

        </section>

        {/* Quick Actions */}

        <section className="sc-dashboard-quick-section">

          <Link to="/search?view=cards" className="sc-dashboard-action">

            <div className="sc-dashboard-action-icon">
              <i className="bi bi-search"></i>
            </div>

            <div>
              <h6>Find Professionals</h6>
              <p>Discover trusted service providers.</p>
            </div>

            <i className="bi bi-arrow-right sc-dashboard-action-arrow"></i>

          </Link>

          <button
            type="button"
            className="sc-dashboard-action text-start"
            onClick={() => {
              setShowAllBookings(true)
              setTimeout(() => {
                bookingsRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                })
              }, 100)
            }}
          >

            <div className="sc-dashboard-action-icon">
              <i className="bi bi-calendar-check"></i>
            </div>

            <div>
              <h6>View My Bookings</h6>
              <p>See all your booked professionals.</p>
            </div>

            <i className="bi bi-arrow-down sc-dashboard-action-arrow"></i>

          </button>

        </section>

      </div>

    </div>
  )
}

export default Dashboard