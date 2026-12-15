import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function MyBookings() {
  const navigate = useNavigate()
  const bookingsRef = useRef(null)

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [showAllBookings, setShowAllBookings] = useState(false)

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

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
      setShowAllBookings(false)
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

  const getStatusClass = status => {
    switch ((status || 'Pending').toLowerCase()) {
      case 'pending':
        return 'sc-mb-pending'
      case 'confirmed':
        return 'sc-mb-confirmed'
      case 'completed':
        return 'sc-mb-completed'
      case 'cancelled':
        return 'sc-mb-cancelled'
      default:
        return 'sc-mb-default'
    }
  }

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

  const getServiceIcon = category => {
    const service = (category || '').toLowerCase()

    if (service.includes('electric')) return 'bi-lightning-charge-fill'
    if (service.includes('plumb')) return 'bi-wrench-adjustable'
    if (service.includes('clean')) return 'bi-stars'
    if (service.includes('paint')) return 'bi-palette-fill'
    if (service.includes('carpent')) return 'bi-hammer'
    if (service.includes('garden')) return 'bi-flower1'
    if (service.includes('ac')) return 'bi-snow'
    return 'bi-tools'
  }

  const formatDate = date => {
    if (!date) return 'Not available'

    const parsedDate = new Date(
      /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? `${date}T00:00:00`
        : date
    )

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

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

      setBookings(previous =>
        previous.map(booking =>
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

  const visibleBookings = showAllBookings
    ? bookings
    : bookings.slice(0, 3)

  const handleViewAll = () => {
    setShowAllBookings(true)

    setTimeout(() => {
      bookingsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  const handleShowLess = () => {
    setShowAllBookings(false)

    setTimeout(() => {
      bookingsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  if (!loggedInUser?.id) {
    return (
      <main className="sc-mybookings-page">
        <div className="container">
          <div className="sc-mb-empty">
            <i className="bi bi-person-lock"></i>
            <h2>Login Required</h2>
            <p>Please login to view your bookings.</p>
            <button
              onClick={() => navigate('/login')}
              className="sc-mb-primary-button"
            >
              Login Now
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <>
      <style>{`
        .sc-mybookings-page {
          min-height: 75vh;
          padding: 30px 0 45px;
          background: #fff;
          color: #172554;
        }

        .sc-mb-container {
          max-width: 1160px;
        }

        /* Page Header */

        .sc-mb-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding-bottom: 20px;
          margin-bottom: 23px;
          border-bottom: 1px solid #e5edf7;
        }

        .sc-mb-heading {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sc-mb-heading-icon {
          width: 49px;
          height: 49px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 14px;
          background: #e8f3ff;
          color: #2581df;
          font-size: 23px;
        }

        .sc-mb-header h1 {
          font-size: 27px;
          font-weight: 800;
          letter-spacing: -.5px;
          margin: 0 0 5px;
          color: #172554;
        }

        .sc-mb-header p {
          font-size: 14px;
          color: #718096;
          margin: 0;
        }

        .sc-mb-header-actions {
          display: flex;
          gap: 10px;
          flex-shrink: 0;
        }

        .sc-mb-refresh,
        .sc-mb-book-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          transition: .2s ease;
        }

        .sc-mb-refresh {
          background: #fff;
          color: #2879cf;
          border: 1.5px solid #cbdcf0;
        }

        .sc-mb-refresh:hover {
          background: #eff6ff;
          border-color: #7eb5ef;
        }

        .sc-mb-book-button {
          background: #287fe0;
          color: #fff;
          border: 1.5px solid #287fe0;
        }

        .sc-mb-book-button:hover {
          background: #1767c2;
          color: #fff;
          transform: translateY(-2px);
          box-shadow: 0 5px 12px rgba(37, 99, 235, .17);
        }

        /* Section Heading */

        .sc-mb-section {
          scroll-margin-top: 95px;
        }

        .sc-mb-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 17px;
        }

        .sc-mb-section-heading h2 {
          font-size: 21px;
          font-weight: 800;
          margin: 0 0 5px;
          color: #172554;
        }

        .sc-mb-section-heading p {
          font-size: 13px;
          color: #8290a4;
          margin: 0;
        }

        .sc-mb-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 27px;
          height: 25px;
          padding: 0 8px;
          margin-left: 7px;
          border-radius: 20px;
          background: #e8f3ff;
          color: #2879cf;
          font-size: 12px;
          font-weight: 800;
        }

        /* Booking Grid */

        .sc-mb-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        /* Booking Card */

        .sc-mb-card {
          min-width: 0;
          padding: 19px;
          border: 1.5px solid #dce9f6;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(31, 75, 125, .045);
          transition: border-color .2s ease, box-shadow .2s ease,
                      transform .2s ease;
        }

        .sc-mb-card:hover {
          border-color: #86bdf1;
          box-shadow: 0 9px 23px rgba(37, 99, 235, .09);
          transform: translateY(-3px);
        }

        /* Card Header */

        .sc-mb-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eaf0f7;
        }

        .sc-mb-provider {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .sc-mb-avatar {
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 15px;
          background: linear-gradient(145deg, #e3f1ff, #f0f7ff);
          color: #267bd0;
          font-size: 24px;
        }

        .sc-mb-provider-info {
          min-width: 0;
        }

        .sc-mb-provider-info h3 {
          font-size: 17px;
          font-weight: 800;
          color: #172554;
          margin: 0 0 5px;
          overflow-wrap: anywhere;
        }

        .sc-mb-category {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #2879cf;
          font-size: 13px;
          font-weight: 700;
        }

        .sc-mb-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 7px 11px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .sc-mb-pending {
          background: #fff4dc;
          color: #a66a08;
        }

        .sc-mb-confirmed {
          background: #e5f8ed;
          color: #16845b;
        }

        .sc-mb-completed {
          background: #e8f1ff;
          color: #2563eb;
        }

        .sc-mb-cancelled {
          background: #ffebeb;
          color: #dc2626;
        }

        .sc-mb-default {
          background: #f1f5f9;
          color: #64748b;
        }

        /* Details */

        .sc-mb-details-title {
          font-size: 12px;
          font-weight: 800;
          color: #64748b;
          margin: 15px 0 11px;
          text-transform: uppercase;
          letter-spacing: .5px;
        }

        .sc-mb-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px 12px;
        }

        .sc-mb-detail {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          min-width: 0;
        }

        .sc-mb-detail-icon {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 9px;
          background: #f0f6fd;
          color: #3785d1;
          font-size: 14px;
        }

        .sc-mb-detail-content {
          min-width: 0;
        }

        .sc-mb-detail-content span {
          display: block;
          font-size: 11px;
          color: #8996a8;
          margin-bottom: 3px;
        }

        .sc-mb-detail-content strong {
          display: block;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.4;
          color: #334155;
          overflow-wrap: anywhere;
        }

        /* Address and Requirements */

        .sc-mb-extra {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-top: 15px;
        }

        .sc-mb-extra-item {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 10px 11px;
          border-radius: 9px;
          background: #f5f9ff;
          color: #64748b;
          font-size: 12px;
          line-height: 1.5;
        }

        .sc-mb-extra-item i {
          color: #3484d1;
          font-size: 14px;
          margin-top: 2px;
          flex-shrink: 0;
        }

        .sc-mb-extra-item strong {
          color: #475569;
          font-weight: 600;
          overflow-wrap: anywhere;
        }

        /* Card Footer */

        .sc-mb-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 14px;
          margin-top: 14px;
          border-top: 1px solid #eaf0f7;
        }

        .sc-mb-price-label {
          display: block;
          color: #8996a8;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .sc-mb-price {
          color: #247bd1;
          font-size: 21px;
          font-weight: 800;
          margin: 0;
        }

        .sc-mb-booking-id {
          display: block;
          color: #64748b;
          font-size: 12px;
          font-weight: 700;
          margin-top: 4px;
        }

        .sc-mb-cancel {
          padding: 9px 13px;
          border: 1px solid #fecaca;
          border-radius: 9px;
          background: #fff;
          color: #dc2626;
          font-size: 12px;
          font-weight: 700;
          transition: .2s ease;
        }

        .sc-mb-cancel:hover:not(:disabled) {
          background: #dc2626;
          color: #fff;
          border-color: #dc2626;
        }

        .sc-mb-cancel:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        /* View All */

        .sc-mb-view-area {
          display: flex;
          justify-content: center;
          margin-top: 21px;
        }

        .sc-mb-view-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 11px 23px;
          border: 1.5px solid #b8d7f7;
          border-radius: 10px;
          background: #eff6ff;
          color: #2879cf;
          font-size: 13px;
          font-weight: 800;
          transition: .2s ease;
        }

        .sc-mb-view-button:hover {
          background: #2879cf;
          color: #fff;
          border-color: #2879cf;
        }

        /* Information */

        .sc-mb-info {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 20px;
          padding: 12px 15px;
          border: 1px solid #dcecff;
          border-radius: 10px;
          background: #f5f9ff;
          color: #64748b;
          font-size: 12px;
          line-height: 1.5;
        }

        .sc-mb-info i {
          color: #2879cf;
          font-size: 17px;
          flex-shrink: 0;
        }

        /* Empty and Loading */

        .sc-mb-empty,
        .sc-mb-message {
          max-width: 550px;
          margin: 45px auto;
          padding: 35px 22px;
          text-align: center;
          border: 1px solid #e0eaf5;
          border-radius: 16px;
          background: #fff;
        }

        .sc-mb-empty > i {
          font-size: 45px;
          color: #2879cf;
        }

        .sc-mb-empty h2 {
          font-size: 21px;
          font-weight: 800;
          margin: 13px 0 7px;
        }

        .sc-mb-empty p {
          color: #718096;
          font-size: 14px;
        }

        .sc-mb-primary-button {
          padding: 10px 20px;
          border: none;
          border-radius: 9px;
          background: #2879cf;
          color: white;
          font-size: 13px;
          font-weight: 700;
        }

        .sc-mb-primary-button:hover {
          background: #1767c2;
        }

        .sc-mybookings-page button:focus-visible {
          outline: 3px solid #93c5fd;
          outline-offset: 3px;
        }

        /* Tablet */

        @media (max-width: 900px) {
          .sc-mb-grid {
            gap: 13px;
          }

          .sc-mb-card {
            padding: 15px;
          }

          .sc-mb-card-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .sc-mb-status {
            align-self: flex-start;
          }

          .sc-mb-provider-info h3 {
            font-size: 15px;
          }

          .sc-mb-details {
            gap: 12px 8px;
          }
        }

        /* Mobile */

        @media (max-width: 650px) {
          .sc-mybookings-page {
            padding: 19px 0 30px;
          }

          .sc-mb-header {
            align-items: flex-start;
            flex-direction: column;
            gap: 13px;
            padding-bottom: 15px;
            margin-bottom: 18px;
          }

          .sc-mb-heading-icon {
            width: 43px;
            height: 43px;
            font-size: 20px;
          }

          .sc-mb-header h1 {
            font-size: 23px;
          }

          .sc-mb-header p {
            font-size: 12px;
          }

          .sc-mb-header-actions {
            width: 100%;
          }

          .sc-mb-refresh,
          .sc-mb-book-button {
            flex: 1;
            padding: 10px 8px;
            font-size: 12px;
          }

          .sc-mb-section-heading h2 {
            font-size: 19px;
          }

          .sc-mb-section-heading p {
            font-size: 12px;
          }

          .sc-mb-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .sc-mb-card {
            padding: 16px;
            border-radius: 14px;
          }

          .sc-mb-card-header {
            flex-direction: row;
            align-items: center;
          }

          .sc-mb-avatar {
            width: 46px;
            height: 46px;
            font-size: 21px;
          }

          .sc-mb-provider-info h3 {
            font-size: 16px;
          }

          .sc-mb-category {
            font-size: 12px;
          }

          .sc-mb-status {
            padding: 6px 8px;
            font-size: 10px;
          }

          .sc-mb-details {
            gap: 13px 8px;
          }

          .sc-mb-detail-content strong {
            font-size: 12px;
          }

          .sc-mb-extra-item {
            font-size: 12px;
          }

          .sc-mb-price {
            font-size: 19px;
          }
        }

        @media (max-width: 380px) {
          .sc-mb-card-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .sc-mb-details {
            grid-template-columns: 1fr 1fr;
          }

          .sc-mb-card-footer {
            flex-wrap: wrap;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sc-mb-card,
          .sc-mb-book-button,
          .sc-mb-view-button,
          .sc-mb-cancel {
            transition: none;
          }
        }body:has(.sc-mybookings-page) footer {
  display: none !important;
}

      `}</style>

      <main className="sc-mybookings-page">
        <div className="container sc-mb-container">

          {/* Page Header */}

          <header className="sc-mb-header">
            <div className="sc-mb-heading">
              <div className="sc-mb-heading-icon">
                <i className="bi bi-calendar2-check"></i>
              </div>

              <div>
                <h1>My Bookings</h1>
                <p>Manage and track all your service bookings.</p>
              </div>
            </div>

            <div className="sc-mb-header-actions">
              <button
                type="button"
                className="sc-mb-refresh"
                onClick={fetchBookings}
                disabled={loading}
              >
                {refreshing ? (
                  <>
                    <span className="spinner-border spinner-border-sm"></span>
                    Refreshing
                  </>
                ) : (
                  <>
                    <i className="bi bi-arrow-clockwise"></i>
                    Refresh
                  </>
                )}
              </button>

              <button
                type="button"
                className="sc-mb-book-button"
                onClick={() => navigate('/services')}
              >
                <i className="bi bi-plus-lg"></i>
                Book New Service
              </button>
            </div>
          </header>

          <section className="sc-mb-section" ref={bookingsRef}>
            <div className="sc-mb-section-heading">
              <div>
                <h2>
                  Your Service Requests
                  {!loading && !error && (
                    <span className="sc-mb-count">
                      {bookings.length}
                    </span>
                  )}
                </h2>
                <p>View your booking details and current status.</p>
              </div>
            </div>

            {/* Loading */}

            {loading && (
              <div className="sc-mb-message" role="status">
                <div className="spinner-border text-primary"></div>
                <p className="text-secondary small mt-3 mb-0">
                  Loading your bookings...
                </p>
              </div>
            )}

            {/* Error */}

            {!loading && error && (
              <div className="alert alert-danger rounded-3">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={fetchBookings}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}

            {!loading && !error && bookings.length === 0 && (
              <div className="sc-mb-empty">
                <i className="bi bi-calendar-x"></i>
                <h2>No Bookings Yet</h2>
                <p>
                  You haven't booked any services yet.
                  Find a professional to get started.
                </p>
                <button
                  type="button"
                  className="sc-mb-primary-button"
                  onClick={() => navigate('/services')}
                >
                  <i className="bi bi-search me-2"></i>
                  Explore Services
                </button>
              </div>
            )}

            {/* Booking Cards */}

            {!loading && !error && bookings.length > 0 && (
              <>
                <div className="sc-mb-grid">
                  {visibleBookings.map(booking => {
                    const currentStatus = (
                      booking.status || 'Pending'
                    ).toLowerCase()

                    const canCancel = [
                      'pending',
                      'confirmed'
                    ].includes(currentStatus)

                    return (
                      <article
                        className="sc-mb-card"
                        key={booking.id}
                      >
                        {/* Card Header */}

                        <div className="sc-mb-card-header">
                          <div className="sc-mb-provider">
                            <div className="sc-mb-avatar">
                              <i
                                className={`bi ${getServiceIcon(booking.category)}`}
                              ></i>
                            </div>

                            <div className="sc-mb-provider-info">
                              <h3>
                                {booking.providerName || 'Professional'}
                              </h3>
                              <span className="sc-mb-category">
                                <i className="bi bi-tools"></i>
                                {booking.category || 'Service'}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`sc-mb-status ${getStatusClass(booking.status)}`}
                          >
                            <i
                              className={`bi ${getStatusIcon(booking.status)}`}
                            ></i>
                            {booking.status || 'Pending'}
                          </span>
                        </div>

                        {/* Booking Details */}

                        <h4 className="sc-mb-details-title">
                          Booking Information
                        </h4>

                        <div className="sc-mb-details">
                          <div className="sc-mb-detail">
                            <div className="sc-mb-detail-icon">
                              <i className="bi bi-calendar3"></i>
                            </div>
                            <div className="sc-mb-detail-content">
                              <span>Booking Date</span>
                              <strong>
                                {formatDate(booking.bookingDate)}
                              </strong>
                            </div>
                          </div>

                          <div className="sc-mb-detail">
                            <div className="sc-mb-detail-icon">
                              <i className="bi bi-clock"></i>
                            </div>
                            <div className="sc-mb-detail-content">
                              <span>Booking Time</span>
                              <strong>
                                {booking.bookingTime || 'Not available'}
                              </strong>
                            </div>
                          </div>

                          <div className="sc-mb-detail">
                            <div className="sc-mb-detail-icon">
                              <i className="bi bi-person"></i>
                            </div>
                            <div className="sc-mb-detail-content">
                              <span>Customer Name</span>
                              <strong>
                                {booking.customerName || 'Not available'}
                              </strong>
                            </div>
                          </div>

                          <div className="sc-mb-detail">
                            <div className="sc-mb-detail-icon">
                              <i className="bi bi-telephone"></i>
                            </div>
                            <div className="sc-mb-detail-content">
                              <span>Mobile Number</span>
                              <strong>
                                {booking.mobile || 'Not available'}
                              </strong>
                            </div>
                          </div>
                        </div>

                        {/* Address and Requirements */}

                        {(booking.address || booking.requirements) && (
                          <div className="sc-mb-extra">
                            {booking.address && (
                              <div className="sc-mb-extra-item">
                                <i className="bi bi-geo-alt-fill"></i>
                                <span>
                                  <strong>Address:</strong>{' '}
                                  {booking.address}
                                </span>
                              </div>
                            )}

                            {booking.requirements && (
                              <div className="sc-mb-extra-item">
                                <i className="bi bi-chat-left-text-fill"></i>
                                <span>
                                  <strong>Requirements:</strong>{' '}
                                  {booking.requirements}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Card Footer */}

                        <div className="sc-mb-card-footer">
                          <div>
                            <span className="sc-mb-price-label">
                              Service Price
                            </span>
                            <p className="sc-mb-price">
                              {booking.price != null
                                ? `₹${booking.price}`
                                : 'N/A'}
                            </p>
                            <span className="sc-mb-booking-id">
                              Booking ID: #{booking.id}
                            </span>
                          </div>

                          {canCancel && (
                            <button
                              type="button"
                              className="sc-mb-cancel"
                              onClick={() => handleCancel(booking.id)}
                              disabled={updatingId === booking.id}
                            >
                              {updatingId === booking.id ? (
                                <>
                                  <span className="spinner-border spinner-border-sm me-1"></span>
                                  Cancelling
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-x-circle me-1"></i>
                                  Cancel Booking
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>

                {/* View All / Show Less */}

                {bookings.length > 3 && (
                  <div className="sc-mb-view-area">
                    {!showAllBookings ? (
                      <button
                        type="button"
                        className="sc-mb-view-button"
                        onClick={handleViewAll}
                      >
                        View All {bookings.length} Bookings
                        <i className="bi bi-chevron-down"></i>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="sc-mb-view-button"
                        onClick={handleShowLess}
                      >
                        Show Less
                        <i className="bi bi-chevron-up"></i>
                      </button>
                    )}
                  </div>
                )}

                <div className="sc-mb-info">
                  <i className="bi bi-info-circle-fill"></i>
                  <span>
                    Pending and confirmed bookings can be cancelled.
                    Completed and cancelled bookings remain in your history.
                  </span>
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </>
  )
}

export default MyBookings