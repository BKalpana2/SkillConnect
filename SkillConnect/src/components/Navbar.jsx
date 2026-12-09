import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

function Navbar() {

  const navigate = useNavigate()

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem('isLoggedIn') === 'true'
  )

  const [loggedInUser, setLoggedInUser] = useState(
    JSON.parse(localStorage.getItem('loggedInUser') || 'null')
  )

  // Handle logout
  const handleLogout = () => {

    // Remove login information
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('loggedInUser')

    // Update Navbar state
    setIsLoggedIn(false)
    setLoggedInUser(null)

    // Navigate to Login page
    navigate('/login')

  }

  // Listen for localStorage changes from other tabs
  useEffect(() => {

    const handleStorageChange = () => {

      setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true')

      setLoggedInUser(
        JSON.parse(localStorage.getItem('loggedInUser') || 'null')
      )

    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }

  }, [])

  return (

    <nav className="navbar navbar-expand-lg bg-white shadow-sm py-3">

      <div className="container">

        {/* Logo */}

        <Link className="navbar-brand fw-bold fs-3 text-primary" to="/">
          <i className="bi bi-tools me-2"></i>
          SkillConnect
        </Link>

        {/* Mobile Toggle */}

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
          aria-controls="navbarMenu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Links */}

        <div className="collapse navbar-collapse" id="navbarMenu">

          <ul className="navbar-nav mx-auto gap-lg-3">

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold text-primary' : ''}`
                }
                to="/"
                end
              >
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold text-primary' : ''}`
                }
                to="/dashboard"
              >
                <i className="bi bi-grid me-1"></i>
                Dashboard
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold text-primary' : ''}`
                }
                to="/services"
              >
                Services
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold text-primary' : ''}`
                }
                to="/bookings"
              >
                My Bookings
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold text-primary' : ''}`
                }
                to="/about"
              >
                About
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold text-primary' : ''}`
                }
                to="/contact"
              >
                Contact
              </NavLink>
            </li>

          </ul>

          {/* Authentication Buttons */}

          <div className="d-flex align-items-center gap-2">

            {isLoggedIn ? (

              <>

                <span className="fw-semibold text-dark">
                  <i className="bi bi-person-circle text-primary me-2"></i>
                  {loggedInUser?.name}
                </span>

                <button
                  className="btn btn-outline-danger px-4"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout
                </button>

              </>

            ) : (

              <>

                <Link
                  to="/login"
                  className="btn btn-outline-primary px-4"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="btn btn-primary px-4"
                >
                  Register
                </Link>

              </>

            )}

          </div>

        </div>

      </div>

    </nav>

  )

}

export default Navbar