function HowItWorks() {
  const steps = [
    {
      id: 1,
      icon: 'bi-search',
      title: 'Choose Your Service',
      description: 'Explore our home services and select the service that matches your needs.',
      number: '01'
    },
    {
      id: 2,
      icon: 'bi-people',
      title: 'Find Your Professional',
      description: 'Discover skilled professionals, compare their details and choose the right person.',
      number: '02'
    },
    {
      id: 3,
      icon: 'bi-calendar-check',
      title: 'Book Your Service',
      description: 'Schedule your service and get your home-related work completed with ease.',
      number: '03'
    }
  ]

  return (
    <>
      <section className="sc-how-section">
        <div className="container">

          <div className="sc-section-heading text-center">
            <span className="sc-section-label">SIMPLE PROCESS</span>
            <h2>How SkillConnect Works</h2>
            <p>Getting reliable home services is now easier than ever. Just follow these three simple steps.</p>
          </div>

          <div className="row g-4">
            {steps.map((step) => (
              <div className="col-lg-4 col-md-6" key={step.id}>
                <div className="sc-step-card h-100">

                  <div className="sc-step-top">
                    <span className="sc-step-number">{step.number}</span>
                    <div className="sc-step-icon">
                      <i className={`bi ${step.icon}`}></i>
                    </div>
                  </div>

                  <h4>{step.title}</h4>
                  <p>{step.description}</p>

                  <div className="sc-step-bottom">
                    <span>STEP {step.number}</span>
                    <i className="bi bi-arrow-right"></i>
                  </div>

                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      <style>{`
        .sc-how-section {
          padding: 38px 0;
          background: #f5f9ff;
        }

        .sc-section-heading {
          max-width: 700px;
          margin: 0 auto 28px;
        }

        .sc-section-label {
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

        .sc-section-heading h2 {
          color: #142b4a;
          font-size: clamp(27px, 4vw, 36px);
          font-weight: 800;
          margin-bottom: 10px;
        }

        .sc-section-heading p {
          color: #64748b;
          font-size: 15px;
          line-height: 1.65;
          margin: 0;
        }

        .sc-step-card {
          background: #fff;
          border: 1px solid #e7edf6;
          border-radius: 18px;
          padding: 25px;
          transition: .3s;
          box-shadow: 0 6px 20px rgba(30,64,110,.045);
        }

        .sc-step-card:hover {
          transform: translateY(-6px);
          border-color: #b8d5ff;
          box-shadow: 0 15px 28px rgba(30,64,110,.10);
        }

        .sc-step-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 22px;
        }

        .sc-step-number {
          color: #dceaff;
          font-size: 34px;
          font-weight: 900;
        }

        .sc-step-icon {
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          background: #eaf3ff;
          color: #0d6efd;
          font-size: 25px;
        }

        .sc-step-card h4 {
          color: #142b4a;
          font-size: 19px;
          font-weight: 750;
          margin-bottom: 10px;
        }

        .sc-step-card p {
          color: #64748b;
          font-size: 14px;
          line-height: 1.7;
          min-height: 72px;
          margin-bottom: 18px;
        }

        .sc-step-bottom {
          display: flex;
          justify-content: space-between;
          padding-top: 13px;
          border-top: 1px solid #edf1f7;
          color: #0d6efd;
          font-size: 11px;
          font-weight: 800;
        }

        .sc-step-bottom i {
          font-size: 18px;
        }

        @media(max-width:767px) {
          .sc-how-section {
            padding: 30px 0;
          }

          .sc-step-card p {
            min-height: auto;
          }
        }
      `}</style>
    </>
  )
}

export default HowItWorks