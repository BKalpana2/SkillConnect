import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login() {

  const navigate = useNavigate()

  const [user, setUser] = useState({
    email: '',
    password: ''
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

  // Handle login form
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

        // Existing accounts without a role are treated as customers
        const userRole = loggedInUser.role || 'customer'

        // Prepare login information
        const loginData = {
          id: loggedInUser.id,
          name: loggedInUser.name,
          email: loggedInUser.email,
          phone: loggedInUser.phone,
          role: userRole
        }

        // Store login information
        localStorage.setItem('isLoggedIn', 'true')

        localStorage.setItem(
          'loggedInUser',
          JSON.stringify(loginData)
        )

        // Notify Navbar about login changes
        window.dispatchEvent(new Event('loginStatusChanged'))

        setSuccess(`Welcome back, ${loggedInUser.name}!`)

        console.log('Logged In User:', loginData)

        // Clear form
        setUser({
          email: '',
          password: ''
        })

        // Navigate according to role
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

    <section className="container py-5">

      <div className="row justify-content-center">

        <div className="col-lg-5 col-md-7">

          <div className="card border-0 shadow-lg rounded-4">

            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">

                <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                  <i className="bi bi-person-circle fs-2 text-primary"></i>
                </div>

                <h2 className="fw-bold">
                  Welcome Back!
                </h2>

                <p className="text-secondary">
                  Login to continue with SkillConnect.
                </p>

              </div>

              {error && (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success">
                  <i className="bi bi-check-circle me-2"></i>
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>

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

                <div className="mb-4">

                  <label className="form-label fw-semibold">
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    className="form-control form-control-lg"
                    placeholder="Enter your password"
                    value={user.password}
                    onChange={handleChange}
                  />

                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 rounded-3"
                  disabled={loading}
                >

                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Logging In...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Login
                    </>
                  )}

                </button>

              </form>

              <div className="text-center mt-4">

                <span className="text-secondary">
                  Don't have an account?
                </span>

                <Link
                  to="/register"
                  className="text-primary fw-semibold text-decoration-none ms-1"
                >
                  Register
                </Link>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  )

}

export default Login