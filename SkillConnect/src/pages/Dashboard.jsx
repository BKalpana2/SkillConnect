
import { Link } from 'react-router-dom'
import API_URL from '../services/api'
import VoiceBooking from '../components/VoiceBooking'
import { useEffect, useRef, useState } from 'react'

function Dashboard() {

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )
  const audioRef = useRef(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')

  // Audio assistance state
  const [audioLanguage, setAudioLanguage] = useState('en-IN')
  const [isSpeaking, setIsSpeaking] = useState(false)

  const audioInstructions = {
    'en-IN': `Welcome ${loggedInUser?.name || 'Customer'} to SkillConnect.
    To find a home service, open the Services page.
    Choose the service you need, such as electrician, plumber, carpenter or cleaning.
    Select a professional to view their details.
    Press Book Now to book a service.
    You can also use Voice Booking to speak your service requirements.
    To check your bookings, open My Bookings.
    Thank you for using SkillConnect.`,

    'te-IN': `${loggedInUser?.name || 'కస్టమర్'} గారికి SkillConnect కు స్వాగతం.
    మీకు కావలసిన సేవను కనుగొనడానికి Services పేజీని తెరవండి.
    ఎలక్ట్రీషియన్, ప్లంబర్, కార్పెంటర్ లేదా క్లీనింగ్ సేవను ఎంచుకోండి.
    ఒక ప్రొఫెషనల్ వివరాలను చూడటానికి వారిని ఎంచుకోండి.
    సేవను బుక్ చేయడానికి Book Now నొక్కండి.
    మీరు Voice Booking ద్వారా కూడా మాట్లాడి సేవను బుక్ చేసుకోవచ్చు.
    మీ బుకింగ్స్ చూడటానికి My Bookings తెరవండి.
    SkillConnect ఉపయోగిస్తున్నందుకు ధన్యవాదాలు.`,

    'hi-IN': `SkillConnect में आपका स्वागत है ${loggedInUser?.name || 'ग्राहक'}।
    घर की सेवा खोजने के लिए Services पेज खोलें।
    इलेक्ट्रीशियन, प्लंबर, बढ़ई या सफाई सेवा चुनें।
    किसी प्रोफेशनल की जानकारी देखने के लिए उसे चुनें।
    सेवा बुक करने के लिए Book Now दबाएं।
    आप Voice Booking से बोलकर भी सेवा बुक कर सकते हैं।
    अपनी बुकिंग देखने के लिए My Bookings खोलें।
    SkillConnect का उपयोग करने के लिए धन्यवाद।`
  }

 const stopAudio = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }

  if (audioRef.current) {
    audioRef.current.pause()
    audioRef.current.currentTime = 0
  }

  setIsSpeaking(false)
}

  const playAudioInstructions = () => {
  // Telugu: Play the downloaded Telugu MP3
  if (audioLanguage === 'te-IN') {
    stopAudio()

    const audio = new Audio('/audio/telugu-welcome.mp3')

    audio.onplay = () => setIsSpeaking(true)

    audio.onended = () => setIsSpeaking(false)

    audio.onerror = () => {
      setIsSpeaking(false)
      alert('Unable to play Telugu audio.')
    }

    audioRef.current = audio

    audio.play().catch(() => {
      setIsSpeaking(false)
      alert('Unable to play Telugu audio.')
    })

    return
  }

  // English and Hindi: Use browser speech
  if (!('speechSynthesis' in window)) {
    alert('Audio assistance is not supported in this browser.')
    return
  }

  stopAudio()

  const utterance = new SpeechSynthesisUtterance(
    audioInstructions[audioLanguage]
  )

  utterance.lang = audioLanguage
  utterance.rate = 0.85
  utterance.pitch = 1

  utterance.onstart = () => setIsSpeaking(true)
  utterance.onend = () => setIsSpeaking(false)
  utterance.onerror = () => setIsSpeaking(false)

  window.speechSynthesis.speak(utterance)
}

  // Stop audio when leaving the dashboard
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // Fetch customer bookings
  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        setError('')

        const response = await fetch(`${API_URL}/bookings`)

        if (!response.ok) {
          throw new Error('Unable to load your bookings.')
        }

        const bookingData = await response.json()

        const userBookings = bookingData.filter(
          booking =>
            String(booking.userId) === String(loggedInUser?.id)
        )

        setBookings(userBookings)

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

  // Booking statistics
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

  const statistics = [
    {
      title: 'Total Bookings',
      count: bookings.length,
      icon: 'bi-calendar-check',
      color: 'primary',
      description: 'All your service requests'
    },
    {
      title: 'Pending',
      count: pendingBookings,
      icon: 'bi-clock-history',
      color: 'warning',
      description: 'Waiting for confirmation'
    },
    {
      title: 'Confirmed',
      count: confirmedBookings,
      icon: 'bi-check-circle',
      color: 'success',
      description: 'Ready for service'
    },
    {
      title: 'Completed',
      count: completedBookings,
      icon: 'bi-check2-all',
      color: 'info',
      description: 'Successfully completed'
    }
  ]

  // Booking status colors
  const getStatusClass = (status) => {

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

  // Loading
  if (loading) {
    return (
      <div className="container text-center py-5 my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-secondary mt-3">Loading your dashboard...</p>
      </div>
    )
  }

  // Error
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

    <section className="container py-4 py-md-5">

      {/* Welcome Section */}

      <div
        className="rounded-4 p-4 p-md-5 mb-5 text-white shadow"
        style={{
          background: 'linear-gradient(120deg, #173b8f, #4361ee, #7057d9)'
        }}
      >

        <div className="row align-items-center">

          <div className="col-lg-8">

            <span className="badge bg-white bg-opacity-25 text-white px-3 py-2 mb-3">
              CUSTOMER DASHBOARD
            </span>

            <h2 className="fw-bold display-6 mb-3">
              Welcome back, {loggedInUser?.name || 'Customer'}! 👋
            </h2>

            <p className="text-white-50 fs-6 mb-4">
              Your home deserves the best care. Find trusted professionals
              and manage all your service bookings in one place.
            </p>

            <Link
              to="/services"
              className="btn btn-light text-primary fw-semibold rounded-pill px-4 py-2"
            >
              <i className="bi bi-search me-2"></i>
              Book a Service
            </Link>

          </div>

          <div className="col-lg-4 text-center d-none d-lg-block">

            <i
              className="bi bi-house-heart-fill"
              style={{
                fontSize: '120px',
                opacity: 0.85
              }}
            ></i>

          </div>

        </div>

      </div>

      {/* Audio Assistance */}

      <div className="card border-0 shadow-sm rounded-4 mb-5">

        <div className="card-body p-4 p-md-5">

          <div className="d-flex align-items-center gap-3 mb-3">

            <div className="bg-primary bg-opacity-10 rounded-4 p-3">
              <i className="bi bi-volume-up-fill fs-2 text-primary"></i>
            </div>

            <div>
              <h4 className="fw-bold mb-1">Audio Assistance</h4>
              <p className="text-secondary mb-0">
                Listen to instructions in your preferred language.
              </p>
            </div>

          </div>

          <label className="form-label fw-semibold">
            Choose your language
          </label>

          <div className="row g-2 mb-4">

            {[
              { name: 'English', code: 'en-IN' },
              { name: 'తెలుగు', code: 'te-IN' },
              { name: 'हिन्दी', code: 'hi-IN' }
            ].map(item => (

              <div className="col-4" key={item.code}>

                <button
                  type="button"
                  className={`btn w-100 py-3 ${
                    audioLanguage === item.code
                      ? 'btn-primary'
                      : 'btn-outline-primary'
                  }`}
                  onClick={() => {
                    stopAudio()
                    setAudioLanguage(item.code)
                  }}
                  disabled={isSpeaking}
                >
                  {item.name}
                </button>

              </div>

            ))}

          </div>

          <div className="d-flex flex-wrap gap-3">

            <button
              type="button"
              className="btn btn-primary btn-lg rounded-pill px-4"
              onClick={playAudioInstructions}
              disabled={isSpeaking}
            >
              <i className="bi bi-volume-up-fill me-2"></i>
              Listen to Instructions
            </button>

            {isSpeaking && (

              <button
                type="button"
                className="btn btn-danger btn-lg rounded-pill px-4"
                onClick={stopAudio}
              >
                <i className="bi bi-stop-fill me-2"></i>
                Stop Audio
              </button>

            )}

          </div>

          <p className="text-secondary small mt-3 mb-0" aria-live="polite">
            {isSpeaking
              ? 'Audio instructions are playing...'
              : 'Press Listen to Instructions whenever you need help.'}
          </p>

        </div>

      </div>

      {/* Dashboard Heading */}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">

        <div>
          <h3 className="fw-bold mb-1">Your Overview</h3>
          <p className="text-secondary mb-0">
            Track your home service bookings.
          </p>
        </div>

        <button
          className="btn btn-outline-primary rounded-pill px-4 mt-3 mt-md-0"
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

      {/* Statistics */}

      <div className="row g-4 mb-5">

        {statistics.map((item, index) => (

          <div className="col-sm-6 col-xl-3" key={index}>

            <div className="card border-0 shadow-sm rounded-4 h-100">

              <div className="card-body p-4">

                <div className="d-flex justify-content-between align-items-center mb-3">

                  <div className={`bg-${item.color} bg-opacity-10 rounded-4 p-3`}>
                    <i className={`bi ${item.icon} fs-3 text-${item.color}`}></i>
                  </div>

                  <i className="bi bi-graph-up-arrow text-secondary"></i>

                </div>

                <h2 className="fw-bold mb-1">{item.count}</h2>

                <h6 className="fw-semibold mb-1">{item.title}</h6>

                <p className="text-secondary small mb-0">
                  {item.description}
                </p>

              </div>

            </div>

          </div>

        ))}

      </div>

      {/* Functional Voice Booking */}

      <div className="mb-5">
        <VoiceBooking />
      </div>

      {/* Recent Bookings */}

      <div className="card border-0 shadow-sm rounded-4 mb-5">

        <div className="card-body p-3 p-md-4">

          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">

            <div>
              <h4 className="fw-bold mb-1">Recent Bookings</h4>
              <p className="text-secondary small mb-0">
                Your latest service requests.
              </p>
            </div>

            <Link
              to="/bookings"
              className="btn btn-outline-primary rounded-pill px-4 btn-sm mt-3 mt-md-0"
            >
              View All
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>

          </div>

          {bookings.length === 0 ? (

            <div className="text-center py-5">

              <div className="bg-light rounded-circle d-inline-flex p-4 mb-3">
                <i className="bi bi-calendar-x display-5 text-secondary"></i>
              </div>

              <h5 className="fw-bold">No Bookings Yet</h5>

              <p className="text-secondary mb-3">
                You haven't booked any home services yet.
              </p>

              <Link to="/services" className="btn btn-primary rounded-pill px-4">
                Explore Services
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table align-middle">

                <thead>
                  <tr className="table-light">
                    <th className="py-3">Professional</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {[...bookings].reverse().slice(0, 5).map(booking => (

                    <tr key={booking.id}>

                      <td className="fw-semibold py-3">
                        <i className="bi bi-person-circle text-primary me-2"></i>
                        {booking.providerName || 'N/A'}
                      </td>

                      <td>
                        <span className="badge bg-light text-dark border px-3 py-2">
                          {booking.category || 'N/A'}
                        </span>
                      </td>

                      <td>{booking.bookingDate || 'N/A'}</td>

                      <td>{booking.bookingTime || 'N/A'}</td>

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

        <h4 className="fw-bold mb-1">Quick Actions</h4>

        <p className="text-secondary mb-4">
          Access your important customer services quickly.
        </p>

        <div className="row g-4">

          <div className="col-md-6">

            <Link
              to="/services"
              className="card border-0 shadow-sm rounded-4 text-decoration-none h-100"
            >

              <div className="card-body p-4">

                <div className="bg-primary bg-opacity-10 rounded-4 d-inline-flex p-3 mb-3">
                  <i className="bi bi-search fs-3 text-primary"></i>
                </div>

                <h5 className="fw-bold text-dark">
                  Find Professionals
                </h5>

                <p className="text-secondary small mb-0">
                  Explore services and find trusted professionals near you.
                </p>

                <div className="text-primary fw-semibold mt-3">
                  Explore Services
                  <i className="bi bi-arrow-right ms-2"></i>
                </div>

              </div>

            </Link>

          </div>

          <div className="col-md-6">

            <Link
              to="/bookings"
              className="card border-0 shadow-sm rounded-4 text-decoration-none h-100"
            >

              <div className="card-body p-4">

                <div className="bg-success bg-opacity-10 rounded-4 d-inline-flex p-3 mb-3">
                  <i className="bi bi-calendar-check fs-3 text-success"></i>
                </div>

                <h5 className="fw-bold text-dark">
                  My Bookings
                </h5>

                <p className="text-secondary small mb-0">
                  View your bookings and check their latest status.
                </p>

                <div className="text-success fw-semibold mt-3">
                  View Bookings
                  <i className="bi bi-arrow-right ms-2"></i>
                </div>

              </div>

            </Link>

          </div>

        </div>

      </div>

      {/* Booking Summary */}

      <div className="alert alert-light border rounded-4 p-3 p-md-4">

        <div className="d-flex align-items-center gap-3">

          <i className="bi bi-info-circle-fill text-primary fs-3"></i>

          <div>
            <h6 className="fw-bold mb-1">Your Booking Summary</h6>
            <p className="text-secondary small mb-0">
              You have {cancelledBookings} cancelled booking(s).
              Visit My Bookings to see your complete booking history.
            </p>
          </div>

        </div>

      </div>

    </section>

  )

}

export default Dashboard
