import React from 'react'

function HowItWorks() {

  const steps = [
    {
      id: 1,
      icon: 'bi-search',
      title: 'Choose a Service',
      description: 'Explore different home services and select what you need.',
      number: '01'
    },
    {
      id: 2,
      icon: 'bi-people',
      title: 'Find Professionals',
      description: 'Discover experienced and trusted professionals near you.',
      number: '02'
    },
    {
      id: 3,
      icon: 'bi-calendar-check',
      title: 'Book Your Service',
      description: 'Connect with your professional and get your work done.',
      number: '03'
    }
  ]

  return (
    <section className="how-it-works py-5">

      <div className="container py-4">

        <div className="text-center mb-5">

          <span className="text-primary fw-bold">
            SIMPLE PROCESS
          </span>

          <h2 className="fw-bold mt-2">
            How SkillConnect Works
          </h2>

          <p className="text-secondary">
            Get your home services completed in just three easy steps.
          </p>

        </div>

        <div className="row g-4">

          {steps.map((step) => (

            <div className="col-md-4" key={step.id}>

              <div className="step-card text-center p-4 h-100">

                <div className="step-number">
                  {step.number}
                </div>

                <div className="step-icon mx-auto mb-4">
                  <i className={`bi ${step.icon}`}></i>
                </div>

                <h5 className="fw-bold mb-3">
                  {step.title}
                </h5>

                <p className="text-secondary mb-0">
                  {step.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  )
}

export default HowItWorks