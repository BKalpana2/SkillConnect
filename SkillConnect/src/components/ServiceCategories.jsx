import ServiceCard from './ServiceCard'

function ServiceCategories() {

  const services = [
    {
      id: 1,
      icon: 'bi-lightning-charge',
      title: 'Electrical',
      description: 'Wiring, fan repair and electrical installations'
    },
    {
      id: 2,
      icon: 'bi-wrench-adjustable',
      title: 'Plumbing',
      description: 'Pipe repair, tap installation and leakage'
    },
    {
      id: 3,
      icon: 'bi-hammer',
      title: 'Carpentry',
      description: 'Furniture repair and door maintenance'
    },
    {
      id: 4,
      icon: 'bi-house-check',
      title: 'Home Cleaning',
      description: 'Professional home and bathroom cleaning'
    },
    {
      id: 5,
      icon: 'bi-snow',
      title: 'AC Repair',
      description: 'AC installation and maintenance'
    },
    {
      id: 6,
      icon: 'bi-brush',
      title: 'Painting',
      description: 'Interior and exterior painting services'
    },
    {
      id: 7,
      icon: 'bi-tools',
      title: 'Appliance Repair',
      description: 'Washing machine and refrigerator repair'
    },
    {
      id: 8,
      icon: 'bi-flower1',
      title: 'Gardening',
      description: 'Garden maintenance and plant care'
    }
  ]

  return (
    <section className="py-5">

      <div className="container">

        <div className="text-center mb-5">

          <span className="text-primary fw-semibold">
            OUR SERVICES
          </span>

          <h2 className="fw-bold mt-2">
            Explore Our Service Categories
          </h2>

          <p className="text-secondary">
            Find the right professional for all your home service needs.
          </p>

        </div>

        <div className="row">

          {services.map((service) => (
            <ServiceCard
              key={service.id}
              icon={service.icon}
              title={service.title}
              description={service.description}
            />
          ))}

        </div>

      </div>

    </section>
  )
}

export default ServiceCategories