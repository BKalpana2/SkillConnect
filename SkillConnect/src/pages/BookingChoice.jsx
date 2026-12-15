import { useNavigate, useParams } from 'react-router-dom'

function BookingChoice() {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <section className="container py-5">
      <div className="text-center mb-5">
        <span className="text-primary fw-bold">SKILLCONNECT BOOKING</span>
        <h2 className="fw-bold mt-2">How would you like to book?</h2>
        <p className="text-secondary">
          Choose the booking method that is comfortable for you.
        </p>
      </div>

      <div className="row justify-content-center g-4">
        <div className="col-md-5">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-4 text-center">
            <div className="mb-3">
              <i className="bi bi-pencil-square text-primary"
                style={{ fontSize: '55px' }}></i>
            </div>

            <h4 className="fw-bold">Text Booking</h4>

            <p className="text-secondary">
              Fill in your booking details using the form.
              Review everything before confirming.
            </p>

            <ul className="list-unstyled text-secondary text-start mx-auto">
              <li className="mb-2">
                <i className="bi bi-check-circle-fill text-success me-2"></i>
                Enter details manually
              </li>
              <li className="mb-2">
                <i className="bi bi-check-circle-fill text-success me-2"></i>
                Select date and time
              </li>
              <li>
                <i className="bi bi-check-circle-fill text-success me-2"></i>
                Review and confirm
              </li>
            </ul>

            <button
              className="btn btn-primary w-100 mt-auto py-2"
              onClick={() => navigate(`/text-book/${id}`)}
            >
              Continue with Text Booking
              <i className="bi bi-arrow-right ms-2"></i>
            </button>
          </div>
        </div>

        <div className="col-md-5">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-4 text-center">
            <div className="mb-3">
              <i className="bi bi-mic-fill text-primary"
                style={{ fontSize: '55px' }}></i>
            </div>

            <h4 className="fw-bold">Voice Booking</h4>

            <p className="text-secondary">
              Speak your booking details instead of typing.
              Your spoken details will be added to the form.
            </p>

            <ul className="list-unstyled text-secondary text-start mx-auto">
              <li className="mb-2">
                <i className="bi bi-check-circle-fill text-success me-2"></i>
                English and Hindi support
              </li>
              <li className="mb-2">
                <i className="bi bi-check-circle-fill text-success me-2"></i>
                Speak your booking details
              </li>
              <li>
                <i className="bi bi-check-circle-fill text-success me-2"></i>
                Listen and confirm by voice
              </li>
            </ul>

            <button
              className="btn btn-outline-primary w-100 mt-auto py-2"
              onClick={() => navigate(`/voice-book/${id}`)}
            >
              Continue with Voice Booking
              <i className="bi bi-arrow-right ms-2"></i>
            </button>
          </div>
        </div>
      </div>

      <div className="text-center mt-4">
        <button
          className="btn btn-link text-secondary text-decoration-none"
          onClick={() => navigate(`/provider/${id}`)}
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Professional Details
        </button>
      </div>
    </section>
  )
}

export default BookingChoice