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
    <div className="contact-page">

      {/* HERO SECTION */}

      <section className="contact-hero py-5">
        <div className="container py-5 text-center">

          <span className="contact-badge">
            <i className="bi bi-envelope me-2"></i>
            GET IN TOUCH
          </span>

          <h1 className="mt-4">
            Contact <span>SkillConnect</span>
          </h1>

          <p>
            Have questions or need assistance?
            We'd love to hear from you.
            Let's connect!
          </p>

        </div>
      </section>

      {/* CONTACT INFORMATION & FORM */}

      <section className="contact-content py-5">

        <div className="container py-4">

          <div className="row g-5">

            {/* CONTACT INFORMATION */}

            <div className="col-lg-5">

              <span className="contact-label">
                CONTACT INFORMATION
              </span>

              <h2 className="mt-3">
                Let's Start a Conversation
              </h2>

              <p className="text-secondary mt-3">
                Whether you are a customer looking for services
                or a professional interested in joining our
                platform, feel free to reach out to us.
              </p>

              <div className="contact-info-item mt-4">

                <div className="contact-info-icon">
                  <i className="bi bi-envelope"></i>
                </div>

                <div>
                  <h5>Email Us</h5>
                  <p>support@skillconnect.com</p>
                </div>

              </div>

              <div className="contact-info-item">

                <div className="contact-info-icon">
                  <i className="bi bi-telephone"></i>
                </div>

                <div>
                  <h5>Call Us</h5>
                  <p>Contact our support team</p>
                </div>

              </div>

              <div className="contact-info-item">

                <div className="contact-info-icon">
                  <i className="bi bi-clock"></i>
                </div>

                <div>
                  <h5>Working Hours</h5>
                  <p>Monday - Saturday</p>
                  <p>9:00 AM - 6:00 PM</p>
                </div>

              </div>

              <div className="contact-social mt-4">

                <h5>Connect With Us</h5>

                <div className="d-flex gap-3 mt-3">

                  <a href="https://www.facebook.com/" aria-label="Facebook">
                    <i className="bi bi-facebook"></i>
                  </a>

                  <a href="https://www.instagram.com/" aria-label="Instagram">
                    <i className="bi bi-instagram"></i>
                  </a>

                  <a href="https://www.linkedin.com/" aria-label="LinkedIn">
                    <i className="bi bi-linkedin"></i>
                  </a>

                </div>

              </div>

            </div>

            {/* CONTACT FORM */}

            <div className="col-lg-7">

              <div className="contact-form-card">

                <h3>Send Us a Message</h3>

                <p className="text-secondary">
                  Fill out the form below and let us know how we can help.
                </p>

                {success && (
                  <div className="alert alert-success" role="alert">
                    {success}
                  </div>
                )}

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>

                  <div className="row g-3">

                    <div className="col-md-6">

                      <label className="form-label">
                        Full Name
                      </label>

                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />

                    </div>

                    <div className="col-md-6">

                      <label className="form-label">
                        Email Address
                      </label>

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

                      <label className="form-label">
                        Subject
                      </label>

                      <input
                        type="text"
                        name="subject"
                        className="form-control"
                        placeholder="Enter subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      />

                    </div>

                    <div className="col-12">

                      <label className="form-label">
                        Message
                      </label>

                      <textarea
                        name="message"
                        className="form-control"
                        rows="5"
                        placeholder="Write your message..."
                        value={formData.message}
                        onChange={handleChange}
                        required
                      ></textarea>

                    </div>

                    <div className="col-12">

                      <button
                        type="submit"
                        className="btn btn-primary btn-lg w-100"
                        disabled={loading}
                      >
                        {loading ? 'Sending...' : 'Send Message'}

                        <i className="bi bi-send ms-2"></i>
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