import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import heroImage from '../assets/skillconnect-hero.png'
import './Login.css'

function Login() {
  const navigate = useNavigate()

  const [user, setUser] = useState({
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setUser({
      ...user,
      [name]: value
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!user.email.trim() || !user.password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch('http://localhost:3000/users')

      if (!response.ok) {
        throw new Error('Unable to connect to the server. Please try again.')
      }

      const users = await response.json()

      const loggedInUser = users.find((registeredUser) => {
        return (
          registeredUser.email === user.email.trim().toLowerCase() &&
          registeredUser.password === user.password
        )
      })

      if (loggedInUser) {
        const userRole = loggedInUser.role || 'customer'

        const loginData = {
          id: loggedInUser.id,
          name: loggedInUser.name,
          email: loggedInUser.email,
          phone: loggedInUser.phone,
          role: userRole
        }

        localStorage.setItem('isLoggedIn', 'true')

        localStorage.setItem(
          'loggedInUser',
          JSON.stringify(loginData)
        )

        window.dispatchEvent(new Event('loginStatusChanged'))

        setSuccess(`Welcome back, ${loggedInUser.name}!`)

        setUser({
          email: '',
          password: ''
        })

        setTimeout(() => {
          if (userRole === 'customer') {
            navigate('/dashboard')
          } else if (userRole === 'provider') {
            navigate('/provider-dashboard')
          } else if (userRole === 'admin') {
            navigate('/admin-dashboard')
          } else {
            navigate('/')
          }
        }, 800)

      } else {
        setError('Invalid email or password. Please try again.')
      }

    } catch (error) {
      setError(error.message)

    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="sc-login-page">

      <div className="sc-login-container">

        {/* LEFT SIDE - PROJECT IMAGE */}

        <div className="sc-login-left">

          <div className="sc-login-image-content">

            <div className="sc-login-brand">
              <i className="bi bi-tools"></i>
              <span>SkillConnect</span>
            </div>

            <h1>
              Find the Right Professional for Every Job
            </h1>

            <p>
              Connect with trusted service professionals and
              book reliable home services with ease.
            </p>

            <div className="sc-login-features">

              <div>
                <i className="bi bi-check-circle-fill"></i>
                Trusted Professionals
              </div>

              <div>
                <i className="bi bi-check-circle-fill"></i>
                Easy Online Booking
              </div>

              <div>
                <i className="bi bi-check-circle-fill"></i>
                Convenient Voice Booking
              </div>

            </div>

            <div className="sc-login-illustration">
              <img
                src={heroImage}
                alt="SkillConnect home service professionals"
              />
            </div>

          </div>

        </div>


        {/* RIGHT SIDE - LOGIN FORM */}

        <div className="sc-login-right">

          <div className="sc-login-form-container">

            <div className="sc-login-mobile-brand">
              <i className="bi bi-tools"></i>
              SkillConnect
            </div>

            <div className="sc-login-heading">

              <div className="sc-login-icon">
                <i className="bi bi-person-circle"></i>
              </div>

              <h2>Welcome Back!</h2>

              <p>
                Login to continue with SkillConnect.
              </p>

            </div>

            {error && (
              <div className="alert alert-danger sc-login-alert">
                <i className="bi bi-exclamation-circle me-2"></i>
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success sc-login-alert">
                <i className="bi bi-check-circle me-2"></i>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* EMAIL */}

              <div className="sc-login-field">

                <label>Email Address</label>

                <div className="sc-login-input-wrapper">

                  <i className="bi bi-envelope"></i>

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={user.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />

                </div>

              </div>


              {/* PASSWORD */}

              <div className="sc-login-field">

                <label>Password</label>

                <div className="sc-login-input-wrapper">

                  <i className="bi bi-lock"></i>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your password"
                    value={user.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="sc-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>

                </div>

              </div>


              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="sc-login-button"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Logging In...
                  </>
                ) : (
                  <>
                    Login
                    <i className="bi bi-arrow-right ms-2"></i>
                  </>
                )}

              </button>

            </form>


            <div className="sc-login-register">

              <span>Don't have an account?</span>

              <Link to="/register">
                Create Account
              </Link>

            </div>

            <div className="sc-login-footer-text">
              Your trusted partner for home services.
            </div>

          </div>

        </div>

      </div>

    </section>
  )
}

export default Login