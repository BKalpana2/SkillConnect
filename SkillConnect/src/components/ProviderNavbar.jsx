
import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

function ProviderNavbar() {
  const navigate = useNavigate()

  const [loggedInUser, setLoggedInUser] = useState(
    JSON.parse(localStorage.getItem('loggedInUser') || 'null')
  )

  useEffect(() => {
    const updateUser = () => {
      setLoggedInUser(
        JSON.parse(localStorage.getItem('loggedInUser') || 'null')
      )
    }

    window.addEventListener('storage', updateUser)
    window.addEventListener('loginStatusChanged', updateUser)

    return () => {
      window.removeEventListener('storage', updateUser)
      window.removeEventListener('loginStatusChanged', updateUser)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('loggedInUser')

    navigate('/login')
    window.location.reload()
  }

  const navLinkClass = ({ isActive }) =>
    `nav-link provider-nav-link ${isActive ? 'active' : ''}`

  return (
    <>
      <nav className="navbar navbar-expand-lg bg-white sticky-top provider-navbar">
        <div className="container">

          {/* BRAND */}
          <Link className="navbar-brand provider-brand" to="/">
            <i className="bi bi-house-gear-fill"></i>
            <span>SkillConnect</span>
          </Link>

          {/* MOBILE MENU */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#providerNavbarMenu"
            aria-controls="providerNavbarMenu"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className="collapse navbar-collapse"
            id="providerNavbarMenu"
          >

            {/* NAVIGATION */}
            <ul className="navbar-nav mx-auto gap-lg-2">

              <li className="nav-item">
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink
                  to="/provider-dashboard"
                  end
                  className={navLinkClass}
                >
                  Dashboard
                </NavLink>
              </li>

              <li className="nav-item">
                <Link
                  to="/provider-dashboard#my-services"
                  className="nav-link provider-nav-link"
                >
                  My Services
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/provider-dashboard#customer-bookings"
                  className="nav-link provider-nav-link"
                >
                  Bookings
                </Link>
              </li>

              <li className="nav-item">
                <NavLink to="/about" className={navLinkClass}>
                  About
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink to="/contact" className={navLinkClass}>
                  Contact
                </NavLink>
              </li>

            </ul>

            {/* PROFILE AND LOGOUT */}
            <div className="provider-nav-actions">

              <span className="provider-user">
                <i className="bi bi-person-circle"></i>
                {loggedInUser?.name || 'Professional'}
              </span>

              <button
                className="provider-logout-btn"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right"></i>
                Logout
              </button>

            </div>

          </div>
        </div>
      </nav>

      <style>{`
        .provider-navbar {
          min-height: 65px;
          background: #ffffff !important;
          border-bottom: 1px solid #e5edf8;
          box-shadow: 0 3px 15px rgba(30, 64, 120, 0.05);
          z-index: 1030;
        }

        .provider-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #172554 !important;
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -1px;
          padding: 0 !important;
        }

        .provider-brand i {
          color: #2563eb;
          font-size: 36px;
          line-height: 1;
        }

        .provider-nav-link {
          color: #475569 !important;
          font-size: 14px;
          font-weight: 600;
          padding: 10px 12px !important;
          border-radius: 9px;
          transition: 0.25s ease;
        }

        .provider-nav-link:hover,
        .provider-nav-link.active {
          color: #2563eb !important;
          background: #eff6ff;
        }

        .provider-nav-actions {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .provider-user {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1e293b;
          font-size: 14px;
          font-weight: 700;
        }

        .provider-user i {
          color: #2563eb;
          font-size: 21px;
        }

        .provider-logout-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 17px;
          border: 1px solid #dbeafe;
          border-radius: 25px;
          background: #eff6ff;
          color: #2563eb;
          font-weight: 600;
          transition: 0.25s ease;
        }

        .provider-logout-btn:hover {
          background: #2563eb;
          color: #ffffff;
          border-color: #2563eb;
        }

        @media (max-width: 991px) {
          .provider-navbar {
            height: auto;
          }

          .provider-navbar .navbar-collapse {
            padding: 12px 0 16px;
          }

          .provider-nav-link {
            margin: 3px 0;
          }

          .provider-nav-actions {
            padding-top: 12px;
            flex-wrap: wrap;
          }
        }

        @media (max-width: 576px) {
          .provider-brand {
            font-size: 21px;
          }

          .provider-brand i {
            font-size: 31px;
          }
        }
      `}</style>
    </>
  )
}

export default ProviderNavbar
