import { Link } from 'react-router-dom'
import './About.css'

function About() {
  const services = [
    {
      icon: 'bi-lightning-charge-fill',
      title: 'Electrical',
      description: 'Expert assistance',
      image:
        'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600'
    },
    {
      icon: 'bi-wrench-adjustable',
      title: 'Plumbing',
      description: 'Reliable solutions',
      image:
        'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600'
    },
    {
      icon: 'bi-stars',
      title: 'Home Cleaning',
      description: 'Care for your home',
      image:
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600'
    },
    {
      icon: 'bi-hammer',
      title: 'Carpentry',
      description: 'Skilled workmanship',
      image:
        'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=600'
    }
  ]

  const steps = [
    {
      number: '01',
      icon: 'bi-search',
      title: 'Explore Services',
      description:
        'Browse service categories and find the work you need help with.'
    },
    {
      number: '02',
      icon: 'bi-person-check',
      title: 'Choose a Professional',
      description:
        'Discover skilled professionals and review their details.'
    },
    {
      number: '03',
      icon: 'bi-calendar-check',
      title: 'Book Your Service',
      description:
        'Book your preferred professional and manage your requests.'
    }
  ]

  const values = [
    {
      icon: 'bi-shield-check',
      title: 'Trust & Safety',
      description:
        'Making it easier to discover professionals for your service needs.'
    },
    {
      icon: 'bi-award',
      title: 'Quality Service',
      description:
        'Helping customers find professionals with suitable skills.'
    },
    {
      icon: 'bi-lightning-charge',
      title: 'Convenience',
      description:
        'Discover multiple home services through one simple platform.'
    },
    {
      icon: 'bi-people',
      title: 'Community',
      description:
        'Bringing customers and skilled professionals together.'
    }
  ]

  return (
    <main className="ss-about">

      {/* HERO SECTION */}

      <section className="ss-hero">
        <div className="container ss-container">
          <div className="row align-items-center">

            <div className="col-lg-6">
              <div className="ss-hero-content">

                <span className="ss-eyebrow">
                  <i className="bi bi-stars"></i>
                  ABOUT SKILLSERVICE
                </span>

                <h1>
                  Making Everyday
                  <br />
                  Service Connections
                  <span> Easier.</span>
                </h1>

                <p>
                  Find the right person for your home service needs.
                  SkillService connects customers with skilled
                  professionals, making everyday tasks simpler
                  and more convenient.
                </p>

                <div className="ss-hero-buttons">
                  <Link to="/services" className="ss-btn-primary">
                    Explore Services
                    <i className="bi bi-arrow-right"></i>
                  </Link>

                  <Link to="/register" className="ss-btn-outline">
                    Join Our Community
                    <i className="bi bi-arrow-up-right"></i>
                  </Link>
                </div>

                <div className="ss-hero-trust">
                  <i className="bi bi-shield-check"></i>
                  <span>
                    Connecting customers with skilled professionals.
                  </span>
                </div>

              </div>
            </div>

            <div className="col-lg-6">
              <div className="ss-hero-visual">

                <div className="ss-photo-grid">

                  {services.map((service, index) => (
                    <div
                      className={`ss-photo-card ss-photo-${index + 1}`}
                      key={service.title}
                      style={{
                        backgroundImage: `url("${service.image}")`
                      }}
                    >
                      <div className="ss-photo-overlay">
                        <i className={`bi ${service.icon}`}></i>
                        <div>
                          <strong>{service.title}</strong>
                          <span>{service.description}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                </div>

                <div className="ss-center-logo">
                  <div className="ss-logo-icon">
                    <i className="bi bi-house-heart-fill"></i>
                  </div>
                  <strong>SkillService</strong>
                  <span>Connecting People</span>
                </div>

                <div className="ss-visual-decoration ss-decoration-one"></div>
                <div className="ss-visual-decoration ss-decoration-two"></div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* WHO WE ARE */}

     <section className="ss-who">
  <div className="container ss-container">

    {/* Separate Section Heading */}
    <div className="ss-section-heading text-center mb-5">
      <span className="ss-section-label">ABOUT SKILLSERVICE</span>
      <h2>Who We Are</h2>
    </div>

    <div className="row align-items-center g-5">

      {/* Image */}
      <div className="col-lg-6">
        <div className="ss-who-visual">

          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900"
            alt="Beautiful home interior"
          />

          <div className="ss-who-floating">
            <div className="ss-who-floating-icon">
              <i className="bi bi-house-check-fill"></i>
            </div>
            <div>
              <strong>One Platform</strong>
              <span>Multiple Home Services</span>
            </div>
          </div>

        </div>
      </div>

      {/* Content */}
      <div className="col-lg-6">
        <div className="ss-who-content">

          <h2>
            Bringing Skills
            <span> & People Together.</span>
          </h2>

          <p>
            Finding the right person for a home service
            should not be complicated. SkillService makes
            the process simple.
          </p>

          <p>
            Customers can explore different service
            categories, discover skilled professionals
            and book services according to their needs.
          </p>

          <p>
            Professionals can showcase their skills,
            connect with customers and discover
            new opportunities.
          </p>

          <div className="ss-who-highlight">
            <i className="bi bi-lightbulb-fill"></i>
            <div>
              <strong>Our Approach</strong>
              <span>
                Making service discovery easy and accessible
                for everyone.
              </span>
            </div>
          </div>

        </div>
      </div>

    </div>
  </div>
</section>

      {/* HOW IT WORKS */}

      <section className="ss-process">
        <div className="container ss-container">

          <div className="ss-section-heading">
            <span className="ss-section-label">
              SIMPLE & CONVENIENT
            </span>
            <h2>How SkillService Works</h2>
            <p>
              Three simple steps to connect with the right professional.
            </p>
          </div>

          <div className="row g-4">

            {steps.map((step) => (
              <div className="col-md-4" key={step.number}>
                <div className="ss-step-card">

                  <span className="ss-step-number">
                    {step.number}
                  </span>

                  <div className="ss-step-icon">
                    <i className={`bi ${step.icon}`}></i>
                  </div>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>

                  <div className="ss-step-bottom">
                    STEP {step.number}
                    <i className="bi bi-arrow-up-right"></i>
                  </div>

                </div>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* MISSION AND VISION */}

      <section className="ss-purpose">
        <div className="container ss-container">

          <div className="ss-section-heading">
            <span className="ss-section-label">
              OUR PURPOSE
            </span>
            <h2>What Drives SkillService</h2>
            <p>
              Our mission and vision guide every connection we create.
            </p>
          </div>

          <div className="row g-4">

            <div className="col-md-6">
              <div className="ss-purpose-card ss-mission">

                <div className="ss-purpose-icon">
                  <i className="bi bi-bullseye"></i>
                </div>

                <span>OUR MISSION</span>

                <h3>
                  Creating Opportunities Through Skills
                </h3>

                <p>
                  To simplify service discovery by connecting
                  customers with skilled professionals and helping
                  professionals showcase their abilities.
                </p>

                <i className="bi bi-arrow-up-right ss-purpose-arrow"></i>

              </div>
            </div>

            <div className="col-md-6">
              <div className="ss-purpose-card ss-vision">

                <div className="ss-purpose-icon">
                  <i className="bi bi-eye"></i>
                </div>

                <span>OUR VISION</span>

                <h3>
                  A Connected Service Community
                </h3>

                <p>
                  To build an accessible platform where customers
                  can discover services easily and professionals
                  can grow through meaningful connections.
                </p>

                <i className="bi bi-arrow-up-right ss-purpose-arrow"></i>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CORE VALUES */}

      <section className="ss-values">
        <div className="container ss-container">

          <div className="ss-section-heading">
            <span className="ss-section-label">
              WHAT MATTERS TO US
            </span>
            <h2>Our Core Values</h2>
            <p>
              The principles behind every connection we create.
            </p>
          </div>

          <div className="row g-4">

            {values.map((value, index) => (
              <div className="col-sm-6 col-lg-3" key={value.title}>
                <div className="ss-value-card">

                  <div className="ss-value-top">
                    <div className="ss-value-icon">
                      <i className={`bi ${value.icon}`}></i>
                    </div>

                    <span>
                      0{index + 1}
                    </span>
                  </div>

                  <h3>{value.title}</h3>

                  <p>{value.description}</p>

                  <div className="ss-value-line"></div>

                </div>
              </div>
            ))}

          </div>
        </div>
      </section>

    </main>
  )
}

export default About