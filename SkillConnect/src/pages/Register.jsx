import { useState } from 'react'
import { Link } from 'react-router-dom'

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

  // Handle input changes
  const handleChange = (event) => {

    const { name, value } = event.target

    setUser({
      ...user,
      [name]: value
    })

  }

  // Handle registration form
  const handleSubmit = async (event) => {

    event.preventDefault()

    setError('')
    setSuccess('')

    // Validate empty fields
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

    // Validate password length
    if (user.password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    // Validate password matching
    if (user.password !== user.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    // Validate phone number
    if (!/^[0-9]{10}$/.test(user.phone)) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }

    try {

      setLoading(true)

      // Prepare user data
      const newUser = {
        name: user.name.trim(),
        email: user.email.trim().toLowerCase(),
        phone: user.phone.trim(),
        password: user.password
      }

      // POST API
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

      const data = await response.json()

      console.log('Registered User:', data)

      setSuccess('Account created successfully!')

      // Clear form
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

    <section className="container py-5">

      <div className="row justify-content-center">

        <div className="col-lg-6 col-md-8">

          <div className="card border-0 shadow-lg rounded-4">

            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">

                <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                  <i className="bi bi-person-plus-fill fs-2 text-primary"></i>
                </div>

                <h2 className="fw-bold">
                  Create Your Account
                </h2>

                <p className="text-secondary">
                  Join SkillConnect and get started.
                </p>

              </div>

              {/* Error Message */}

              {error && (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  {error}
                </div>
              )}

              {/* Success Message */}

              {success && (
                <div className="alert alert-success">
                  <i className="bi bi-check-circle me-2"></i>
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                {/* Full Name */}

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    className="form-control form-control-lg"
                    placeholder="Enter your full name"
                    value={user.name}
                    onChange={handleChange}
                  />

                </div>

                {/* Email */}

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control form-control-lg"
                    placeholder="Enter your email"
                    value={user.email}
                    onChange={handleChange}
                  />

                </div>

                {/* Phone */}

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    className="form-control form-control-lg"
                    placeholder="Enter your 10-digit phone number"
                    value={user.phone}
                    onChange={handleChange}
                  />

                </div>

                {/* Password */}

                <div className="mb-3">

                  <label className="form-label fw-semibold">
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    className="form-control form-control-lg"
                    placeholder="Create a password"
                    value={user.password}
                    onChange={handleChange}
                  />

                </div>

                {/* Confirm Password */}

                <div className="mb-4">

                  <label className="form-label fw-semibold">
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control form-control-lg"
                    placeholder="Confirm your password"
                    value={user.confirmPassword}
                    onChange={handleChange}
                  />

                </div>

                {/* Register Button */}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 rounded-3"
                  disabled={loading}
                >

                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-plus me-2"></i>
                      Create Account
                    </>
                  )}

                </button>

              </form>

              <div className="text-center mt-4">

                <span className="text-secondary">
                  Already have an account?
                </span>

                <Link
                  to="/login"
                  className="text-primary fw-semibold text-decoration-none ms-1"
                >
                  Login
                </Link>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  )

}

export default Register