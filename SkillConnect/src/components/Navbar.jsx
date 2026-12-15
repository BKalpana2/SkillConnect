import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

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
    setMenuOpen(false)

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

  const closeMenu = () => setMenuOpen(false)

  const navLinkClass = ({ isActive }) =>
    `nav-link sc-nav-link ${isActive ? 'active' : ''}`

  return (
    <nav className="navbar navbar-expand-lg bg-white sticky-top sc-navbar">
      <div className="container">

        <Link
          className="navbar-brand fw-bold fs-3 text-primary"
          to="/"
          onClick={closeMenu}
        >
          <i className="bi bi-house-gear-fill me-2"></i>
          SkillConnect
        </Link>

        <button
          className={`navbar-toggler sc-toggler ${menuOpen ? 'opened' : ''}`}
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>

          <ul className="navbar-nav mx-auto gap-lg-3">

            <li className="nav-item">
              <NavLink className={navLinkClass} to="/" end onClick={closeMenu}>
                Home
              </NavLink>
            </li>

            {isLoggedIn && loggedInUser?.role === 'customer' && (
              <li className="nav-item">
                <NavLink className={navLinkClass} to="/dashboard" onClick={closeMenu}>
                  Dashboard
                </NavLink>
              </li>
            )}

            <li className="nav-item">
              <NavLink className={navLinkClass} to="/services" onClick={closeMenu}>
                Services
              </NavLink>
            </li>

            {isLoggedIn && loggedInUser?.role === 'customer' && (
              <li className="nav-item">
                <NavLink className={navLinkClass} to="/bookings" onClick={closeMenu}>
                  My Bookings
                </NavLink>
              </li>
            )}

            <li className="nav-item">
              <NavLink className={navLinkClass} to="/about" onClick={closeMenu}>
                About
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={navLinkClass} to="/contact" onClick={closeMenu}>
                Contact
              </NavLink>
            </li>

          </ul>

          <div className="d-flex align-items-center gap-3 sc-nav-actions">

            {isLoggedIn ? (
              <>
                <span className="fw-semibold text-dark sc-user-name">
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
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="btn btn-primary rounded-pill px-4"
                  onClick={closeMenu}
                >
                  Register
                </Link>
              </>
            )}

          </div>
        </div>
      </div>

      <style>{`
        .sc-navbar {
          z-index: 1030;
          min-height: 76px;
          background: #ffffff !important;
          border-bottom: 1px solid #edf1f7;
          box-shadow: 0 3px 15px rgba(20, 60, 110, 0.06);
        }

        .sc-navbar .container {
          min-height: 76px;
        }

        .sc-navbar .navbar-brand {
          letter-spacing: -0.7px;
          white-space: nowrap;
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
          white-space: nowrap;
        }

        .sc-toggler {
          border: 0 !important;
          box-shadow: none !important;
          padding: 8px;
          display: none;
        }

        .sc-toggler span {
          display: block;
          width: 25px;
          height: 2.5px;
          margin: 5px 0;
          background: #1769d2;
          border-radius: 5px;
          transition: 0.25s;
        }

        @media (max-width: 991px) {
          .sc-toggler {
            display: block;
          }

          .sc-navbar .navbar-collapse {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            width: 100%;
            padding: 12px 20px 20px;
            background: #ffffff;
            border-top: 1px solid #edf1f7;
            box-shadow: 0 12px 20px rgba(20, 60, 110, 0.10);
          }

          .sc-navbar .navbar-nav {
            gap: 3px !important;
          }

          .sc-nav-link {
            display: block;
            padding: 12px 15px !important;
            margin: 2px 0;
            border-radius: 9px;
          }

          .sc-nav-actions {
            width: 100%;
            padding-top: 15px;
            margin-top: 10px;
            border-top: 1px solid #edf1f7;
            display: flex;
            flex-direction: column;
            align-items: stretch !important;
            gap: 10px !important;
          }

          .sc-nav-actions .btn {
            width: 100%;
            padding: 11px 15px;
          }

          .sc-user-name {
            padding: 5px 0;
          }
        }

        @media (max-width: 400px) {
          .sc-navbar .navbar-brand {
            font-size: 24px !important;
          }

          .sc-navbar .container {
            padding-left: 16px;
            padding-right: 16px;
          }
        }
      `}</style>
    </nav>
  )
}

export default Navbar