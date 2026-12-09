function Footer() {

  return (
    <footer className="skillconnect-footer">

      <div className="container py-5">

        <div className="row g-4">

          {/* Brand Information */}
          <div className="col-lg-4 col-md-6">

            <h3 className="fw-bold text-white mb-3">
              <i className="bi bi-house-heart-fill me-2"></i>
              SkillConnect
            </h3>

            <p className="footer-description">
              Your trusted platform to find skilled professionals
              for all your home service needs. Quality service,
              reliable professionals and hassle-free bookings.
            </p>

            <div className="footer-social d-flex gap-3 mt-4">
              <a href="#"><i className="bi bi-facebook"></i></a>
              <a href="#"><i className="bi bi-instagram"></i></a>
              <a href="#"><i className="bi bi-linkedin"></i></a>
              <a href="#"><i className="bi bi-twitter-x"></i></a>
            </div>

          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6">

            <h5>Quick Links</h5>

            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/services">Services</a></li>
              <li><a href="/about">About Us</a></li>
              <li><a href="/contact">Contact</a></li>
            </ul>

          </div>

          {/* Services */}
          <div className="col-lg-3 col-md-6">

            <h5>Our Services</h5>

            <ul>
              <li><a href="/services">Electrical Services</a></li>
              <li><a href="/services">Plumbing</a></li>
              <li><a href="/services">Carpentry</a></li>
              <li><a href="/services">Home Cleaning</a></li>
              <li><a href="/services">AC Repair</a></li>
            </ul>

          </div>

          {/* Contact */}
          <div className="col-lg-3 col-md-6">

            <h5>Contact Us</h5>

            <ul className="footer-contact">

              <li>
                <i className="bi bi-geo-alt-fill"></i>
                Hyderabad, Telangana
              </li>

              <li>
                <i className="bi bi-envelope-fill"></i>
                support@skillconnect.com
              </li>

              <li>
                <i className="bi bi-telephone-fill"></i>
                +91 98765 43210
              </li>

            </ul>

          </div>

        </div>

        <hr className="footer-divider my-4" />

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center">

          <p className="mb-2 mb-md-0">
            © 2026 SkillConnect. All Rights Reserved.
          </p>

          <p className="mb-0">
            Made with <i className="bi bi-heart-fill text-danger"></i> for better living.
          </p>

        </div>

      </div>

    </footer>
  )
}

export default Footer