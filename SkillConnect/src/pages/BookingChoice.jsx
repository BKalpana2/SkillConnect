import { useNavigate, useParams } from 'react-router-dom'
import './BookingChoice.css'

function BookingChoice() {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <section className="sc-booking-choice-page">

      <div className="booking-choice-container">

        {/* Page Heading */}
        <div className="booking-choice-heading">
          <span className="booking-choice-badge">
            <i className="bi bi-calendar-check me-2"></i>
            SKILLCONNECT BOOKING
          </span> 

          <h2>How Would You Like to Book?</h2>

        </div>

        {/* Booking Cards */}
        <div className="booking-choice-grid">

          {/* Text Booking */}
          <div className="booking-method-card text-method">

            <div className="booking-card-top">
              <div className="booking-method-icon">
                <i className="bi bi-pencil-square"></i>
              </div>

              <span className="booking-method-label">
                EASY & SIMPLE
              </span>
            </div>

            <h3>Text Booking</h3>

            <p className="booking-method-description">
              Prefer typing? Enter your booking details through
              our simple form and review everything before confirming.
            </p>

            <div className="booking-method-divider"></div>

            <h6 className="booking-features-title">
              What you can do
            </h6>

            <ul className="booking-features">
              <li>
                <i className="bi bi-check-circle-fill"></i>
                Enter your booking details manually
              </li>

              <li>
                <i className="bi bi-check-circle-fill"></i>
                Select your preferred date and time
              </li>

              <li>
                <i className="bi bi-check-circle-fill"></i>
                Review details before confirmation
              </li>
            </ul>

            <button
              className="booking-method-button text-booking-button"
              onClick={() => navigate(`/text-book/${id}`)}
            >
              Continue with Text Booking
              <i className="bi bi-arrow-right"></i>
            </button>

          </div>

          {/* Voice Booking */}
          <div className="booking-method-card voice-method">

            <div className="booking-card-top">
              <div className="booking-method-icon">
                <i className="bi bi-mic-fill"></i>
              </div>

              <span className="booking-method-label">
                ACCESSIBLE BOOKING
              </span>
            </div>

            <h3>Voice Booking</h3>

            <p className="booking-method-description">
              Prefer speaking? Simply tell us your booking details.
              Our voice assistant helps you complete your booking.
            </p>

            <div className="booking-method-divider"></div>

            <h6 className="booking-features-title">
              What you can do
            </h6>

            <ul className="booking-features">
              <li>
                <i className="bi bi-check-circle-fill"></i>
                English and Hindi language support
              </li>

              <li>
                <i className="bi bi-check-circle-fill"></i>
                Speak your booking details naturally
              </li>

              <li>
                <i className="bi bi-check-circle-fill"></i>
                Listen to details and confirm by voice
              </li>
            </ul>

            <button
              className="booking-method-button voice-booking-button"
              onClick={() => navigate(`/voice-book/${id}`)}
            >
              Continue with Voice Booking
              <i className="bi bi-arrow-right"></i>
            </button>

          </div>

        </div>

        {/* Back Button */}
        <div className="booking-choice-back">
          <button onClick={() => navigate(`/provider/${id}`)}>
            <i className="bi bi-arrow-left"></i>
            Back to Professional Details
          </button>
        </div>

      </div>
    </section>
  )
}

export default BookingChoice