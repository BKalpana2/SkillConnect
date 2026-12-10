import { Link } from 'react-router-dom'
import './About.css'

function About() {

  const values = [
    {
      icon: 'bi-shield-check',
      title: 'Trust & Safety',
      description: 'We aim to make finding and connecting with service professionals a reliable experience.'
    },
    {
      icon: 'bi-star',
      title: 'Quality Service',
      description: 'We help customers discover professionals who match their service requirements.'
    },
    {
      icon: 'bi-clock',
      title: 'Convenience',
      description: 'Find the services you need through one simple and accessible platform.'
    },
    {
      icon: 'bi-people',
      title: 'Community',
      description: 'We connect customers and skilled professionals to create valuable opportunities.'
    }
  ]

  return (
    <div className="about-page">

      {/* HERO SECTION */}

      <section className="about-hero py-5">
        <div className="container py-5">

          <div className="row align-items-center">

            <div className="col-lg-7">

              <span className="about-badge">
                <i className="bi bi-info-circle me-2"></i>
                ABOUT SKILLCONNECT
              </span>

              <h1 className="about-heading mt-4">
                Connecting Skills,
                <span> Creating Opportunities.</span>
              </h1>

              <p className="about-description mt-4">
                SkillConnect is a platform designed to connect customers
                with skilled professionals for their everyday service needs.
                We make discovering and connecting with the right
                professionals easier and more convenient.
              </p>

              <div className="d-flex gap-3 mt-4 flex-wrap">

                <Link to="/services" className="btn btn-primary btn-lg">
                  Explore Services
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>

                <Link to="/register" className="btn btn-outline-primary btn-lg">
                  Join SkillConnect
                </Link>

              </div>

            </div>

            <div className="col-lg-5 mt-5 mt-lg-0">

              <div className="about-hero-card">

                <div className="about-hero-icon">
                  <i className="bi bi-people-fill"></i>
                </div>

                <h3>Skills Meet Opportunities</h3>

                <p>
                  Bringing customers and skilled professionals
                  together through one platform.
                </p>

                <div className="about-hero-decoration">
                  <i className="bi bi-tools"></i>
                  <i className="bi bi-lightning-charge"></i>
                  <i className="bi bi-house-check"></i>
                </div>

              </div>

            </div>

          </div>

        </div>
      </section>


      {/* WHO WE ARE */}

      <section className="about-who py-5">

        <div className="container py-4">

          <div className="row align-items-center">

            <div className="col-lg-6 mb-4 mb-lg-0">

              <span className="about-label">WHO WE ARE</span>

              <h2 className="mt-3">
                Making Service Connections Simple
              </h2>

              <p className="text-secondary mt-3">
                Finding the right professional for everyday services
                should not be complicated.
              </p>

              <p className="text-secondary">
                SkillConnect brings customers and skilled professionals
                together in one convenient platform. Whether you need
                an electrician, plumber, carpenter, painter or other
                service professional, our platform helps you discover
                suitable service providers.
              </p>

              <p className="text-secondary">
                Our goal is to simplify the way people discover
                services while helping skilled professionals
                connect with potential customers.
              </p>

            </div>

            <div className="col-lg-6">

              <div className="about-info-card">

                <div className="about-info-icon">
                  <i className="bi bi-house-heart-fill"></i>
                </div>

                <h3>Your Services, One Platform</h3>

                <p>
                  Discover professionals for your everyday needs
                  without searching across multiple platforms.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* MISSION AND VISION */}

      <section className="about-mission py-5">

        <div className="container py-4">

          <div className="text-center mb-5">

            <span className="about-label">OUR PURPOSE</span>

            <h2 className="mt-3">
              Our Mission & Vision
            </h2>

            <p className="text-secondary">
              Building meaningful connections through skills and services.
            </p>

          </div>

          <div className="row g-4">

            <div className="col-md-6">

              <div className="about-purpose-card h-100">

                <div className="purpose-icon">
                  <i className="bi bi-bullseye"></i>
                </div>

                <h4>Our Mission</h4>

                <p>
                  To simplify service discovery by connecting customers
                  with skilled professionals and providing professionals
                  with opportunities to showcase their skills.
                </p>

              </div>

            </div>

            <div className="col-md-6">

              <div className="about-purpose-card h-100">

                <div className="purpose-icon">
                  <i className="bi bi-eye"></i>
                </div>

                <h4>Our Vision</h4>

                <p>
                  To build a trusted and accessible platform where
                  customers can discover services and skilled
                  professionals can grow their opportunities.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* OUR VALUES */}

      <section className="about-values py-5">

        <div className="container py-4">

          <div className="text-center mb-5">

            <span className="about-label">WHAT WE BELIEVE IN</span>

            <h2 className="mt-3">Our Core Values</h2>

            <p className="text-secondary">
              The principles that guide SkillConnect.
            </p>

          </div>

          <div className="row g-4">

            {values.map((value, index) => (

              <div className="col-sm-6 col-lg-3" key={index}>

                <div className="about-value-card h-100">

                  <div className="value-icon">
                    <i className={`bi ${value.icon}`}></i>
                  </div>

                  <h5>{value.title}</h5>

                  <p>{value.description}</p>

                </div>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* CALL TO ACTION */}

      <section className="about-cta py-5">

        <div className="container py-4 text-center">

          <h2>Ready to Connect?</h2>

          <p>
            Discover skilled professionals or showcase your skills
            with SkillConnect.
          </p>

          <div className="d-flex justify-content-center gap-3 flex-wrap mt-4">

            <Link to="/services" className="btn btn-light btn-lg">
              Find a Professional
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>

            <Link to="/register" className="btn btn-outline-light btn-lg">
              Get Started
            </Link>

          </div>

        </div>

      </section>

    </div>
  )
}

export default About