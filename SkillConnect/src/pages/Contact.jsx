import { useState } from 'react'
import API_URL from '../services/api'
import './Contact.css'

function Contact() {

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setSuccess('')
    setError('')

    try {
      const response = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          createdAt: new Date().toISOString()
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send your message.')
      }

      setSuccess('Thank you! Your message has been sent successfully.')

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      })

    } catch (err) {
      setError('Unable to send your message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ss-contact">

    <section className="ss-contact-section">

  <div className="container ss-contact-container">

    {/* SECTION HEADING */}
    <div className="ss-contact-heading text-center">

      <span className="ss-contact-label">
        CONTACT US
      </span>

      <h2>
        Let's Start a <span>Conversation.</span>
      </h2>

      <p>
        Have a question or need assistance? Reach out to us.
        We're always happy to help.
      </p>

    </div>


    <div className="row g-4 align-items-stretch">

      {/* CONTACT INFORMATION */}
      <div className="col-lg-5">

        <div className="ss-contact-info-panel">

          <h3>Get in Touch</h3>

          <p className="ss-contact-info-description">
            Whether you're looking for a service or want to
            showcase your professional skills, we're here to help.
          </p>


          <div className="ss-contact-info-card">

            <div className="ss-contact-info-icon">
              <i className="bi bi-envelope-fill"></i>
            </div>

            <div>
              <h5>Email Address</h5>
              <p>support@skillconnect.com</p>
            </div>

          </div>


          <div className="ss-contact-info-card">

            <div className="ss-contact-info-icon">
              <i className="bi bi-telephone-fill"></i>
            </div>

            <div>
              <h5>Phone Support</h5>
              <p>Contact our support team</p>
            </div>

          </div>


          <div className="ss-contact-info-card">

            <div className="ss-contact-info-icon">
              <i className="bi bi-clock-fill"></i>
            </div>

            <div>
              <h5>Working Hours</h5>
              <p>Monday - Saturday</p>
              <p>9:00 AM - 6:00 PM</p>
            </div>

          </div>


          <div className="ss-contact-social">

            <h5>Connect With Us</h5>

            <div className="d-flex gap-3">

              <a href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>

              <a href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>

              <a href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn">
                <i className="bi bi-linkedin"></i>
              </a>

            </div>

          </div>

        </div>

      </div>


      {/* CONTACT FORM */}
      <div className="col-lg-7">

        <div className="ss-contact-form-card">

          <div className="ss-contact-form-heading">
            <div>
              <h3>Send Us a Message</h3>
              <p>Fill in the details below and we'll get back to you.</p>
            </div>
          </div>


          {success && (
            <div className="alert alert-success" role="alert">
              <i className="bi bi-check-circle-fill me-2"></i>
              {success}
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-circle-fill me-2"></i>
              {error}
            </div>
          )}


          <form onSubmit={handleSubmit}>

            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">Full Name</label>

                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>


              <div className="col-md-6">
                <label className="form-label">Email Address</label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>


              <div className="col-12">
                <label className="form-label">Subject</label>

                <input
                  type="text"
                  name="subject"
                  className="form-control"
                  placeholder="What is your message about?"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>


              <div className="col-12">
                <label className="form-label">Your Message</label>

                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  placeholder="Tell us how we can help you..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>


              <div className="col-12">

                <button
                  type="submit"
                  className="ss-contact-submit"
                  disabled={loading}
                >
                  {loading ? 'Sending Message...' : 'Send Message'}

                  <i className="bi bi-arrow-right"></i>
                </button>

              </div>

            </div>

          </form>

        </div>

      </div>

    </div>

  </div>

</section>

   

    </div>
  )
}

export default Contact