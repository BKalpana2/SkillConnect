import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Register.css'

function Register() {
  const [user, setUser] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setUser({ ...user, [name]: value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !user.name.trim() ||
      !user.email.trim() ||
      !user.phone.trim() ||
      !user.password ||
      !user.confirmPassword
    ) {
      setError('Please fill in all fields.')
      return
    }

    if (user.password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (user.password !== user.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!/^[0-9]{10}$/.test(user.phone)) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }

    try {
      setLoading(true)

      const newUser = {
        name: user.name.trim(),
        email: user.email.trim().toLowerCase(),
        phone: user.phone.trim(),
        password: user.password,
        role: 'customer'
      }

      const response = await fetch('http://localhost:3000/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
      })

      if (!response.ok) {
        throw new Error('Registration failed. Please try again.')
      }

      await response.json()

      setSuccess('Customer account created successfully!')

      setUser({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
      })

    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="sc-register-page">
      <div className="sc-register-card">

        <div className="sc-register-header">
          <div className="sc-register-icon">
            <i className="bi bi-person-plus-fill"></i>
          </div>

          <h2>Create Your Account</h2>
          <p>Join SkillConnect and book trusted professionals.</p>
        </div>

        {error && (
          <div className="sc-register-alert error">
            <i className="bi bi-exclamation-circle-fill"></i>
            {error}
          </div>
        )}

        {success && (
          <div className="sc-register-alert success">
            <i className="bi bi-check-circle-fill"></i>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="sc-register-grid">

            <div className="sc-register-field full-width">
              <label>Full Name</label>
              <div className="sc-register-input">
                <i className="bi bi-person"></i>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={user.name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="sc-register-field full-width">
              <label>Email Address</label>
              <div className="sc-register-input">
                <i className="bi bi-envelope"></i>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={user.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="sc-register-field full-width">
              <label>Phone Number</label>
              <div className="sc-register-input">
                <i className="bi bi-telephone"></i>
                <input
                  type="tel"
                  name="phone"
                  maxLength="10"
                  placeholder="Enter 10-digit phone number"
                  value={user.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="sc-register-field">
              <label>Password</label>
              <div className="sc-register-input">
                <i className="bi bi-lock"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create password"
                  value={user.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="sc-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>

            <div className="sc-register-field">
              <label>Confirm Password</label>
              <div className="sc-register-input">
                <i className="bi bi-shield-lock"></i>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={user.confirmPassword}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="sc-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label="Toggle confirm password visibility"
                >
                  <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>

          </div>

          <button
            type="submit"
            className="sc-register-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <i className="bi bi-arrow-right ms-2"></i>
              </>
            )}
          </button>
        </form>

        <div className="sc-register-login">
          Already have an account?
          <Link to="/login"> Login</Link>
        </div>

      </div>
    </section>
  )
}

export default Register