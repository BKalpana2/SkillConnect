function WhyChooseUs() {
  const features = [
    {
      id: 1,
      icon: 'bi-patch-check-fill',
      title: 'Verified Professionals',
      description: 'Find skilled service providers and review their professional details before booking.',
      color: 'blue'
    },
    {
      id: 2,
      icon: 'bi-wallet2',
      title: 'Transparent Pricing',
      description: 'View service prices in advance and make informed decisions with confidence.',
      color: 'green'
    },
    {
      id: 3,
      icon: 'bi-lightning-charge-fill',
      title: 'Easy & Quick Booking',
      description: 'Find the right professional and book your required home service in just a few steps.',
      color: 'orange'
    },
    {
      id: 4,
      icon: 'bi-mic-fill',
      title: 'Voice Assistance',
      description: 'Use voice-based assistance to make finding and booking home services more accessible.',
      color: 'purple'
    }
  ]

  return (
    <>
      <section className="sc-why-section">
        <div className="container">

          <div className="sc-section-heading text-center">
            <span className="sc-section-label">WHY SKILLCONNECT</span>
            <h2>Why Choose Us?</h2>
            <p>Making home services easier, faster and more reliable.</p>
          </div>

          <div className="row g-4">
            {features.map((feature) => (
              <div className="col-lg-3 col-md-6" key={feature.id}>
                <div className="sc-feature-card h-100">

                  <div className={`sc-feature-icon ${feature.color}`}>
                    <i className={`bi ${feature.icon}`}></i>
                  </div>

                  <h5>{feature.title}</h5>
                  <p>{feature.description}</p>

                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      <style>{`
        .sc-why-section {
          padding: 38px 0 42px;
          background: #fff;
        }

        .sc-why-section .sc-section-heading {
          max-width: 700px;
          margin: 0 auto 28px;
        }

        .sc-why-section .sc-section-label {
          display: inline-block;
          color: #0d6efd;
          background: #e7f1ff;
          padding: 8px 17px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.4px;
          margin-bottom: 12px;
        }

        .sc-why-section .sc-section-heading h2 {
          color: #142b4a;
          font-size: clamp(27px, 4vw, 36px);
          font-weight: 800;
          margin-bottom: 10px;
        }

        .sc-why-section .sc-section-heading p {
          color: #64748b;
          font-size: 15px;
          margin: 0;
        }

        .sc-feature-card {
          background: #fff;
          border: 1px solid #e8edf5;
          border-radius: 18px;
          padding: 25px 22px;
          transition: .3s;
          box-shadow: 0 6px 20px rgba(30,64,110,.045);
        }

        .sc-feature-card:hover {
          transform: translateY(-6px);
          border-color: #c8ddff;
          box-shadow: 0 15px 28px rgba(30,64,110,.10);
        }

        .sc-feature-icon {
          width: 57px;
          height: 57px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          font-size: 25px;
          margin-bottom: 19px;
        }

        .sc-feature-icon.blue {
          background: #e8f1ff;
          color: #0d6efd;
        }

        .sc-feature-icon.green {
          background: #e7f8ef;
          color: #159957;
        }

        .sc-feature-icon.orange {
          background: #fff1e5;
          color: #ed8a24;
        }

        .sc-feature-icon.purple {
          background: #f1eaff;
          color: #8454d6;
        }

        .sc-feature-card h5 {
          color: #142b4a;
          font-size: 17px;
          font-weight: 750;
          margin-bottom: 10px;
        }

        .sc-feature-card p {
          color: #64748b;
          font-size: 13px;
          line-height: 1.75;
          margin: 0;
        }

        @media(max-width:767px) {
          .sc-why-section {
            padding: 30px 0 35px;
          }
        }
      `}</style>
    </>
  )
}

export default WhyChooseUs