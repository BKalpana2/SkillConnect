function WhyChooseUs() {

  const features = [
    {
      id: 1,
      icon: 'bi-patch-check-fill',
      title: 'Verified Professionals',
      description: 'Connect with skilled and verified service providers.'
    },
    {
      id: 2,
      icon: 'bi-cash-stack',
      title: 'Affordable Pricing',
      description: 'Get quality services at transparent and reasonable prices.'
    },
    {
      id: 3,
      icon: 'bi-lightning-charge-fill',
      title: 'Quick Booking',
      description: 'Find and connect with professionals without wasting time.'
    },
    {
      id: 4,
      icon: 'bi-shield-check',
      title: 'Trusted Services',
      description: 'Enjoy reliable services with customer satisfaction.'
    }
  ]

  return (
    <section className="why-choose-us py-5">

      <div className="container py-4">

        <div className="text-center mb-5">

          <span className="text-primary fw-bold">
            WHY SKILLCONNECT
          </span>

          <h2 className="fw-bold mt-2">
            Why Choose Us?
          </h2>

          <p className="text-secondary">
            Making home services easier, faster and more reliable.
          </p>

        </div>

        <div className="row g-4">

          {features.map((feature) => (

            <div className="col-lg-3 col-md-6" key={feature.id}>

              <div className="feature-card h-100 text-center p-4">

                <div className="feature-icon mx-auto mb-4">

                  <i className={`bi ${feature.icon}`}></i>

                </div>

                <h5 className="fw-bold mb-3">
                  {feature.title}
                </h5>

                <p className="text-secondary mb-0">
                  {feature.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  )
}

export default WhyChooseUs