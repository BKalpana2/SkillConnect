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

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('loggedInUser')

    setIsLoggedIn(false)
    setLoggedInUser(null)

    navigate('/login')
  }

  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true')

      setLoggedInUser(
        JSON.parse(localStorage.getItem('loggedInUser') || 'null')
      )
    }

    window.addEventListener('storage', updateLoginStatus)
    window.addEventListener('loginStatusChanged', updateLoginStatus)

    return () => {
      window.removeEventListener('storage', updateLoginStatus)
      window.removeEventListener('loginStatusChanged', updateLoginStatus)
    }
  }, [])

  const navLinkClass = ({ isActive }) =>
    `nav-link sc-nav-link ${isActive ? 'active' : ''}`

  return (
    
    <>
      <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top sc-navbar">
        <div className="container">

          <Link className="navbar-brand fw-bold fs-3 text-primary" to="/">
            
             <i className="bi bi-house-gear-fill me-2"></i>
            SkillConnect
          </Link>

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

          <div className="collapse navbar-collapse" id="navbarMenu">

            <ul className="navbar-nav mx-auto gap-lg-3">

              <li className="nav-item">
                <NavLink className={navLinkClass} to="/" end>
                  Home
                </NavLink>
              </li>

              {isLoggedIn && loggedInUser?.role === 'customer' && (
                <li className="nav-item">
                  <NavLink className={navLinkClass} to="/dashboard">
            
                    Dashboard
                  </NavLink>
                </li>
              )}

              <li className="nav-item">
                <NavLink className={navLinkClass} to="/services">
                  Services
                </NavLink>
              </li>

              {isLoggedIn && loggedInUser?.role === 'customer' && (
                <li className="nav-item">
                  <NavLink className={navLinkClass} to="/bookings">
            
                    My Bookings
                  </NavLink>
                </li>
              )}

              <li className="nav-item">
                <NavLink className={navLinkClass} to="/about">
                  About
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink className={navLinkClass} to="/contact">
                  Contact
                </NavLink>
              </li>

            </ul>

            <div className="d-flex align-items-center gap-3 flex-wrap sc-nav-actions">

              {isLoggedIn ? (
                <>
                  <span className="fw-semibold text-dark">
                    <i className="bi bi-person-circle text-primary me-2"></i>
                    {loggedInUser?.name}
                  </span>

                  <button
                    className="btn btn-outline-danger rounded-pill px-4"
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
                    className="btn btn-outline-primary rounded-pill px-4"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="btn btn-primary rounded-pill px-4"
                  >
                    Register
                  </Link>
                </>
              )}

            </div>

          </div>
        </div>
      </nav>

      <style>{`
        .sc-navbar {
          z-index: 1030;
          min-height: 76px;
          border-bottom: 1px solid #edf1f7;
        }

        .sc-navbar .navbar-brand {
          letter-spacing: -0.7px;
        }

        .sc-nav-link {
          color: #475569 !important;
          font-weight: 600;
          padding: 10px 13px !important;
          border-radius: 9px;
          transition: all 0.25s ease;
        }

        .sc-nav-link:hover,
        .sc-nav-link.active {
          color: #0d6efd !important;
          background: #eff6ff;
        }

        .sc-nav-actions .btn {
          font-weight: 600;
          transition: all 0.25s ease;
        }

        .sc-nav-actions .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(13, 110, 253, 0.2);
        }

        @media (max-width: 991px) {
          .sc-nav-actions {
            padding: 15px 0;
          }

          .sc-nav-link {
            margin: 3px 0;
          }
        }
      `}</style>
    </>
  )
}

export default Navbar
